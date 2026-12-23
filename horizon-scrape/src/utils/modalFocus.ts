export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function listFocusable(container: ParentNode): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1
  );
}

export function nextTrappedFocus(
  focusable: HTMLElement[],
  current: HTMLElement | null,
  shiftKey: boolean
): HTMLElement | null {
  if (focusable.length === 0) return null;
  const index = current ? focusable.indexOf(current) : -1;
  if (shiftKey) {
    if (index <= 0) return focusable[focusable.length - 1];
    return focusable[index - 1];
  }
  if (index === -1 || index === focusable.length - 1) return focusable[0];
  return focusable[index + 1];
}
