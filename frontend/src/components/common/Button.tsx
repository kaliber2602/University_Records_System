import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'brand' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-150 rounded-btn focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3 gap-2.5',
  };

  const variantStyles = {
    primary: 'bg-dark hover:bg-neutral-800 text-white focus:ring-neutral-900 shadow-sm active:scale-[0.99]',
    brand: 'bg-brand hover:bg-brand-hover text-white focus:ring-brand shadow-sm active:scale-[0.99]',
    secondary: 'bg-subtle hover:bg-neutral-200/80 text-dark border border-borderDefault focus:ring-neutral-400',
    outline: 'bg-transparent hover:bg-subtle text-dark border border-borderDefault focus:ring-neutral-400',
    danger: 'bg-status-dangerText hover:bg-red-800 text-white focus:ring-red-600',
    ghost: 'bg-transparent hover:bg-subtle text-neutral-600 hover:text-dark focus:ring-neutral-400',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  );
};
