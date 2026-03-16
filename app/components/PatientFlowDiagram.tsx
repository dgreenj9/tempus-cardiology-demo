'use client';

import { patients } from '../data/patients';

// ── Derived outcome data ──────────────────────────────────────────────────

const referred = patients.filter(p => p.status === 'referred');
const withOutcomes = referred.filter(p => p.outcomeKCCQ !== undefined && p.outcomeKCCQFollowup !== undefined);

const kccqDeltas = withOutcomes.map(p => ({
  name: p.name.split(' ')[0],
  pathway: p.pathway,
  procedure: p.interventionType ?? '—',
  baseline: p.outcomeKCCQ!,
  followup: p.outcomeKCCQFollowup!,
  delta: p.outcomeKCCQFollowup! - p.outcomeKCCQ!,
  notes: p.procedureNotes,
}));

const avgDelta = kccqDeltas.length
  ? Math.round(kccqDeltas.reduce((s, d) => s + d.delta, 0) / kccqDeltas.length)
  : 0;

// Procedure breakdown
const procedureCounts: Record<string, number> = {};
referred.forEach(p => {
  if (p.interventionType) {
    procedureCounts[p.interventionType] = (procedureCounts[p.interventionType] ?? 0) + 1;
  }
});

// MCID for KCCQ is ~5 pts; clinically meaningful threshold often set at 10+
const meaningfulImprovement = kccqDeltas.filter(d => d.delta >= 10).length;

// Population-level estimates (research-grounded)
// EMG serves ~12,000 attributed cardiology patients (estimated from case data)
// Khalique et al.: 10% of moderate-severe TR progress within 1 year without intervention
// Salem et al.: 32% of moderate AS progress to severe within 1 year
// TRILUMINATE: TR interventions reduce HF hospitalization by ~31% at 1 year
// COAPT: TEER reduces HF hospitalization by 47% at 2 years

const trReferred    = referred.filter(p => p.pathway === 'tricuspid').length;
const mrReferred    = referred.filter(p => p.pathway === 'mitral').length;
const asReferred    = referred.filter(p => p.pathway === 'aortic').length;

// Estimated progression events prevented per research data
const trProgressionPrevented = Math.round(trReferred * 0.10); // 10%/yr moderate-severe progression
const asProgressionPrevented = Math.round(asReferred * 0.32); // 32%/yr moderate→severe AS

// Estimated HF hospitalizations averted
// TR: ~31% reduction (TRILUMINATE Pivotal); MR: ~47% reduction (COAPT)
// Baseline: TR patients have ~1.4 HF admissions/yr; MR secondary ~2.1/yr
const trHFAvert = Math.round(trReferred * 0.31 * 1.4);
const mrHFAvert = Math.round(mrReferred * 0.47 * 2.1);
const totalHFAvert = trHFAvert + mrHFAvert;

// Care gap closure at population level
const totalIdentified = 128; // from case data — care gap patients
const totalReferred   = referred.length;
const closureRate     = Math.round((totalReferred / totalIdentified) * 100);

const PATHWAY_COLOR: Record<string, string> = {
  tricuspid: '#4080FF',
  mitral: '#8099B8',
  aortic: '#C9A227',
};

function KCCQBar({ baseline, followup, delta, name, procedure, pathway }: typeof kccqDeltas[0]) {
  const color = PATHWAY_COLOR[pathway];
  const maxVal = 100;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{name}</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>{procedure}</span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#4080FF' }}>+{delta} pts</span>
      </div>
      {/* Baseline bar */}
      <div style={{ position: 'relative', height: 8, background: 'var(--surface-3)', borderRadius: 4, marginBottom: 3 }}>
        <div style={{ width: `${baseline}%`, height: '100%', background: 'var(--border)', borderRadius: 4, position: 'absolute' }} />
        <div style={{ width: `${followup}%`, height: '100%', background: color, borderRadius: 4, opacity: 0.9, position: 'absolute' }} />
      </div>
      <div style={{ display: 'flex', gap: 12, fontSize: 10, color: 'var(--text-muted)' }}>
        <span>Baseline: <strong style={{ color: 'var(--text-secondary)' }}>{baseline}</strong></span>
        <span>6-month: <strong style={{ color }}>{followup}</strong></span>
      </div>
    </div>
  );
}

export default function PatientFlowDiagram() {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: '20px 24px',
      marginBottom: 24,
    }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
          Clinical Impact
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
          Interventions completed · Quality of life outcomes · Population health effects
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2px 1fr 2px 1fr', gap: 0, alignItems: 'start' }}>

        {/* ── Column 1: Interventions ── */}
        <div style={{ paddingRight: 24 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Interventions Completed
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: '#4080FF', lineHeight: 1 }}>
              {referred.length}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>procedures</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
            {Object.entries(procedureCounts).map(([proc, count]) => (
              <div key={proc} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 7 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{proc}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{count}</span>
              </div>
            ))}
          </div>

          <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>By pathway</div>
            {[
              { label: 'Tricuspid Regurgitation', count: trReferred, color: '#4080FF' },
              { label: 'Mitral Regurgitation',    count: mrReferred, color: '#8099B8' },
              { label: 'Aortic Stenosis',         count: asReferred, color: '#C9A227' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.label}</span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: item.color }}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ background: 'var(--border)', alignSelf: 'stretch', margin: '0 4px' }} />

        {/* ── Column 2: Quality of Life ── */}
        <div style={{ paddingLeft: 24, paddingRight: 24 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Quality of Life — Kansas City Cardiomyopathy Questionnaire (KCCQ)
          </div>

          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 36, fontWeight: 800, color: '#4080FF', lineHeight: 1 }}>+{avgDelta}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>avg score improvement</div>
            </div>
            <div>
              <div style={{ fontSize: 36, fontWeight: 800, color: '#4080FF', lineHeight: 1 }}>{meaningfulImprovement}/{kccqDeltas.length}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>clinically meaningful<br />(≥10 pt gain)</div>
            </div>
          </div>

          <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            {kccqDeltas.map(d => (
              <KCCQBar key={d.name} {...d} />
            ))}
          </div>

          <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 7, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            KCCQ Minimal Clinically Important Difference (MCID) = 5 pts. Scores of ≥10 pts indicate substantial improvement in heart failure symptoms and functional status.
          </div>
        </div>

        {/* Divider */}
        <div style={{ background: 'var(--border)', alignSelf: 'stretch', margin: '0 4px' }} />

        {/* ── Column 3: Population Health ── */}
        <div style={{ paddingLeft: 24 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Population Health Effects
          </div>

          {/* Care gap closure */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#4080FF', lineHeight: 1, marginBottom: 3 }}>
              {closureRate}%
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>care gap closure rate</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{totalReferred} of {totalIdentified} identified patients reached intervention</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>

            <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#4080FF', marginBottom: 2 }}>
                ~{trProgressionPrevented + asProgressionPrevented}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                disease progression events estimated prevented
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                TR: {trProgressionPrevented} (Khalique et al., 10%/yr at moderate-severe) · AS: {asProgressionPrevented} (Salem et al., 32%/yr moderate→severe)
              </div>
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#4080FF', marginBottom: 2 }}>
                ~{totalHFAvert}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                heart failure hospitalizations estimated averted
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                TR: {trHFAvert} (TRILUMINATE Pivotal, 31% reduction) · MR: {mrHFAvert} (COAPT, 47% reduction at 2 yrs)
              </div>
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                Moderate AS outcome risk — Salem et al., AJC 2024
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Moderate AS carries equivalent adverse outcome risk to severe AS (OR 0.84, p=0.296). Early identification prevents the false reassurance of a "moderate" classification.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
