'use client';

import { useState } from 'react';
import { patients, declineReasonLabels, declineReasonActions, DeclineReason, trProgressionRisk, researchRiskFactors } from '../data/patients';
import { XCircle, ArrowRight, RotateCcw, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import Badge from './Badge';
import Card from './Card';

const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};

/** Derive priority entirely from patient-level clinical signals */
function getPatientPriority(p: typeof patients[0]): {
  level: 'critical' | 'high' | 'moderate' | 'watch';
  label: string;
  reasons: string[];
  color: string;
} {
  const reasons: string[] = [];

  // Days since notification — disease is progressing regardless of decline
  if (p.daysSinceNotification >= 75) reasons.push(`Day ${p.daysSinceNotification} — near 90-day loss threshold`);
  else if (p.daysSinceNotification >= 60) reasons.push(`Day ${p.daysSinceNotification} — 60-day escalation passed`);

  // TR-specific: severity tier progression risk
  if (p.pathway === 'tricuspid') {
    const risk = trProgressionRisk[p.echoSeverity];
    if (risk && risk.pct >= 10) reasons.push(`${risk.pct}% progression risk (Khalique et al.)`);
    else if (risk && risk.pct >= 4) reasons.push(`${risk.pct}% progression risk (Khalique et al.)`);
    if (p.sex === 'F') reasons.push('Female — 1.6× progression risk, 20% less likely to receive follow-up');
    if (p.rvsp && p.rvsp > 40) reasons.push(`Elevated RVSP ${p.rvsp} mmHg`);
  }

  // AS-specific: validated risk factors
  if (p.pathway === 'aortic') {
    if (p.esrd) reasons.push('ESRD — HR 3.34 adverse outcomes (Salem et al.)');
    if (p.atrial_fibrillation) reasons.push('Atrial fibrillation — HR 3.29 adverse outcomes (Salem et al.)');
    if (p.lvef !== undefined && p.lvef < 50) reasons.push(`LVEF ${p.lvef}% — elevated progression risk`);
  }

  // NYHA class
  if (p.nyhaClass && p.nyhaClass >= 3) reasons.push(`NYHA Class III — symptomatic burden`);

  // Frailty (high frailty = worth monitoring for new options)
  if (p.frailtyScore && p.frailtyScore >= 4) reasons.push(`Frailty score ${p.frailtyScore}/5 — monitor for less invasive options`);

  // Severity
  if (p.echoSeverity === 'severe') reasons.push('Severe disease confirmed on echo');

  const riskCount = reasons.length;
  if (p.daysSinceNotification >= 75 || (p.pathway === 'aortic' && p.esrd && p.atrial_fibrillation)) {
    return { level: 'critical', label: 'Critical', reasons, color: 'var(--danger)' };
  }
  if (riskCount >= 3 || (p.pathway === 'tricuspid' && p.sex === 'F' && p.daysSinceNotification >= 30)) {
    return { level: 'high', label: 'High Priority', reasons, color: 'var(--gold)' };
  }
  if (riskCount >= 2) {
    return { level: 'moderate', label: 'Moderate', reasons, color: 'var(--accent)' };
  }
  return { level: 'watch', label: 'Monitor', reasons, color: 'var(--text-muted)' };
}

