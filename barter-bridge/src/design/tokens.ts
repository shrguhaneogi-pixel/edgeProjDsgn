export type BbTheme = 'light' | 'dark';

export const bbTokens = {
  light: {
    canvas: '#F7F5F0',
    paper: '#FFFFFF',
    ink: '#111315',
    secondary: '#5A615E',
    hairline: 'rgba(17, 19, 21, 0.12)',
    accent: '#B8E92D',
    accentInk: '#4D6B00',
  },
  dark: {
    canvas: '#0E1012',
    paper: '#171A1D',
    ink: '#F4F2EC',
    secondary: '#9AA39E',
    hairline: 'rgba(244, 242, 236, 0.12)',
    accent: '#C8FF2E',
    accentInk: '#C8FF2E',
  },
  space: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '24px',
    6: '32px',
    7: '48px',
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '16px',
  },
  dockClearance: '72px',
  focusRing: '3px',
} as const;

export const bbCssVars = {
  canvas: 'var(--bb-canvas)',
  paper: 'var(--bb-paper)',
  ink: 'var(--bb-ink)',
  secondary: 'var(--bb-secondary)',
  hairline: 'var(--bb-hairline)',
  accent: 'var(--bb-accent)',
  accentInk: 'var(--bb-accent-ink)',
  focus: 'var(--bb-focus)',
} as const;
