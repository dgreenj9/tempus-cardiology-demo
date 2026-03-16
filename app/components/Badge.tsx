'use client';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'accent' | 'tricuspid' | 'mitral' | 'aortic' | 'muted' | 'gold' | 'silver';
  size?: 'sm' | 'md';
}

const variantStyles: Record<string, React.CSSProperties> = {
  default:   { background: 'var(--surface-3)',    color: 'var(--text-secondary)' },
  muted:     { background: 'var(--surface-2)',    color: 'var(--text-muted)' },
  accent:    { background: 'var(--accent-dim)',   color: 'var(--accent)' },
  success:   { background: 'var(--success-dim)',  color: 'var(--success)' },
  warning:   { background: 'var(--silver-dim)',   color: 'var(--silver)' },
  danger:    { background: 'var(--danger-dim)',   color: 'var(--danger)' },
  gold:      { background: 'var(--aortic-dim)',   color: 'var(--aortic)' },
  silver:    { background: 'var(--silver-dim)',   color: 'var(--silver)' },
  tricuspid: { background: 'var(--tricuspid-dim)', color: 'var(--tricuspid)' },
  mitral:    { background: 'var(--mitral-dim)',    color: 'var(--mitral)' },
  aortic:    { background: 'var(--aortic-dim)',    color: 'var(--aortic)' },
};

export default function Badge({ label, variant = 'default', size = 'sm' }: BadgeProps) {
  return (
    <span
      style={{
        ...variantStyles[variant],
        padding: size === 'sm' ? '2px 8px' : '4px 12px',
        borderRadius: 100,
        fontSize: size === 'sm' ? 11 : 12,
        fontWeight: 600,
        display: 'inline-block',
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
