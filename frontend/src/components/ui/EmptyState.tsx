import React from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '3rem 1.5rem',
        border: '1px dashed #cbd5e1',
        borderRadius: '12px',
        backgroundColor: '#f8fafc',
        maxWidth: '480px',
        marginTop: '1.5rem',
      }}
    >
      <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem', color: '#0f172a' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 1.25rem', fontSize: '0.9rem', color: '#64748b' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#0284c7',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};