const MAX_SVG_CHARS = 450_000;

/**
 * Accept a client-captured coat of arms only when it is a plain SVG document.
 * Script, event handlers, and embedded frames are rejected.
 */
export function sanitizeProductionSvg(input: unknown): string | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  if (trimmed.length < 30 || trimmed.length > MAX_SVG_CHARS) return undefined;
  if (!/<svg[\s>]/i.test(trimmed)) return undefined;
  if (/<script\b|javascript:|on[a-z]+\s*=|<foreignObject\b|<iframe\b/i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}
