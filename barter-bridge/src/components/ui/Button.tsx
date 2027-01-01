import { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bb-btn bb-btn-primary',
  secondary: 'bb-btn bb-btn-secondary',
  ghost: 'bb-btn bb-btn-ghost',
  icon: 'bb-btn bb-btn-icon',
};

export function Button({ variant = 'secondary', className = '', type = 'button', children, ...props }: ButtonProps) {
  return (
    <button type={type} className={`${VARIANT_CLASS[variant]} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
