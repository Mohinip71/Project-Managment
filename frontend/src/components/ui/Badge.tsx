import React from 'react';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<
  BadgeVariant,
  { backgroundColor: string; color: string; borderColor: string }
> = {
  neutral: {
    backgroundColor: '#f1f5f9',
    color: '#334155',
    borderColor: '#cbd5e1',
  },
  info: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    borderColor: '#bae6fd',
  },
  success: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  warning: {
    backgroundColor: '#fef3c7',
    color: '#b45309',
    borderColor: '#fde68a',
  },
  danger: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    borderColor: '#fecaca',
  },
};

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'neutral' }) => {
  const palette = variantStyles[variant];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.2rem 0.6rem',
        borderRadius: '999px',
        border: `1px solid ${palette.borderColor}`,
        backgroundColor: palette.backgroundColor,
        color: palette.color,
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.2,
      }}
    >
      {label}
    </span>
  );
};