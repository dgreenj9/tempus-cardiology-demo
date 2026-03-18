'use client';

import { useState } from 'react';
import { patients, declineReasonLabels, declineReasonActions, researchRiskFactors, carePathwayCompliance } from '../data/patients';
import { Zap, AlertCircle, CheckCircle, Send, ArrowRight, Activity } from 'lucide-react';
import AgentActionModal, { AgentActionConfig, getReengageConfig } from './AgentActionModal';
import Badge from './Badge';
import Card from './Card';

const pathwayColor: Record<string, string> = {
  tricuspid: 'var(--tricuspid)', mitral: 'var(--mitral)', aortic: 'var(--aortic)',
};
const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};

function escalationColor(days: number) {
  if (days >= 75) return 'var(--danger)';
  if (days >= 60) return 'var(--danger)';
  if (days >= 30) return 'var(--accent)';
  return 'var(--silver)';
}

function automatedActions(days: number): { label: string; day: string }[] {
  const acts = [];
  if (days >= 30) acts.push({ label: 'Follow-up sent', day: 'Day 30' });
  if (days >= 60) acts.push({ label: 'Escalation sent', day: 'Day 60' });
  if (days >= 75) acts.push({ label: 'Final alert sent', day: 'Day 75' });
  if (days >= 90) acts.push({ label: 'Marked lost', day: 'Day 90' });
  return acts;
}

function nextAction(days: number): string | null {
  if (days >= 90) return null;
  if (days >= 75) return `Expires in ${90 - days} days`;
  if (days >= 60) return `Final alert in ${75 - days} days`;
  if (days >= 30) return `Escalation in ${60 - days} days`;
  return `First follow-up in ${30 - days} days`;
}

