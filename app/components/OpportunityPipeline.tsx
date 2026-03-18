'use client';

import { useState } from 'react';
import {
  opportunityPatients, OpportunityPatient,
  opportunityActionLabels, opportunityActionDescriptions,
  addressablePopulation, trProgressionRisk,
} from '../data/patients';
import { Clock, AlertTriangle, BookOpen, ChevronRight, CalendarCheck, Activity, Zap } from 'lucide-react';
import AgentActionModal, { AgentActionConfig, getSurveillanceConfig, getConsultConfig, getGdmtConfig } from './AgentActionModal';
import ValveIcon from './ValveIcon';
import Card from './Card';
import Badge from './Badge';

// ── Helpers ──────────────────────────────────────────────────────────────

const PATHWAY_COLOR: Record<string, string> = {
  tricuspid: '#4080FF', mitral: '#8099B8', aortic: '#C9A227',
};
const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};

function urgencyScore(p: OpportunityPatient): number {
  let s = 0;
  if (p.nextSurveillanceDue < -90) s += 40;
  else if (p.nextSurveillanceDue < -30) s += 28;
  else if (p.nextSurveillanceDue < 0)   s += 18;
  else if (p.nextSurveillanceDue < 30)  s += 10;
  s += Math.min(p.progressionRiskPct * 1.5, 20);
  if (p.esrd) s += 12;
  if (p.atrial_fibrillation) s += 6;
  if (p.recommendedAction === 'initiate_gdmt') s += 10;
  if (p.recommendedAction === 'refer_for_discussion') s += 8;
  return s;
}

function surveillanceStatus(days: number): { label: string; color: string } {
  if (days < -90) return { label: `${Math.abs(days)}d overdue`, color: '#E04545' };
  if (days < -30) return { label: `${Math.abs(days)}d overdue`, color: '#E04545' };
  if (days < 0)   return { label: `${Math.abs(days)}d overdue`, color: '#8099B8' };
  if (days < 30)  return { label: `Due in ${days}d`, color: '#C9A227' };
  if (days < 90)  return { label: `Due in ${days}d`, color: '#8099B8' };
  return { label: `Due in ${days}d`, color: 'var(--text-muted)' };
}

function actionVariant(a: string): 'danger' | 'accent' | 'silver' | 'gold' | 'muted' {
  if (a === 'initiate_gdmt' || a === 'refer_for_discussion') return 'danger';
  if (a === 'schedule_surveillance_echo' || a === 'optimize_gdmt') return 'accent';
  if (a === 'calcium_score_ct') return 'gold';
  return 'muted';
}

// ── Summary counts ───────────────────────────────────────────────────────

const sorted = [...opportunityPatients].sort((a, b) => urgencyScore(b) - urgencyScore(a));
const overdueCount = opportunityPatients.filter(p => p.nextSurveillanceDue < 0).length;
const dueSoonCount = opportunityPatients.filter(p => p.nextSurveillanceDue >= 0 && p.nextSurveillanceDue < 30).length;
const totalEstimated = Object.values(addressablePopulation).reduce((s, v) => s + v.estimatedInPanel, 0);

// ── Main component ───────────────────────────────────────────────────────

interface OpportunityPipelineProps { onNavigate?: (tab: string) => void; }

