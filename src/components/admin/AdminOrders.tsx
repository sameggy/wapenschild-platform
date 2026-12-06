'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { formatPriceEur } from '@/data/products';
import { downloadCoatOfArmsPng, downloadCoatOfArmsSvg } from '@/lib/export/exportCrest';
import type { CoatOfArmsConfig } from '@/types/heraldry';

interface AdminItem {
  index: number;
  title: string;
  variantLabel: string;
  quantity: number;
  familyName: string;
  blazon: string;
  config: CoatOfArmsConfig;
  hasSvg: boolean;
}

interface AdminOrder {
  id: string;
  createdAt: string;
  status: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  shippingZone: string | null;
  shippingAddress?: {
    name?: string;
    line1?: string;
    postalCode?: string;
    city?: string;
    country?: string;
  };
  pricing: { totalCents: number; vatCents: number };
  flags: string[];
  livemode?: boolean;
  notification: { customer: string; atelier: string; detail?: string };
  items: AdminItem[];
}

export function AdminOrders() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const svgRefs = useRef(new Map<string, SVGSVGElement | null>());

  async function load() {
    const response = await fetch('/api/admin/orders');
    if (response.status === 401) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    const data = (await response.json().catch(() => null)) as { orders?: AdminOrder[]; error?: string } | null;
    if (!response.ok) {
      setError(data?.error ?? 'Kon bestellingen niet laden.');
      setAuthed(false);
      setLoading(false);
      return;
    }
    setOrders(data?.orders ?? []);
    setAuthed(true);
    setError(null);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await load();
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? 'Aanmelden mislukt.');
      return;
    }
    setPassword('');
    setLoading(true);
    await load();
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthed(false);
    setOrders([]);
  }

  if (loading) {
    return <p className="mx-auto max-w-5xl px-4 py-16 text-sm text-zinc-500">Bestellingen laden…</p>;
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-serif text-3xl tracking-[-0.03em] text-zinc-950">Bestellingen</h1>
        <p className="mt-2 text-sm text-zinc-500">Alleen voor het atelier. Vul het beheerderswachtwoord in.</p>
        <form onSubmit={login} className="mt-6 space-y-3">
          <label htmlFor="admin-password" className="block text-xs font-medium text-zinc-600">
            Wachtwoord
          </label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm"
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="submit" className="h-10 rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white">
            Openen
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-[-0.03em] text-zinc-950">Bestellingen</h1>
          <p className="mt-1 text-sm text-zinc-500">Handmatige uitvoering. Download per stuk het SVG of PNG.</p>
        </div>
        <button type="button" onClick={() => void logout()} className="text-sm text-zinc-500 underline">
          Afmelden
        </button>
      </div>
      {orders.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500">Nog geen bestellingen.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-zinc-200 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-sm font-semibold">{order.id}</p>
                <p className="text-xs text-zinc-500">
                  {new Date(order.createdAt).toLocaleString('nl-BE')} · {order.status}
                  {order.livemode === false ? ' · test' : ''}
                </p>
              </div>
              <p className="mt-2 text-sm text-zinc-700">
                {order.customerName || '—'} · {order.customerEmail || 'geen e-mail'} · {order.customerPhone || 'geen telefoon'}
              </p>
              <p className="text-sm text-zinc-500">
                {[order.shippingAddress?.line1, order.shippingAddress?.postalCode, order.shippingAddress?.city, order.shippingAddress?.country]
                  .filter(Boolean)
                  .join(', ') || (order.shippingZone ? `Zone ${order.shippingZone}` : 'Digitaal')}
                {' · '}
                {formatPriceEur(order.pricing.totalCents, 'nl')} incl. btw
              </p>
              {order.flags.length > 0 && (
                <p className="mt-1 text-xs text-amber-800">Aandacht: {order.flags.join(', ')}</p>
              )}
              <ul className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <li key={item.index} className="flex gap-3">
                    <div className="h-20 w-16 shrink-0 rounded-lg border border-zinc-200 bg-[#F5F6F8] p-1">
                      <CoatOfArmsSvg
                        config={item.config}
                        className="h-full w-full"
                        ref={(node) => {
                          svgRefs.current.set(`${order.id}-${item.index}`, node);
                        }}
                      />
                    </div>
                    <div className="min-w-0 text-sm">
                      <p className="font-medium">{item.quantity}× {item.title}</p>
                      <p className="text-xs text-zinc-500">{item.variantLabel} · {item.familyName}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <a
                          href={`/api/orders/download?orderId=${encodeURIComponent(order.id)}&item=${item.index}`}
                          className="rounded-md border border-zinc-200 px-2 py-1 text-xs"
                        >
                          SVG{item.hasSvg ? '' : ' (opnieuw)'}
                        </a>
                        <a
                          href={`/api/orders/download?orderId=${encodeURIComponent(order.id)}&item=${item.index}&format=spec`}
                          className="rounded-md border border-zinc-200 px-2 py-1 text-xs"
                        >
                          Specificatie
                        </a>
                        <button
                          type="button"
                          className="rounded-md border border-zinc-200 px-2 py-1 text-xs"
                          onClick={() => {
                            const svg = svgRefs.current.get(`${order.id}-${item.index}`);
                            if (svg) downloadCoatOfArmsSvg(svg, item.config, item.blazon);
                          }}
                        >
                          SVG uit beeld
                        </button>
                        <button
                          type="button"
                          className="rounded-md border border-zinc-200 px-2 py-1 text-xs"
                          onClick={() => {
                            const svg = svgRefs.current.get(`${order.id}-${item.index}`);
                            if (svg) {
                              void downloadCoatOfArmsPng(svg, item.config, {
                                background: 'white',
                                blazon: item.blazon,
                              });
                            }
                          }}
                        >
                          PNG
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
