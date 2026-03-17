'use client';

import { patients, researchRiskFactors, opportunityPatients, addressablePopulation } from '../data/patients';
import { AlertTriangle, ArrowRight, TrendingDown, ChevronRight, Layers } from 'lucide-react';
import ValveIcon from './ValveIcon';

// ── Urgent patient priority (mirrors Queue logic) ────────────────────────
function patientScore(p: typeof patients[0]): number {
  let s = 0;
  if (p.daysSinceNotification >= 75) s += 30;
  else if (p.daysSinceNotification >= 60) s += 20;
  else if (p.daysSinceNotification >= 30) s += 10;
  const risks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
  s += risks.length * 8;
  if (p.nyhaClass && p.nyhaClass >= 3) s += 5;
  if (p.pathway === 'tricuspid' && p.sex === 'F') s += 8;
  return s;
}

const queuePatients = patients
  .filter(p => p.status === 'pending' || p.status === 'review_outstanding')
  .sort((a, b) => patientScore(b) - patientScore(a));

const urgentPatients = queuePatients.filter(p => patientScore(p) >= 30).slice(0, 3);

// ── Outcome data for impact strip ────────────────────────────────────────
const referred       = patients.filter(p => p.status === 'referred');
const withOutcomes   = referred.filter(p => p.outcomeKCCQ !== undefined && p.outcomeKCCQFollowup !== undefined);
const avgKCCQ        = withOutcomes.length
  ? Math.round(withOutcomes.reduce((s, p) => s + (p.outcomeKCCQFollowup! - p.outcomeKCCQ!), 0) / withOutcomes.length)
  : 0;
const trReferred     = referred.filter(p => p.pathway === 'tricuspid').length;
const mrReferred     = referred.filter(p => p.pathway === 'mitral').length;
const totalHFAvert   = Math.round(trReferred * 0.31 * 1.4) + Math.round(mrReferred * 0.47 * 2.1);

// ── Pathway config ───────────────────────────────────────────────────────
const pathways = [
  {
    id:         'tricuspid' as const,
    label:      'Tricuspid Regurgitation',
    emg:        29,
    bench:      75,
    gap:        -46,
    bottleneck: '57% of notifications actively declined by referring physician.',
    stakes:     'TR progression accelerates at moderate-severe: 10%/year without intervention. Female patients carry 1.6× higher progression risk yet are 20% less likely to receive follow-up echo.',
    source:     'Khalique et al., JACC 2023',
    navTarget:  'pipeline',
  },
  {
    id:         'mitral' as const,
    label:      'Mitral Regurgitation',
    emg:        10,
    bench:      28,
    gap:        -18,
    bottleneck: '56% of notifications lost to follow-up after 90 days with no recorded action.',
    stakes:     'COAPT trial: TEER reduces heart failure hospitalization by 47% at 2 years for secondary MR patients on maximally tolerated GDMT.',
    source:     'COAPT Trial',
    navTarget:  'pipeline',
  },
  {
    id:         'aortic' as const,
    label:      'Aortic Stenosis',
    emg:        29,
    bench:      51,
    gap:        -22,
    bottleneck: 'Only 10 of 29 identified patients reached the clinic. Identification gap precedes the referral problem.',
    stakes:     '32% of moderate AS progresses to severe within 1 year. Moderate AS carries equivalent adverse outcome risk as severe — the "moderate" classification creates false reassurance.',
    source:     'Salem et al., AJC 2024',
    navTarget:  'queue',
  },
];

const PATHWAY_COLOR: Record<string, string> = {
  tricuspid: '#4080FF',
  mitral:    '#8099B8',
  aortic:    '#C9A227',
};

// ── Sub-components ───────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
      {children}
    </div>
  );
}

function NavLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 12, fontWeight: 600, padding: 0 }}>
      {label} <ArrowRight size={12} />
    </button>
  );
}

// ── Main component ───────────────────────────────────────────────────────

