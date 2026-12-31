import { HTMLAttributes, ReactNode } from 'react';

interface SurfacePanelProps extends HTMLAttributes<HTMLElement> {
  variant?: 'flat' | 'elevated' | 'hairline';
  as?: 'section' | 'div' | 'article';
  children: ReactNode;
}

export function SurfacePanel({
  variant = 'hairline',
  as: Tag = 'section',
  className = '',
  children,
  ...props
}: SurfacePanelProps) {
  return (
    <Tag className={`bb-panel bb-panel-${variant} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
