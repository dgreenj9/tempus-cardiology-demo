'use client';

import { Patient, researchRiskFactors } from '../data/patients';

interface Props { patient: Patient; }

const PATHWAY_COLOR: Record<string, string> = {
  tricuspid: '#2B6FFF',
  mitral:    '#6B7FA0',
  aortic:    '#B08A18',
};

const DEVICE_SHORT: Record<string, string> = {
  tricuspid: 'EVOQUE / TriClip',
  mitral:    'MitraClip (TEER)',
  aortic:    'TAVR / SAVR',
};

function severityLabel(s: string) {
  return s.replace('-', '–').charAt(0).toUpperCase() + s.replace('-', '–').slice(1);
}

export default function IdentificationFlow({ patient: p }: Props) {
  const color = PATHWAY_COLOR[p.pathway];
  const activeRisks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
  const deviceEligible = !(p.pathway === 'mitral' && p.condition.includes('Secondary') && p.gdmt === false);

  const steps = [
    {
      label: 'Echo Record',
      detail: p.lastEchoDate,
      done: true,
    },
    {
      label: 'Severity Classified',
      detail: severityLabel(p.echoSeverity),
      done: true,
    },
    {
      label: 'Risk Stratified',
      detail: activeRisks.length > 0 ? `${activeRisks.length} factor${activeRisks.length > 1 ? 's' : ''} identified` : 'No elevated factors',
      done: true,
      highlight: activeRisks.length > 0,
    },
    {
      label: 'Device Eligibility',
      detail: deviceEligible ? DEVICE_SHORT[p.pathway] : 'Further review needed',
      done: true,
      highlight: deviceEligible,
    },
    {
      label: 'Physician Notified',
      detail: `Day 1 → Day ${p.daysSinceNotification} elapsed`,
      done: true,
      highlight: p.daysSinceNotification >= 60,
      warn: p.daysSinceNotification >= 60,
    },
  ];

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: '14px 18px',
      marginBottom: 20,
    }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
        How this patient was identified
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, overflowX: 'auto' }}>
        {steps.map((step, i) => (
          <div key={step.label} style={{ display: 'flex', alignItems: 'flex-start', flex: 1, minWidth: 110 }}>
            {/* Step */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              {/* Node */}
              <div style={{
                width: 28, height: 28,
                borderRadius: '50%',
                background: step.warn ? '#FFF0F0' : step.highlight ? 'var(--accent-dim)' : 'var(--surface-3)',
                border: `2px solid ${step.warn ? '#D63030' : step.highlight ? color : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                color: step.warn ? '#D63030' : step.highlight ? color : 'var(--text-muted)',
                flexShrink: 0,
              }}>
                {i + 1}
              </div>
              {/* Label */}
              <div style={{ marginTop: 7, textAlign: 'center', padding: '0 4px' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 2 }}>
                  {step.label}
                </div>
                <div style={{ fontSize: 10, color: step.warn ? '#D63030' : step.highlight ? color : 'var(--text-muted)', fontWeight: step.highlight ? 600 : 400 }}>
                  {step.detail}
                </div>
              </div>
            </div>

            {/* Connector */}
            {i < steps.length - 1 && (
              <div style={{
                height: 2,
                flex: 0,
                width: 20,
                background: 'var(--border)',
                marginTop: 13,
                flexShrink: 0,
              }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