export default function DeclineReRouting() {
  const [selectedPatient, setSelectedPatient] = useState<typeof patients[0] | null>(null);
  const [selectedReason, setSelectedReason] = useState<DeclineReason | null>(null);
  const [routed, setRouted] = useState(false);

  const activePatients = patients.filter((p) => p.status === 'pending' || p.status === 'review_outstanding');
  const existingDeclines = patients.filter((p) => p.status === 'declined');
  const action = selectedReason ? declineReasonActions[selectedReason] : null;

  // Sort active patients by patient-driven priority
  const sortedActive = [...activePatients].sort((a, b) => {
    const order = { critical: 0, high: 1, moderate: 2, watch: 3 };
    return order[getPatientPriority(a).level] - order[getPatientPriority(b).level];
  });

  const sortedDeclines = [...existingDeclines].sort((a, b) => {
    const order = { critical: 0, high: 1, moderate: 2, watch: 3 };
    return order[getPatientPriority(a).level] - order[getPatientPriority(b).level];
  });

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <XCircle size={20} color="var(--accent)" />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Decline Learning & Re-Routing Agent</h1>
          <Badge label="Active" variant="success" />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          &ldquo;Not referring&rdquo; is a branch point, not a dead end. Every decline captures a reason and re-routes the patient based on their clinical profile — priority is driven by disease severity, progression risk, and time elapsed.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Left: New Decline Input */}
        <div>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Log a Decline Decision
          </h2>

          <Card style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>SELECT PATIENT</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sortedActive.map((p) => {
                const priority = getPatientPriority(p);
                const PriorityIcon = priority.level === 'critical' ? AlertCircle : priority.level === 'high' ? AlertTriangle : null;
                return (
                  <button
                    key={p.id}
                    onClick={() => { setSelectedPatient(p); setSelectedReason(null); setRouted(false); }}
                    style={{
                      padding: '10px 14px',
                      background: selectedPatient?.id === p.id ? 'var(--accent-dim)' : 'var(--surface-2)',
                      border: `1px solid ${selectedPatient?.id === p.id ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 8,
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        {PriorityIcon && <PriorityIcon size={12} color={priority.color} />}
                        {p.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {p.condition} · Day {p.daysSinceNotification}
                      </div>
                      <div style={{ fontSize: 11, color: priority.color, fontWeight: 600, marginTop: 2 }}>
                        {priority.label}
                      </div>
                    </div>
                    <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Patient Priority Breakdown */}
          {selectedPatient && !routed && (
            <Card style={{ marginBottom: 16, borderColor: `${getPatientPriority(selectedPatient).color}44` }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8 }}>
                Priority
              </div>
              {(() => {
                const priority = getPatientPriority(selectedPatient);
                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: priority.color }}>{priority.label}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {priority.reasons.map((r, i) => (
                        <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                          <span style={{ color: priority.color, flexShrink: 0, marginTop: 1 }}>·</span>
                          {r}
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </Card>
          )}

          {/* Reason Select */}
          {selectedPatient && !routed && (
            <Card style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>DECLINE REASON</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(Object.entries(declineReasonLabels) as [DeclineReason, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedReason(key)}
                    style={{
                      padding: '10px 14px',
                      background: selectedReason === key ? 'var(--surface-3)' : 'var(--surface-2)',
                      border: `1px solid ${selectedReason === key ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{label}</span>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {/* Routing Preview */}
          {selectedReason && action && !routed && (
            <Card style={{ borderColor: 'var(--accent)', background: 'var(--accent-dim)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>
                Routing Action
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <ArrowRight size={16} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{action.label}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{action.description}</div>
                </div>
              </div>
              <button
                onClick={() => setRouted(true)}
                style={{
                  marginTop: 14,
                  padding: '9px 18px',
                  background: 'var(--accent)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <RotateCcw size={13} /> Confirm & Re-Route Patient
              </button>
            </Card>
          )}

          {routed && selectedPatient && selectedReason && action && (
            <Card style={{ borderColor: 'var(--success)', background: 'var(--success-dim)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle size={18} color="var(--success)" />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>Patient Re-Routed</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                    {selectedPatient.name} → {action.label}. Patient remains in the care funnel.
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right: Existing Declines */}
        <div>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Previously Declined — Re-Routing Status
          </h2>

          {/* Summary */}
          <div style={{ padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: 'flex', gap: 20 }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>TRICUSPID</span>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--tricuspid)' }}>33</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>not referring (57%)</div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: 20 }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Largest addressable bottleneck. Primary driver: physician unfamiliarity with 2024 FDA-approved devices.<br />
                  <span style={{ color: 'var(--gold)', fontWeight: 600 }}>Priority ordered by disease progression risk, not decline reason.</span>
                </div>
              </div>
            </div>
          </div>

          {sortedDeclines.map((p) => {
            const reason = p.declineReason;
            const act = reason ? declineReasonActions[reason] : null;
            const priority = getPatientPriority(p);
            const PriorityIcon = priority.level === 'critical' ? AlertCircle : priority.level === 'high' ? AlertTriangle : null;

            return (
              <Card key={p.id} style={{ marginBottom: 12, borderColor: priority.level === 'critical' ? 'rgba(239,68,68,0.3)' : priority.level === 'high' ? 'rgba(245,158,11,0.2)' : 'var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {PriorityIcon && <PriorityIcon size={12} color={priority.color} />}
                      {p.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Age {p.age} · {p.sex === 'F' ? 'Female' : 'Male'} · {p.condition}</div>
                  </div>
                  <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                </div>

                {/* Patient priority signals */}
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: priority.color, marginBottom: 4 }}>{priority.label}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {priority.reasons.slice(0, 2).map((r, i) => (
                      <div key={i} style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 5 }}>
                        <span style={{ color: priority.color }}>·</span>{r}
                      </div>
                    ))}
                  </div>
                </div>

                {reason && (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8, padding: '6px 10px', background: 'var(--surface-2)', borderRadius: 6 }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Decline reason: </span>
                    {declineReasonLabels[reason]}
                  </div>
                )}

                {act && (
                  <div style={{ padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ArrowRight size={12} color="var(--accent)" />
                    <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{act.label}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>— {act.description.split('.')[0]}</span>
                  </div>
                )}
              </Card>
            );
          })}

          <div style={{ marginTop: 8, padding: '12px 16px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}>
            <div style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>Feedback Loop</div>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Decline reason data feeds back into the identification model. Patients flagged as &ldquo;not severe as flagged&rdquo; train the algorithm to improve targeting precision over time — reducing false positives and rebuilding physician trust.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
