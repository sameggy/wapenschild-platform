import type { CoatOfArmsConfig } from '@/types/heraldry';

export type ExportBackground = 'transparent' | 'white' | 'parchment' | 'dark';

export interface ExportPngOptions {
  background: ExportBackground;
  width?: number;
  height?: number;
  blazon?: string;
}

const DEFAULT_SVG_WIDTH = 1000;
const DEFAULT_SVG_HEIGHT = 1160;
const DEFAULT_PNG_WIDTH = 2048;
const DEFAULT_PNG_HEIGHT = 2400;

/**
 * Converts a family name into a clean, safe filename slug.
 */
export function slugifyFamilyName(name?: string): string {
  if (!name) return 'wapen';
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'wapen';
}

/**
 * Clones a live CoatOfArmsSvg DOM element and produces a clean, self-contained
 * standalone SVG string with XML namespaces, metadata (<title>, <desc>),
 * explicit dimensions, and offline-safe serif font fallbacks.
 */
export function serializeCoatOfArmsSvg(
  svgElement: SVGSVGElement,
  config: CoatOfArmsConfig,
  blazon?: string
): string {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  // Strip UI layout classes and guarantee standalone SVG attributes
  clone.removeAttribute('class');
  clone.removeAttribute('style');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', '0 0 500 580');
  }
  clone.setAttribute('width', String(DEFAULT_SVG_WIDTH));
  clone.setAttribute('height', String(DEFAULT_SVG_HEIGHT));

  const svgNs = 'http://www.w3.org/2000/svg';
  const xlinkNs = 'http://www.w3.org/1999/xlink';

  // Ensure <title> and <desc> metadata are populated cleanly
  const titleText = config.familyName?.trim()
    ? `Familiewapen ${config.familyName.trim()}`
    : 'Familiewapen';
  const descText =
    blazon?.trim() ||
    `Heraldisch familiewapen${config.familyName?.trim() ? ` van ${config.familyName.trim()}` : ''}`;

  let titleEl = clone.querySelector<SVGTitleElement>('title');
  if (!titleEl) {
    titleEl = document.createElementNS(svgNs, 'title') as SVGTitleElement;
    clone.insertBefore(titleEl, clone.firstChild);
  }
  titleEl.textContent = titleText;

  let descEl = clone.querySelector<SVGDescElement>('desc');
  if (!descEl) {
    descEl = document.createElementNS(svgNs, 'desc') as SVGDescElement;
    titleEl.after(descEl);
  }
  descEl.textContent = descText;

  // Replace CSS custom property font references so exported SVGs & canvas renders
  // never break when external stylesheets are absent
  const textNodes = clone.querySelectorAll('text, tspan, textPath');
  textNodes.forEach((node) => {
    const ff = node.getAttribute('font-family');
    if (ff && ff.includes('var(')) {
      node.setAttribute(
        'font-family',
        "'Newsreader', Georgia, 'Times New Roman', serif"
      );
    }
  });

  // Add xlink:href alongside href on <textPath> for maximum vector-editor & Safari compatibility
  const textPaths = clone.querySelectorAll('textPath');
  textPaths.forEach((tp) => {
    const href = tp.getAttribute('href');
    if (href && !tp.getAttributeNS(xlinkNs, 'href')) {
      tp.setAttributeNS(xlinkNs, 'xlink:href', href);
    }
  });

  // Embed inline archival typography fallback style
  const styleEl = document.createElementNS(svgNs, 'style');
  styleEl.textContent =
    "text { font-family: 'Newsreader', Georgia, 'Times New Roman', serif; }";
  descEl.after(styleEl);

  const serializer = new XMLSerializer();
  const markup = serializer.serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${markup}`;
}

function triggerFileDownload(url: string, filename: string, revokeAfter = false): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfter) {
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

/**
 * Triggers a clean browser download of the standalone archival vector SVG file
 * (`familiewapen-<slug>.svg`).
 */
export function downloadCoatOfArmsSvg(
  svgElement: SVGSVGElement,
  config: CoatOfArmsConfig,
  blazon?: string
): void {
  const svgString = serializeCoatOfArmsSvg(svgElement, config, blazon);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = slugifyFamilyName(config.familyName);
  triggerFileDownload(url, `familiewapen-${slug}.svg`, true);
}

/**
 * Renders the serialized SVG onto an offscreen high-resolution HTML5 Canvas
 * (default 2048x2400px) with no external network dependencies and triggers
 * a crisp `.png` file download (`familiewapen-<slug>.png`).
 */
export async function downloadCoatOfArmsPng(
  svgElement: SVGSVGElement,
  config: CoatOfArmsConfig,
  options: ExportPngOptions = { background: 'transparent' }
): Promise<void> {
  const width = options.width ?? DEFAULT_PNG_WIDTH;
  const height = options.height ?? DEFAULT_PNG_HEIGHT;
  const background = options.background ?? 'transparent';

  const svgString = serializeCoatOfArmsSvg(svgElement, config, options.blazon);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error('Kon het wapenschild niet naar PNG omzetten.'));
    image.src = svgDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D-context is niet beschikbaar in deze browser.');
  }

  // Paint optional editorial / archival background + clean hairline frame
  if (background === 'white') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    const inset = Math.round(Math.min(width, height) * 0.032);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = Math.max(2, Math.round(width * 0.0014));
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  } else if (background === 'parchment') {
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, width, height);

    const inset = Math.round(Math.min(width, height) * 0.032);
    ctx.strokeStyle = '#D1D5DB';
    ctx.lineWidth = Math.max(2, Math.round(width * 0.0018));
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

    const innerInset = inset + Math.round(width * 0.01);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = Math.max(1, Math.round(width * 0.001));
    ctx.strokeRect(
      innerInset,
      innerInset,
      width - innerInset * 2,
      height - innerInset * 2
    );
  } else if (background === 'dark') {
    ctx.fillStyle = '#151B28';
    ctx.fillRect(0, 0, width, height);

    const inset = Math.round(Math.min(width, height) * 0.032);
    ctx.strokeStyle = 'rgba(212, 167, 44, 0.42)';
    ctx.lineWidth = Math.max(2, Math.round(width * 0.0018));
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  }

  // Preserve exact 500:580 viewBox aspect ratio with balanced archival margin
  const padRatio = background === 'transparent' ? 0.025 : 0.075;
  const availW = width * (1 - padRatio * 2);
  const availH = height * (1 - padRatio * 2);
  const svgAspect = 500 / 580;

  let drawW = availW;
  let drawH = drawW / svgAspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * svgAspect;
  }

  const drawX = (width - drawW) / 2;
  const drawY = (height - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  const slug = slugifyFamilyName(config.familyName);
  const filename = `familiewapen-${slug}.png`;

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), 'image/png')
  );

  if (blob) {
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, filename, true);
  } else {
    const dataUrl = canvas.toDataURL('image/png');
    triggerFileDownload(dataUrl, filename, false);
  }
}