function DayBar({ days }: { days: number }) {
  const pct = Math.min(days / 90, 1) * 100;
  const color = escalationColor(days);
  return (
    <div style={{ flex: 1, minWidth: 120 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color }}> Day {days}</span>
        {nextAction(days) && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{nextAction(days)}</span>}
      </div>
      <div style={{ height: 4, background: 'var(--surface-3)', borderRadius: 2, position: 'relative' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
    </div>
  );
}

interface PipelineProps { onNavigate?: (tab: string) => void; }

export default function Pipeline({ onNavigate }: PipelineProps = {}) {
  const [manuallySent, setManuallySent] = useState<Record<string, boolean>>({});
  const [agentConfig, setAgentConfig] = useState<AgentActionConfig | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const reengagementPatients = patients
    .filter(p => ['pending', 'review_outstanding', 'lost'].includes(p.status))
    .sort((a, b) => b.daysSinceNotification - a.daysSinceNotification);

  const declinedPatients = patients
    .filter(p => p.status === 'declined')
    .sort((a, b) => {
      const priorityA = (researchRiskFactors[a.pathway] ?? []).filter(f => f.check(a)).length + (a.daysSinceNotification >= 60 ? 2 : 0);
      const priorityB = (researchRiskFactors[b.pathway] ?? []).filter(f => f.check(b)).length + (b.daysSinceNotification >= 60 ? 2 : 0);
      return priorityB - priorityA;
    });

  const allPatients = patients.length;
  const withFollowUp = patients.filter(p => p.hasFollowUpEcho).length;
  const complianceRate = Math.round((withFollowUp / allPatients) * 100);

  return (
    <>
    {agentConfig && <AgentActionModal config={agentConfig} onClose={() => setAgentConfig(null)} />}
    <div style={{ padding: '24px 32px', width: '100%' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
          Q1 2026 · Example Medical Group
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Pipeline</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* ── Left: Re-engagement ── */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Re-engagement</div>
            <div style={{ display: 'flex', gap: 5 }}>
              <Badge label={`${reengagementPatients.filter(p => p.daysSinceNotification >= 75).length} critical`} variant="danger" />
              <Badge label={`${reengagementPatients.length} total`} variant="muted" />
            </div>
          </div>

          {/* Escalation key */}
          <div style={{ display: 'flex', gap: 14, marginBottom: 14, fontSize: 11 }}>
            {[
              { label: 'Day 30', color: 'var(--accent)' },
              { label: 'Day 60', color: 'var(--danger)' },
              { label: 'Day 75', color: 'var(--danger)' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 4, color: item.color, fontWeight: 600 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.color }} />
                {item.label}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {reengagementPatients.map(p => {
              const acts = automatedActions(p.daysSinceNotification);
              const isExpanded = expanded[p.id];
              const isSent = manuallySent[p.id];
              return (
                <div
                  key={p.id}
                  style={{
                    background: 'var(--surface)',
                    border: `1px solid ${p.daysSinceNotification >= 75 ? 'rgba(204,59,59,0.25)' : 'var(--border)'}`,
                    borderRadius: 9,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', cursor: 'pointer' }}
                    onClick={() => setExpanded(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                  >
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: pathwayColor[p.pathway], flexShrink: 0 }} />
                    <div style={{ minWidth: 130 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.physician}</div>
                    </div>
                    <DayBar days={p.daysSinceNotification} />
                    {acts.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <Zap size={11} color="var(--accent)" />
                        <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{acts.length}</span>
                      </div>
                    )}
                    <div style={{ flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                      {isSent ? (
                        <CheckCircle size={14} color="var(--success)" />
                      ) : (
                        <button
                          onClick={() => {
                            const reason = p.declineReason ? declineReasonLabels[p.declineReason] : 'Declined';
                            setAgentConfig(getReengageConfig(p.name, reason));
                            setManuallySent(prev => ({ ...prev, [p.id]: true }));
                          }}
                          style={{ padding: '4px 10px', background: 'var(--accent)', border: 'none', borderRadius: 6, fontSize: 11, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
                        >
                          <Zap size={9} /> Re-engage
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={{ padding: '0 14px 12px', borderTop: '1px solid var(--border-subtle)' }}>
                      {acts.length === 0 ? (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', paddingTop: 10 }}>
                          No automated actions fired yet. First follow-up at Day 30.
                        </div>
                      ) : (
                        <div style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                          {acts.map((a, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--surface-2)', borderRadius: 6 }}>
                              <Zap size={11} color="var(--accent)" />
                              <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>{a.label}</span>
                              <Badge label={a.day} variant="muted" />
                              <Badge label="Auto" variant="accent" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Right: Declined + Compliance ── */}
        <div>
          {/* Care pathway compliance */}
          <Card className="card-link" onClick={() => onNavigate?.('outcomes')} style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={14} color="var(--accent)" />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>6-Month Follow-Up Compliance</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>Full outcomes →</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 7, textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>EMG</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: (100 - complianceRate) > 60 ? 'var(--danger)' : 'var(--silver)' }}>
                  {100 - complianceRate}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>non-compliant</div>
              </div>
              <div style={{ padding: '10px', background: 'var(--danger-dim)', borderRadius: 7, textAlign: 'center', border: '1px solid rgba(204,59,59,0.15)' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>Published Baseline</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--danger)' }}>
                  {carePathwayCompliance.publishedNonComplianceRate}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>lacked 6-mo follow-up</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              O'Hair et al., Ann Thorac Surg 2022 · n=60,145
            </div>
          </Card>

          {/* Declined patients */}
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
            Declined — Re-routing Status
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {declinedPatients.map(p => {
              const reason = p.declineReason;
              const act = reason ? declineReasonActions[reason] : null;
              const activeRisks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
              return (
                <Card key={p.id} style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2 }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: pathwayColor[p.pathway], flexShrink: 0 }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {p.name}
                        </span>
                        {p.sex === 'F' && p.pathway === 'tricuspid' && (
                          <span style={{ fontSize: 10, color: 'var(--silver)', fontWeight: 600 }}>↑ Risk</span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Age {p.age} · {p.sex === 'F' ? 'F' : 'M'} · Day {p.daysSinceNotification}
                      </div>
                    </div>
                    <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                  </div>

                  {reason && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                      {declineReasonLabels[reason]}
                    </div>
                  )}

                  {activeRisks.length > 0 && (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                      {activeRisks.map(f => (
                        <span key={f.factor} style={{ fontSize: 10, color: 'var(--danger)', background: 'var(--danger-dim)', padding: '2px 7px', borderRadius: 100, fontWeight: 600 }}>
                          {f.factor}{f.hazardRatio ? ` HR ${f.hazardRatio}` : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  {act && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: 'var(--surface-2)', borderRadius: 6 }}>
                      <ArrowRight size={11} color="var(--accent)" />
                      <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{act.label}</span>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
