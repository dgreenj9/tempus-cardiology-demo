'use client';

import { Patient, GdmtStatus } from '../data/patients';
import { CheckCircle2, XCircle, MinusCircle, Info } from 'lucide-react';

const statusConfig: Record<GdmtStatus, { label: string; color: string; bg: string; border: string }> = {
  'optimized':     { label: 'GDMT Optimized',    color: '#4080FF', bg: 'var(--accent-dim)',   border: 'rgba(64,128,255,0.3)' },
  'partial':       { label: 'GDMT Partial',       color: '#8099B8', bg: 'var(--silver-dim)',   border: 'rgba(128,153,184,0.3)' },
  'not-initiated': { label: 'GDMT Not Initiated', color: '#E04545', bg: 'var(--danger-dim)',   border: 'rgba(224,69,69,0.3)' },
  'not-indicated': { label: 'GDMT Not Indicated', color: 'var(--text-muted)', bg: 'var(--surface-2)', border: 'var(--border)' },
};

interface GdmtPanelProps {
  patient: Patient;
}

export default function GdmtPanel({ patient }: GdmtPanelProps) {
  const status = patient.gdmtStatus;
  if (!status) return null;

  const cfg = statusConfig[status];

  if (status === 'not-indicated') {
    return (
      <div style={{ padding: '10px 14px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 9, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <Info size={13} color="var(--text-muted)" style={{ marginTop: 1, flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 2 }}>
            Guideline-Directed Medical Therapy (GDMT)
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            No proven GDMT alters aortic stenosis progression. Risk factor optimization (blood pressure control, statin therapy) is recommended per ACC/AHA guidelines.
          </div>
        </div>
      </div>
    );
  }

  const pillars = patient.gdmtPillars ?? [];
  const activePillars = pillars.filter(p => p.active).length;
  const missingPillars = pillars.filter(p => !p.active);

  return (
    <div style={{ padding: '14px 16px', background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 10 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
            Guideline-Directed Medical Therapy (GDMT)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{activePillars}/{pillars.length} pillars active</span>
          </div>
        </div>
        {/* Pillar progress dots */}
        <div style={{ display: 'flex', gap: 4 }}>
          {pillars.map((p, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: p.active ? cfg.color : 'var(--surface-3)', border: `1px solid ${p.active ? cfg.color : 'var(--border)'}` }} title={p.shortName} />
          ))}
        </div>
      </div>

      {/* Pillar checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: missingPillars.length > 0 ? 12 : 0 }}>
        {pillars.map((pillar, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            {pillar.active
              ? <CheckCircle2 size={13} color={cfg.color} style={{ marginTop: 1, flexShrink: 0 }} />
              : <XCircle size={13} color="#E04545" style={{ marginTop: 1, flexShrink: 0 }} />
            }
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: pillar.active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                {pillar.name}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>
                {pillar.drugExample}
              </span>
            </div>
            {!pillar.active && (
              <span style={{ fontSize: 10, fontWeight: 700, color: '#E04545', background: 'var(--danger-dim)', padding: '1px 6px', borderRadius: 100, whiteSpace: 'nowrap', flexShrink: 0 }}>
                not prescribed
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Clinical impact callout for missing pillars */}
      {missingPillars.length > 0 && (
        <div style={{ padding: '9px 12px', background: 'var(--surface)', borderRadius: 7, borderLeft: '3px solid #E04545' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E04545', marginBottom: 3 }}>
            {missingPillars.length === 1
              ? `${missingPillars[0].shortName} not prescribed`
              : `${missingPillars.length} pillars missing`}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {status === 'not-initiated'
              ? 'No GDMT initiated. Each additional pillar reduces HF hospitalization risk by 20–26% and all-cause mortality by up to 40% in this population.'
              : 'Adding remaining GDMT pillars reduces annual HF hospitalization risk by 26% (DAPA-HF) and mortality by up to 40% (Vaduganathan et al., Lancet 2020).'}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
            DAPA-HF (McMurray et al., NEJM 2019) · Vaduganathan et al., Lancet 2020
          </div>
        </div>
      )}

      {/* Optimized affirmation */}
      {status === 'optimized' && (
        <div style={{ padding: '9px 12px', background: 'var(--surface)', borderRadius: 7, borderLeft: `3px solid ${cfg.color}`, display: 'flex', gap: 8, alignItems: 'center' }}>
          <CheckCircle2 size={13} color={cfg.color} />
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            All 4 GDMT pillars active. Patient receives maximum guideline-directed protection against HF hospitalization and mortality prior to structural intervention.
          </div>
        </div>
      )}
    </div>
  );
}