export default function OpportunityPipeline({ onNavigate }: OpportunityPipelineProps = {}) {
  const [selected, setSelected] = useState<OpportunityPatient | null>(sorted[0] ?? null);
  const [pathwayFilter, setPathwayFilter] = useState<string | null>(null);
  const [agentConfig, setAgentConfig] = useState<AgentActionConfig | null>(null);

  function triggerAction(p: OpportunityPatient) {
    if (p.recommendedAction === 'schedule_surveillance_echo' || p.recommendedAction === 'annual_monitoring') {
      setAgentConfig(getSurveillanceConfig(p.name, 'Tue Mar 24 @ 10:00 AM'));
    } else if (p.recommendedAction === 'refer_for_discussion') {
      setAgentConfig(getConsultConfig(p.name));
    } else if (p.recommendedAction === 'initiate_gdmt' || p.recommendedAction === 'optimize_gdmt') {
      setAgentConfig(getGdmtConfig(p.name));
    } else {
      setAgentConfig(getSurveillanceConfig(p.name, 'Tue Mar 24 @ 10:00 AM'));
    }
  }

  const filteredPatients = pathwayFilter
    ? sorted.filter(p => p.pathway === pathwayFilter)
    : sorted;

  const surv = selected ? surveillanceStatus(selected.nextSurveillanceDue) : null;

  return (
    <>
    {agentConfig && <AgentActionModal config={agentConfig} onClose={() => setAgentConfig(null)} />}
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Patient list ── */}
      <div style={{
        width: 300,
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        maxHeight: '100vh',
        overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 16px 14px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
            Opportunity Pipeline
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>
            Mild &amp; moderate disease — identified, not yet active
          </div>
          {/* Summary chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#E04545', background: 'var(--danger-dim)', padding: '2px 8px', borderRadius: 100 }}>
              {overdueCount} overdue
            </span>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#C9A227', background: 'var(--gold-dim)', padding: '2px 8px', borderRadius: 100 }}>
              {dueSoonCount} due soon
            </span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '2px 8px', borderRadius: 100 }}>
              {opportunityPatients.length} identified
            </span>
          </div>
        </div>

        {/* Patient list */}
        <div style={{ padding: '8px', flex: 1, overflowY: 'auto' }}>
          {filteredPatients.map(p => {
            const sv = surveillanceStatus(p.nextSurveillanceDue);
            const isSelected = selected?.id === p.id;
            const color = PATHWAY_COLOR[p.pathway];
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                style={{
                  width: '100%', padding: '11px 12px', marginBottom: 3,
                  background: isSelected ? 'var(--accent-dim)' : 'transparent',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'transparent'}`,
                  borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: sv.color }}>{sv.label}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, paddingLeft: 13 }}>
                  Age {p.age} · {p.sex === 'F' ? 'F' : 'M'} · {p.echoSeverity.replace('-', '–')}
                </div>
                <div style={{ paddingLeft: 13 }}>
                  <Badge label={opportunityActionLabels[p.recommendedAction]} variant={actionVariant(p.recommendedAction)} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Detail panel ── */}
      <div style={{ flex: 1, padding: 28 }}>
        {!selected ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Select a patient to review</div>
        ) : (
          <div style={{ maxWidth: 860 }}>

            {/* O'Hair callout — AS only */}
            {selected.pathway === 'aortic' && (
              <div style={{ padding: '12px 16px', background: 'var(--accent-dim)', border: '1px solid rgba(64,128,255,0.25)', borderRadius: 9, marginBottom: 20, fontSize: 12, color: 'var(--accent)', lineHeight: 1.6 }}>
                <BookOpen size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                <strong>The platform algorithm already works for this population.</strong> O'Hair et al. achieved 92.9% precision and 99.1% sensitivity identifying moderate AS patients lacking follow-up (n=60,145). 70.3% of moderate AS patients in the published cohort had no 6-month surveillance echo — the same gap exists here.
                <span style={{ opacity: 0.6, marginLeft: 6 }}>O'Hair et al., Ann Thorac Surg 2022</span>
              </div>
            )}

            {/* Patient header */}
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ width: 72, height: 72, flexShrink: 0, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ValveIcon pathway={selected.pathway as 'tricuspid' | 'mitral' | 'aortic'} size={50} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: PATHWAY_COLOR[selected.pathway], fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {selected.id} · Opportunity Pipeline
                  </span>
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 3px' }}>{selected.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>
                  Age {selected.age} · {selected.sex === 'F' ? 'Female' : 'Male'} · MRN {selected.mrn} · {selected.condition}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {selected.physician} · Last echo {selected.lastEchoDate} · {selected.daysSinceLastEcho} days ago
                </div>
              </div>
              <Badge label={selected.echoSeverity.replace('-', '–')} variant={pathwayVariant[selected.pathway]} size="md" />
            </div>

            {/* Surveillance status + progression risk strip */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
              <div style={{ padding: '12px 14px', background: 'var(--surface)', border: `1px solid ${surv!.color === '#E04545' ? 'rgba(224,69,69,0.3)' : 'var(--border)'}`, borderRadius: 9 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Surveillance Status</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={13} color={surv!.color} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: surv!.color }}>{surv!.label}</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
                  Every {selected.surveillanceIntervalDays}d per guideline
                </div>
              </div>
              <div style={{ padding: '12px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Annual Progression Risk</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: selected.progressionRiskPct >= 10 ? '#E04545' : selected.progressionRiskPct >= 4 ? '#8099B8' : 'var(--text-secondary)' }}>
                  {selected.progressionRiskPct}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                  {selected.pathway === 'tricuspid' ? 'Khalique et al., JACC 2023' : selected.pathway === 'aortic' ? 'Salem et al., AJC 2024' : 'Clinical estimate'}
                </div>
              </div>
              <div style={{ padding: '12px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(64,128,255,0.2)', borderRadius: 9 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Recommended Action</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', lineHeight: 1.4 }}>
                  {opportunityActionLabels[selected.recommendedAction]}
                </div>
              </div>
            </div>

            {/* TR progression ladder for tricuspid patients */}
            {selected.pathway === 'tricuspid' && (
              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
                  Progression Risk by Severity — Khalique et al., JACC 2023
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['mild','mild-moderate','moderate','moderate-severe','severe'] as const).map((lvl, i) => {
                    const pcts = [0.3, 1.9, 4.2, 10, null];
                    const isCurrent = lvl === selected.echoSeverity;
                    const isPast = i < (['mild','mild-moderate','moderate','moderate-severe','severe'] as const).indexOf(selected.echoSeverity as typeof lvl);
                    const isNext = i === (['mild','mild-moderate','moderate','moderate-severe','severe'] as const).indexOf(selected.echoSeverity as typeof lvl) + 1;
                    return (
                      <div key={lvl} style={{
                        flex: 1, padding: '8px', textAlign: 'center', borderRadius: 7,
                        background: isCurrent ? 'var(--accent-dim)' : isNext ? 'var(--danger-dim)' : 'var(--surface-2)',
                        border: `1px solid ${isCurrent ? 'var(--accent)' : isNext ? 'rgba(224,69,69,0.3)' : 'var(--border)'}`,
                        opacity: isPast ? 0.35 : 1,
                      }}>
                        <div style={{ fontSize: 9, color: isCurrent ? 'var(--accent)' : isNext ? '#E04545' : 'var(--text-muted)', fontWeight: 600, marginBottom: 4, textTransform: 'capitalize' }}>
                          {lvl.replace('-', '–')}{isNext ? ' ←next' : ''}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: i >= 3 ? '#E04545' : i >= 2 ? '#8099B8' : 'var(--text-secondary)' }}>
                          {pcts[i] !== null ? `${pcts[i]}%` : '—'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Clinical note */}
            <Card style={{ marginBottom: 16, borderColor: 'rgba(64,128,255,0.2)' }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <Activity size={13} color="var(--accent)" style={{ marginTop: 1, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Clinical Rationale</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {selected.clinicalNote}
              </div>
            </Card>

            {/* Comorbidities */}
            {selected.comorbidities.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
                {selected.comorbidities.map(c => <Badge key={c} label={c} variant="default" />)}
              </div>
            )}

            {/* Action description + button */}
            <div style={{ padding: '16px 18px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
                {opportunityActionLabels[selected.recommendedAction]}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 14 }}>
                {opportunityActionDescriptions[selected.recommendedAction]}
              </div>
                      <button
                onClick={() => triggerAction(selected)}
                style={{ padding: '9px 18px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}
              >
                <Zap size={13} />
                {selected.recommendedAction === 'initiate_gdmt' || selected.recommendedAction === 'optimize_gdmt'
                  ? 'Initiate Care Coordination'
                  : selected.recommendedAction === 'refer_for_discussion'
                    ? 'Request Structural Heart Consult'
                    : 'Schedule Surveillance'}
              </button>
            </div>

          </div>
        )}
      </div>

      {/* ── Right panel: addressable population ── */}
      <div style={{ width: 260, borderLeft: '1px solid var(--border)', padding: '20px 18px', flexShrink: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
          Addressable Population
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16 }}>
          These {opportunityPatients.length} patients are the identified portion. Based on published disease prevalence, EMG's attributed panel likely contains significantly more.
        </div>

        {Object.entries(addressablePopulation).map(([pw, data]) => {
          const color = PATHWAY_COLOR[pw];
          const identified = data.activeSevere + data.opportunityPool;
          const pct = Math.round((identified / data.estimatedInPanel) * 100);
          const isActive = pathwayFilter === pw;
          return (
            <div key={pw} className="card-link" onClick={() => setPathwayFilter(isActive ? null : pw)} style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 9, background: isActive ? 'var(--surface-2)' : 'transparent', border: `1px solid ${isActive ? color : 'transparent'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: isActive ? color : 'var(--text-primary)', textTransform: 'capitalize' }}>
                    {pw === 'tricuspid' ? 'TR' : pw === 'mitral' ? 'MR' : 'AS'}
                  </span>
                  {isActive && <span style={{ fontSize: 10, color, fontWeight: 600 }}>filtered</span>}
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pct}% identified</span>
              </div>

              {/* Stack: severe active / opportunity / unidentified */}
              <div style={{ height: 8, background: 'var(--surface-3)', borderRadius: 4, overflow: 'hidden', position: 'relative', marginBottom: 5 }}>
                <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${(data.activeSevere / data.estimatedInPanel) * 100}%`, background: color, borderRadius: '4px 0 0 4px' }} />
                <div style={{ position: 'absolute', left: `${(data.activeSevere / data.estimatedInPanel) * 100}%`, top: 0, height: '100%', width: `${(data.opportunityPool / data.estimatedInPanel) * 100}%`, background: color, opacity: 0.4 }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 10, color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color }}>Active (severe): {data.activeSevere}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color, opacity: 0.6 }}>Opportunity (mild/mod): {data.opportunityPool}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Est. in panel: ~{data.estimatedInPanel}</span>
                </div>
              </div>
            </div>
          );
        })}

        <div style={{ marginTop: 16, padding: '12px', background: 'var(--surface-2)', borderRadius: 9, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text-primary)' }}>~{totalEstimated.toLocaleString()} patients</strong> estimated in EMG's panel with moderate or worse structural heart disease. Current platform reach: <strong style={{ color: 'var(--accent)' }}>{opportunityPatients.length + 14}</strong> ({Math.round(((opportunityPatients.length + 14) / totalEstimated) * 100)}%).
        </div>
      </div>

    </div>
    </>
  );
}
