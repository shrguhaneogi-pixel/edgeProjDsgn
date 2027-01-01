import { BbTheme } from './tokens';

const STORAGE_KEY = 'edge-theme';

function isTheme(value: string | null | undefined): value is BbTheme {
  return value === 'light' || value === 'dark';
}

export function readStoredTheme(): BbTheme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isTheme(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function systemTheme(): BbTheme {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function readResolvedTheme(): BbTheme {
  const attr = document.documentElement?.dataset.theme;
  if (isTheme(attr)) return attr;
  return readStoredTheme() ?? systemTheme();
}

export function applyTheme(theme: BbTheme): void {
  if (!document.documentElement) return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function persistTheme(theme: BbTheme): void {
  applyTheme(theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* Storage can be blocked in private contexts. */
  }
}

export function subscribeTheme(onChange: (theme: BbTheme) => void): () => void {
  const emit = () => onChange(readResolvedTheme());
  const observer = new MutationObserver(emit);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) emit();
  };
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener('storage', onStorage);
  media.addEventListener('change', emit);
  return () => {
    observer.disconnect();
    window.removeEventListener('storage', onStorage);
    media.removeEventListener('change', emit);
  };
}
