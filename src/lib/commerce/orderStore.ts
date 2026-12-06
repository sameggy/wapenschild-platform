import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';
import type { StoredOrder } from './types';

export class OrderStoreNotConfiguredError extends Error {
  constructor() {
    super(
      'Order storage is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (Vercel Marketplace → Upstash Redis).'
    );
    this.name = 'OrderStoreNotConfiguredError';
  }
}

interface UpstashConfig {
  url: string;
  token: string;
}

interface FileSnapshot {
  orders: Record<string, StoredOrder>;
  sessionIndex: Record<string, string>;
  downloadIndex: Record<string, string>;
  orderIds: string[];
}

const memoryOrders = new Map<string, StoredOrder>();
const memorySessions = new Map<string, string>();
const memoryDownloads = new Map<string, string>();
const memoryOrderIds: string[] = [];

let fileQueue: Promise<unknown> = Promise.resolve();

function upstashConfig(): UpstashConfig | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function onVercel(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

export type OrderStoreKind = 'upstash' | 'file' | 'memory' | 'unconfigured';

export function orderStoreKind(): OrderStoreKind {
  const forced = process.env.ORDER_STORE?.trim();
  if (forced === 'memory' || forced === 'file' || forced === 'upstash') {
    if (forced === 'upstash' && !upstashConfig()) return 'unconfigured';
    return forced;
  }
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return 'memory';
  if (upstashConfig()) return 'upstash';
  if (onVercel()) return 'unconfigured';
  return 'file';
}

export function canPersistOrders(): boolean {
  return orderStoreKind() !== 'unconfigured';
}

/** Test helper. Does not touch Upstash. */
export function resetOrderStoreForTests(): void {
  memoryOrders.clear();
  memorySessions.clear();
  memoryDownloads.clear();
  memoryOrderIds.length = 0;
}

function filePath(): string {
  return path.join(process.cwd(), '.data', 'orders.json');
}

function emptySnapshot(): FileSnapshot {
  return { orders: {}, sessionIndex: {}, downloadIndex: {}, orderIds: [] };
}

async function readSnapshot(): Promise<FileSnapshot> {
  try {
    const raw = await readFile(filePath(), 'utf8');
    const parsed = JSON.parse(raw) as FileSnapshot;
    return {
      orders: parsed.orders ?? {},
      sessionIndex: parsed.sessionIndex ?? {},
      downloadIndex: parsed.downloadIndex ?? {},
      orderIds: parsed.orderIds ?? [],
    };
  } catch {
    return emptySnapshot();
  }
}

function enqueueFile<T>(task: () => Promise<T>): Promise<T> {
  const run = fileQueue.then(task, task);
  fileQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

async function upstash<T>(command: unknown[]): Promise<T> {
  const config = upstashConfig();
  if (!config) throw new OrderStoreNotConfiguredError();
  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  const payload = (await response.json().catch(() => null)) as {
    result?: T;
    error?: string;
  } | null;
  if (!response.ok || payload?.error) {
    throw new Error(payload?.error || `Upstash request failed (${response.status}).`);
  }
  return payload?.result as T;
}

function indexOrder(order: StoredOrder, addToIndex: boolean): void {
  memoryOrders.set(order.id, order);
  if (order.stripeSessionId) memorySessions.set(order.stripeSessionId, order.id);
  if (order.downloadToken) memoryDownloads.set(order.downloadToken, order.id);
  if (addToIndex && !memoryOrderIds.includes(order.id)) {
    memoryOrderIds.unshift(order.id);
  }
}

export async function saveOrder(
  order: StoredOrder,
  options?: { addToIndex?: boolean }
): Promise<void> {
  const addToIndex = options?.addToIndex ?? false;
  const next: StoredOrder = { ...order, updatedAt: new Date().toISOString() };
  const kind = orderStoreKind();

  if (kind === 'unconfigured') throw new OrderStoreNotConfiguredError();

  if (kind === 'memory') {
    indexOrder(next, addToIndex);
    return;
  }

  if (kind === 'file') {
    await enqueueFile(async () => {
      const snapshot = await readSnapshot();
      snapshot.orders[next.id] = next;
      if (next.stripeSessionId) snapshot.sessionIndex[next.stripeSessionId] = next.id;
      if (next.downloadToken) snapshot.downloadIndex[next.downloadToken] = next.id;
      if (addToIndex && !snapshot.orderIds.includes(next.id)) {
        snapshot.orderIds.unshift(next.id);
      }
      await mkdir(path.dirname(filePath()), { recursive: true });
      await writeFile(filePath(), JSON.stringify(snapshot), 'utf8');
    });
    return;
  }

  await upstash(['SET', `order:${next.id}`, JSON.stringify(next)]);
  if (next.stripeSessionId) {
    await upstash(['SET', `session:${next.stripeSessionId}`, next.id]);
  }
  if (next.downloadToken) {
    await upstash(['SET', `download:${next.downloadToken}`, next.id]);
  }
  if (addToIndex) {
    await upstash(['LREM', 'orders:index', '0', next.id]);
    await upstash(['LPUSH', 'orders:index', next.id]);
    await upstash(['LTRIM', 'orders:index', '0', '499']);
  }
}

async function readOrder(id: string | null | undefined): Promise<StoredOrder | null> {
  if (!id) return null;
  const kind = orderStoreKind();
  if (kind === 'unconfigured') return null;
  if (kind === 'memory') return memoryOrders.get(id) ?? null;
  if (kind === 'file') {
    const snapshot = await readSnapshot();
    return snapshot.orders[id] ?? null;
  }
  const raw = await upstash<string | null>(['GET', `order:${id}`]);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredOrder;
  } catch {
    return null;
  }
}

export async function getOrder(id: string): Promise<StoredOrder | null> {
  return readOrder(id);
}

export async function getOrderBySessionId(sessionId: string): Promise<StoredOrder | null> {
  const kind = orderStoreKind();
  if (kind === 'memory') return readOrder(memorySessions.get(sessionId));
  if (kind === 'file') {
    const snapshot = await readSnapshot();
    return snapshot.orders[snapshot.sessionIndex[sessionId] ?? ''] ?? null;
  }
  if (kind === 'unconfigured') return null;
  const id = await upstash<string | null>(['GET', `session:${sessionId}`]);
  return readOrder(id);
}

export async function getOrderByDownloadToken(token: string): Promise<StoredOrder | null> {
  const kind = orderStoreKind();
  if (kind === 'memory') return readOrder(memoryDownloads.get(token));
  if (kind === 'file') {
    const snapshot = await readSnapshot();
    return snapshot.orders[snapshot.downloadIndex[token] ?? ''] ?? null;
  }
  if (kind === 'unconfigured') return null;
  const id = await upstash<string | null>(['GET', `download:${token}`]);
  return readOrder(id);
}

export async function listOrders(limit = 100): Promise<StoredOrder[]> {
  const kind = orderStoreKind();
  const capped = Math.max(1, Math.min(limit, 200));
  if (kind === 'memory') {
    return memoryOrderIds
      .slice(0, capped)
      .map((id) => memoryOrders.get(id))
      .filter((order): order is StoredOrder => Boolean(order));
  }
  if (kind === 'file') {
    const snapshot = await readSnapshot();
    return snapshot.orderIds
      .slice(0, capped)
      .map((id) => snapshot.orders[id])
      .filter((order): order is StoredOrder => Boolean(order));
  }
  if (kind === 'unconfigured') return [];
  const ids = await upstash<string[]>(['LRANGE', 'orders:index', '0', String(capped - 1)]);
  if (!ids?.length) return [];
  const rows = await upstash<Array<string | null>>(['MGET', ...ids.map((id) => `order:${id}`)]);
  return rows
    .map((raw) => {
      if (!raw) return null;
      try {
        return JSON.parse(raw) as StoredOrder;
      } catch {
        return null;
      }
    })
    .filter((order): order is StoredOrder => Boolean(order));
}
