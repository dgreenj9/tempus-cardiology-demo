'use client';

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
  highlighted?: boolean;
}

export default function Card({ children, style, className, onClick, highlighted }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={className}
      style={{
        background: 'var(--surface)',
        border: `1px solid ${highlighted ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: 12,
        padding: 20,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        boxShadow: highlighted ? '0 0 0 1px var(--accent-dim)' : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
