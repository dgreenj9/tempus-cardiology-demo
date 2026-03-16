'use client';

import { Brain, Inbox, Activity, TrendingUp, LayoutDashboard, Layers } from 'lucide-react';
import { patients } from '../data/patients';

// Sidebar is always dark — hardcoded, does not inherit light-mode globals
const dk = {
  bg:         '#0D1022',
  surface:    '#141828',
  border:     '#242B40',
  text:       '#E4EAF4',
  muted:      '#45526A',
  secondary:  '#7A89A8',
  accent:     '#3D7FFF',
  accentDim:  '#0A1535',
  accentMid:  '#1A3060',
};

const pendingCount = patients.filter(p => p.status === 'pending' || p.status === 'review_outstanding').length;

const opportunityCount = 18; // mild/moderate identified patients

const nav = [
  { id: 'overview',     label: 'Overview',            icon: LayoutDashboard, badge: null },
  { id: 'queue',        label: 'Patient Queue',        icon: Inbox,           badge: pendingCount },
  { id: 'opportunity',  label: 'Opportunity Pipeline', icon: Layers,          badge: opportunityCount },
  { id: 'pipeline',     label: 'Pipeline',             icon: Activity,        badge: null },
  { id: 'outcomes',     label: 'Outcomes',             icon: TrendingUp,      badge: null },
];

interface SidebarProps {
  active: string;
  onChange: (id: string) => void;
}

export default function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside style={{
      width: 220,
      height: '100vh',
      position: 'sticky',
      top: 0,
      background: dk.bg,
      borderRight: `1px solid ${dk.border}`,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 18px 18px', borderBottom: `1px solid ${dk.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 26, height: 26,
            background: dk.accentMid,
            border: `1px solid ${dk.accent}`,
            borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Brain size={14} color={dk.accent} />
          </div>
          <span className="tempus-logo">Tempus</span>
        </div>
        <div style={{ fontSize: 11, color: dk.muted, marginTop: 6, lineHeight: 1.4 }}>
          Next Cardiology<br />
          <span style={{ color: dk.accent, fontWeight: 600 }}>Example Medical Group</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '10px 8px', flex: 1 }}>
        {nav.map(({ id, label, icon: Icon, badge }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '9px 12px',
                borderRadius: 7,
                border: 'none',
                background: isActive ? dk.accentDim : 'transparent',
                color: isActive ? dk.accent : dk.secondary,
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                textAlign: 'left',
                marginBottom: 2,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Icon size={14} />
                {label}
              </div>
              {badge !== null && badge > 0 && (
                <span style={{
                  background: dk.accent,
                  color: 'white',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: 100,
                  minWidth: 18,
                  textAlign: 'center',
                }}>
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: '14px 18px', borderTop: `1px solid ${dk.border}` }}>
        <div style={{ fontSize: 11, color: dk.muted }}>Q1 2026</div>
      </div>
    </aside>
  );
}
