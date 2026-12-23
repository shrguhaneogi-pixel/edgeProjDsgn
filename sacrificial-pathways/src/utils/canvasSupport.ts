export function hasCanvas2dContext(
  canvas: { getContext: (type: string) => unknown } | null | undefined
): boolean {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  return canvas.getContext('2d') != null;
}
