import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
}) => {
  const variantStyles = {
    success: 'bg-status-successBg text-status-successText border border-green-200/50',
    warning: 'bg-status-warningBg text-status-warningText border border-amber-200/50',
    danger: 'bg-status-dangerBg text-status-dangerText border border-red-200/50',
    info: 'bg-status-infoBg text-status-infoText border border-blue-200/50',
    neutral: 'bg-subtle text-neutral-600 border border-borderDefault',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
