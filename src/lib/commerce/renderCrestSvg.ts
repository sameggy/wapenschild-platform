import type { CoatOfArmsConfig } from '@/types/heraldry';
import { sanitizeProductionSvg } from './svg';

/**
 * Render the atelier's CoatOfArmsSvg to a standalone file.
 * Imports stay dynamic: a route handler cannot statically import
 * react-dom/server next to a client component.
 */
export async function renderCrestSvg(
  config: CoatOfArmsConfig,
  blazon?: string
): Promise<string> {
  const [{ createElement }, { renderToStaticMarkup }, { CoatOfArmsSvg }] = await Promise.all([
    import('react'),
    import('react-dom/server'),
    import('@/components/heraldry/CoatOfArmsSvg'),
  ]);
  const markup = renderToStaticMarkup(
    createElement(CoatOfArmsSvg, {
      config,
      renderMode: 'color',
      blazonText: blazon,
    })
  );
  const withNs = markup.includes('xmlns=')
    ? markup
    : markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  return `<?xml version="1.0" encoding="UTF-8"?>\n${withNs}`;
}

export async function resolveProductionSvg(
  config: CoatOfArmsConfig,
  blazon: string,
  clientSvg: unknown
): Promise<string | undefined> {
  const sanitized = sanitizeProductionSvg(clientSvg);
  if (sanitized) return sanitized;
  try {
    return await renderCrestSvg(config, blazon);
  } catch (error) {
    console.error('Could not render production SVG', error);
    return undefined;
  }
}