interface DashboardProps {
  onNavigate: (tab: string, patientId?: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  return (
    <div style={{ padding: '28px 32px', width: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
          Q1 2026 · Example Medical Group
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', margin: 0, marginBottom: 6 }}>
          Program Overview
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, maxWidth: 620 }}>
          EMG's care gap closure rates are significantly below all-site benchmarks across all three structural heart disease pathways. {queuePatients.length} patients are currently awaiting physician review.
        </p>
      </div>

      {/* ── Urgent Actions ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <SectionLabel>Urgent Actions</SectionLabel>
          <NavLink label={`View all ${queuePatients.length} in queue`} onClick={() => onNavigate('queue')} />
        </div>

        {urgentPatients.length === 0 ? (
          <div style={{ padding: '16px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13, color: 'var(--text-muted)' }}>
            No critical escalations at this time.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {urgentPatients.map(p => {
              const risks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
              const color = PATHWAY_COLOR[p.pathway];
              const isLate = p.daysSinceNotification >= 75;
              return (
                <button
                  key={p.id}
                  onClick={() => onNavigate('queue', p.id)}
                  style={{
                    background: 'var(--surface)',
                    border: `1px solid ${isLate ? 'rgba(224,69,69,0.35)' : 'var(--border)'}`,
                    borderRadius: 10,
                    padding: '14px 16px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Age {p.age} · {p.sex === 'F' ? 'Female' : 'Male'} · {p.id}</div>
                      </div>
                    </div>
                    <span style={{
                      fontSize: 10, fontWeight: 700,
                      color: isLate ? '#E04545' : 'var(--silver)',
                      background: isLate ? 'var(--danger-dim)' : 'var(--silver-dim)',
                      padding: '2px 7px', borderRadius: 100,
                    }}>
                      Day {p.daysSinceNotification}
                    </span>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {p.condition} · {p.echoSeverity.replace('-', '–')}
                  </div>

                  {risks.length > 0 && (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {risks.slice(0, 2).map(r => (
                        <span key={r.factor} style={{ fontSize: 10, color: '#E04545', background: 'var(--danger-dim)', padding: '2px 7px', borderRadius: 100, fontWeight: 600 }}>
                          {r.factor}{r.hazardRatio ? ` HR ${r.hazardRatio}` : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 11, fontWeight: 600 }}>
                    Review patient <ChevronRight size={11} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Pathway Performance ── */}
      <div style={{ marginBottom: 32 }}>
        <SectionLabel>Pathway Performance</SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {pathways.map(pw => {
            const color = PATHWAY_COLOR[pw.id];
            return (
              <div
                key={pw.id}
                className="card-link"
                onClick={() => onNavigate(pw.navTarget)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 2 }}>{pw.label}</div>
                    <div style={{ fontSize: 26, fontWeight: 800, color: '#E04545', lineHeight: 1 }}>{pw.gap}pp</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>vs. all-site benchmark</div>
                  </div>
                  <ValveIcon pathway={pw.id} size={44} />
                </div>

                {/* Rate bar */}
                <div>
                  <div style={{ height: 5, background: 'var(--surface-3)', borderRadius: 3, position: 'relative', marginBottom: 5 }}>
                    <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pw.bench}%`, background: 'var(--border)', borderRadius: 3 }} />
                    <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pw.emg}%`, background: color, borderRadius: 3 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                    <span style={{ color, fontWeight: 700 }}>EMG {pw.emg}%</span>
                    <span style={{ color: 'var(--text-muted)' }}>Benchmark {pw.bench}%</span>
                  </div>
                </div>

                {/* Bottleneck */}
                <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8, borderLeft: `3px solid ${color}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Primary bottleneck</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{pw.bottleneck}</div>
                </div>

                {/* Clinical stakes */}
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <AlertTriangle size={10} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} color="var(--silver)" />
                  {pw.stakes}
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', opacity: 0.7, marginTop: 4 }}>📄 {pw.source}</div>
                </div>

                {/* Nav link */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 11, fontWeight: 600 }}>
                  {pw.navTarget === 'pipeline' ? 'View in Pipeline' : 'Review in Queue'} <ArrowRight size={11} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Opportunity Pipeline callout ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <SectionLabel>Opportunity Pipeline — Mild &amp; Moderate Disease</SectionLabel>
          <NavLink label="View opportunity pipeline →" onClick={() => onNavigate('opportunity')} />
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 22px' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 16 }}>
            <Layers size={16} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                The current pipeline only addresses severe disease. The higher ROI is upstream.
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {opportunityPatients.length} mild/moderate patients are identified but not in the active referral pipeline. Catching disease at moderate prevents the downstream harm and cost of late-stage intervention — and represents a significantly larger addressable population.
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {Object.entries(addressablePopulation).map(([pw, data]) => {
              const color = PATHWAY_COLOR[pw as keyof typeof PATHWAY_COLOR];
              const overdueInPathway = opportunityPatients.filter(p => p.pathway === pw && p.nextSurveillanceDue < 0).length;
              return (
                <div key={pw} className="card-link" onClick={() => onNavigate('opportunity')} style={{ padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 9, borderLeft: `3px solid ${color}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color, marginBottom: 6 }}>
                    {pw === 'tricuspid' ? 'Tricuspid Regurgitation' : pw === 'mitral' ? 'Mitral Regurgitation' : 'Aortic Stenosis'}
                  </div>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{data.opportunityPool}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>mild/mod identified</div>
                    </div>
                    {overdueInPathway > 0 && (
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: '#E04545' }}>{overdueInPathway}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>overdue surveillance</div>
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-muted)' }}>~{data.estimatedInPanel}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>est. in panel</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Platform Impact ── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <SectionLabel>Platform Impact to Date</SectionLabel>
          <NavLink label="Full outcomes →" onClick={() => onNavigate('outcomes')} />
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
            {[
              { value: referred.length,          label: 'Procedures completed',             sub: 'across 3 pathways',       nav: 'outcomes' },
              { value: `+${avgKCCQ} pts`,         label: 'Avg KCCQ improvement',             sub: 'at 6-month follow-up',    nav: 'outcomes' },
              { value: `~${totalHFAvert}`,        label: 'HF hospitalizations est. averted', sub: 'TRILUMINATE · COAPT data', nav: 'outcomes' },
              { value: `${queuePatients.length}`, label: 'Patients awaiting review',         sub: 'in active queue',         nav: 'queue'    },
            ].map((item, i, arr) => (
              <div
                key={item.label}
                className="card-link"
                onClick={() => onNavigate(item.nav)}
                style={{
                  paddingLeft: i > 0 ? 24 : 0,
                  paddingRight: i < arr.length - 1 ? 24 : 0,
                  paddingTop: 8, paddingBottom: 8,
                  borderLeft: i > 0 ? '1px solid var(--border)' : 'none',
                  borderRadius: 8,
                }}
              >
                <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)', lineHeight: 1, marginBottom: 4 }}>
                  {item.value}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 2 }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.sub}</div>
                <div style={{ fontSize: 10, color: 'var(--accent)', marginTop: 4, fontWeight: 600 }}>View → </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
