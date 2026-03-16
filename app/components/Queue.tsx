'use client';

import { useState } from 'react';
import {
  patients, Patient, DeclineReason,
  declineReasonLabels, declineReasonActions,
  trProgressionRisk, researchRiskFactors,
} from '../data/patients';
import {
  CheckCircle, XCircle, AlertCircle, AlertTriangle,
  ChevronRight, Loader, BookOpen,
} from 'lucide-react';
import Badge from './Badge';
import Card from './Card';
import ValveIcon from './ValveIcon';
import IdentificationFlow from './IdentificationFlow';

// ── Helpers ─────────────────────────────────────────────────────────────────

const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};
const pathwayColor: Record<string, string> = {
  tricuspid: 'var(--tricuspid)', mitral: 'var(--mitral)', aortic: 'var(--aortic)',
};

function patientPriority(p: Patient): number {
  let score = 0;
  if (p.daysSinceNotification >= 75) score += 30;
  else if (p.daysSinceNotification >= 60) score += 20;
  else if (p.daysSinceNotification >= 30) score += 10;
  const active = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
  score += active.length * 8;
  if (p.nyhaClass && p.nyhaClass >= 3) score += 5;
  if (p.pathway === 'tricuspid' && p.sex === 'F') score += 8;
  return score;
}

function getCOAPTEligibility(p: Patient) {
  if (p.pathway !== 'mitral') return null;
  const eligible =
    p.lvef !== undefined && p.lvef >= 20 && p.lvef <= 50 &&
    p.lvesd !== undefined && p.lvesd <= 70 &&
    p.nyhaClass !== undefined && p.nyhaClass >= 2 &&
    p.gdmt === true;
  const reasons: string[] = [];
  if (p.lvef === undefined || p.lvef < 20 || p.lvef > 50) reasons.push(`LVEF ${p.lvef ?? '?'}% (needs 20–50%)`);
  if (p.lvesd === undefined || p.lvesd > 70) reasons.push(`LVESD ${p.lvesd ?? '?'}mm (needs ≤70mm)`);
  if (!p.gdmt) reasons.push('Not on maximally tolerated Guideline-Directed Medical Therapy (GDMT)');
  return { eligible, reasons };
}

function getDeviceOptions(p: Patient) {
  if (p.pathway === 'tricuspid') return [
    { device: 'EVOQUE (Edwards)', trial: 'TRISCEND II', approved: 'Feb 2024', notes: 'Transcatheter valve replacement. Eliminated Tricuspid Regurgitation (TR) in 94% of patients. Preferred for complex anatomy.' },
    { device: 'TriClip (Abbott)',  trial: 'TRILUMINATE Pivotal', approved: 'Apr 2024', notes: 'Edge-to-edge repair. Significant QoL gains and reduced HF hospitalizations at 1 year.' },
  ];
  if (p.pathway === 'mitral') {
    if (p.condition.includes('Primary')) return [
      { device: 'Surgical MV Repair / Replacement', trial: 'ACC/AHA Class I', approved: 'Established', notes: 'Repair preferred over replacement when feasible. Low surgical risk patients benefit most.' },
    ];
    return [
      { device: 'MitraClip / Transcatheter Edge-to-Edge Repair (TEER) (Abbott)', trial: 'COAPT', approved: '2019 (expanded)', notes: 'LVEF 20–50%, LVESD ≤70mm, on maximally tolerated Guideline-Directed Medical Therapy (GDMT). 5-year follow-up confirms sustained benefit.' },
    ];
  }
  if (p.pathway === 'aortic') return [
    { device: 'Transcatheter Aortic Valve Replacement (TAVR)', trial: 'Evolut Low Risk / PARTNER 3', approved: 'All risk levels (2019)', notes: p.age >= 75 ? `Typically first-line at age ${p.age}.` : 'Heart team discussion of Transcatheter Aortic Valve Replacement (TAVR) vs. Surgical Aortic Valve Replacement (SAVR) valve durability tradeoffs warranted.' },
    { device: 'Surgical Aortic Valve Replacement (SAVR)', trial: 'ACC/AHA Class I', approved: 'Established', notes: p.age < 70 ? `Consider for age ${p.age} given superior long-term durability.` : 'Reasonable alternative if anatomical concerns preclude Transcatheter Aortic Valve Replacement (TAVR).' },
  ];
  return [];
}

function RiskChip({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div style={{ background: 'var(--surface-3)', border: `1px solid ${warn ? 'rgba(204,59,59,0.3)' : 'var(--border)'}`, borderRadius: 7, padding: '7px 11px', minWidth: 90 }}>
      <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: warn ? 'var(--danger)' : 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}

// ── Referral orchestration inline ────────────────────────────────────────────

type OrchestrStep = 'idle' | 'docs' | 'auth' | 'scheduling' | 'done';

function useOrchestration() {
  const [step, setStep] = useState<OrchestrStep>('idle');
  const [done, setDone] = useState<OrchestrStep[]>([]);
  const run = async () => {
    const seq: OrchestrStep[] = ['docs', 'auth', 'scheduling', 'done'];
    for (const s of seq) {
      setStep(s);
      await new Promise(r => setTimeout(r, 900));
      if (s !== 'done') setDone(prev => [...prev, s]);
    }
  };
  const reset = () => { setStep('idle'); setDone([]); };
  return { step, done, run, reset };
}

const orchSteps: { key: OrchestrStep; label: string }[] = [
  { key: 'docs',       label: 'Generating referral document' },
  { key: 'auth',       label: 'Initiating prior authorization (PA)' },
  { key: 'scheduling', label: 'Reserving structural heart slot' },
];

const clinicSlots = ['Tue Mar 24 @ 9:00 AM', 'Thu Mar 26 @ 2:30 PM', 'Fri Mar 27 @ 11:00 AM'];

// ── Main component ───────────────────────────────────────────────────────────

interface QueueProps { initialPatientId?: string | null; }

export default function Queue({ initialPatientId }: QueueProps = {}) {
  const queuePatients = patients
    .filter(p => p.status === 'pending' || p.status === 'review_outstanding')
    .sort((a, b) => patientPriority(b) - patientPriority(a));

  const initialPatient = initialPatientId
    ? (patients.find(p => p.id === initialPatientId) ?? queuePatients[0] ?? null)
    : null;

  const [selected, setSelected] = useState<Patient | null>(initialPatient);
  const [declining, setDeclining] = useState(false);
  const [declineReason, setDeclineReason] = useState<DeclineReason | null>(null);
  const [declineConfirmed, setDeclineConfirmed] = useState(false);
  const [referralStarted, setReferralStarted] = useState(false);
  const orch = useOrchestration();

  function selectPatient(p: Patient) {
    setSelected(p);
    setDeclining(false);
    setDeclineReason(null);
    setDeclineConfirmed(false);
    setReferralStarted(false);
    orch.reset();
  }

  function handleRefer() {
    setReferralStarted(true);
    orch.run();
  }

  function handleDeclineConfirm() {
    setDeclineConfirmed(true);
  }

  const activeRisks = selected ? (researchRiskFactors[selected.pathway] ?? []).filter(f => f.check(selected)) : [];
  const coaptElig = selected ? getCOAPTEligibility(selected) : null;
  const devices = selected ? getDeviceOptions(selected) : [];
  const isFemaleWithTR = selected?.pathway === 'tricuspid' && selected?.sex === 'F';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* Patient list */}
      <div style={{
        width: 280,
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        alignSelf: 'flex-start',
        position: 'sticky',
        top: 0,
        maxHeight: '100vh',
        overflowY: 'auto',
      }}>
        <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Patient Queue</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{queuePatients.length} awaiting review</div>
        </div>
        <div style={{ overflowY: 'auto', flex: 1, padding: '8px' }}>
          {queuePatients.map(p => {
            const risks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
            const isSelected = selected?.id === p.id;
            const isHighPriority = patientPriority(p) >= 30;
            const isMedPriority = patientPriority(p) >= 20;
            return (
              <button
                key={p.id}
                onClick={() => selectPatient(p)}
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  background: isSelected ? 'var(--accent-dim)' : 'transparent',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'transparent'}`,
                  borderRadius: 8,
                  cursor: 'pointer',
                  textAlign: 'left',
                  marginBottom: 3,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                    {p.name}
                  </div>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: pathwayColor[p.pathway], marginTop: 3, flexShrink: 0 }} />
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  Age {p.age} · {p.sex === 'F' ? 'F' : 'M'} · Day {p.daysSinceNotification}
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {isHighPriority && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--danger)' }}>● High priority</span>}
                  {!isHighPriority && isMedPriority && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--silver)' }}>● Review needed</span>}
                  {isFemaleWithTR && p.id === p.id && p.pathway === 'tricuspid' && p.sex === 'F' && (
                    <span style={{ fontSize: 10, color: 'var(--silver)' }}>↑ Progression risk</span>
                  )}
                  {risks.length > 0 && !isHighPriority && !isMedPriority && (
                    <span style={{ fontSize: 10, color: 'var(--silver)' }}>{risks.length} risk factor{risks.length > 1 ? 's' : ''}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification panel */}
      <div style={{ flex: 1, padding: 28 }}>
        {!selected ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Select a patient to review
          </div>
        ) : (
          <div style={{ maxWidth: 900 }}>

            {/* Patient header */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  {/* Valve icon */}
                  <div style={{
                    width: 72, height: 72, flexShrink: 0,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <ValveIcon pathway={selected.pathway as 'tricuspid' | 'mitral' | 'aortic'} size={50} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: pathwayColor[selected.pathway], fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {selected.pathway === 'aortic' ? 'Aortic Stenosis' : selected.pathway.charAt(0).toUpperCase() + selected.pathway.slice(1) + ' Regurgitation'} · {selected.id}
                      </span>
                    </div>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0, marginBottom: 3 }}>
                      {selected.name}
                    </h2>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      Age {selected.age} · {selected.sex === 'F' ? 'Female' : 'Male'} · MRN {selected.mrn} · {selected.condition}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {selected.physician} · Last echo {selected.lastEchoDate} · Day {selected.daysSinceNotification} since notification
                    </div>
                  </div>
                </div>
                <Badge label={selected.echoSeverity.replace('-', '–').toUpperCase()} variant={selected.pathway === 'tricuspid' ? 'tricuspid' : selected.pathway === 'mitral' ? 'mitral' : 'aortic'} size="md" />
              </div>
            </div>

            {/* Identification flow */}
            <IdentificationFlow patient={selected} />

            {/* Female TR warning */}
            {isFemaleWithTR && (
              <div style={{ padding: '10px 14px', background: 'var(--danger-dim)', border: '1px solid rgba(204,59,59,0.25)', borderRadius: 8, marginBottom: 16, fontSize: 12, color: 'var(--danger)', lineHeight: 1.5 }}>
                <AlertTriangle size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                Female patients with Tricuspid Regurgitation (TR) carry <strong>1.6× higher progression risk</strong> and are 20% less likely to receive follow-up echo without platform intervention.{' '}
                <span style={{ opacity: 0.6 }}>Khalique et al., JACC 2023</span>
              </div>
            )}

            {/* Clinical vitals */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {selected.lvef   !== undefined && <RiskChip label="Left Ventricular Ejection Fraction (LVEF)"         value={`${selected.lvef}%`}                       warn={selected.lvef < 40} />}
              {selected.lvesd  !== undefined && <RiskChip label="Left Ventricular End-Systolic Diameter (LVESD)"        value={`${selected.lvesd}mm`}                     warn={selected.lvesd > 60} />}
              {selected.rvsp   !== undefined && <RiskChip label="Right Ventricular Systolic Pressure (RVSP)"         value={`${selected.rvsp} mmHg`}                   warn={selected.rvsp > 40} />}
              {selected.nyhaClass !== undefined && <RiskChip label="New York Heart Association (NYHA)"      value={`Class ${['I','II','III','IV'][selected.nyhaClass-1]}`} warn={selected.nyhaClass >= 3} />}
              {selected.frailtyScore !== undefined && <RiskChip label="Frailty Score" value={`${selected.frailtyScore}/5`}             warn={selected.frailtyScore >= 4} />}
              {selected.gdmt !== undefined && <RiskChip label="Guideline-Directed Medical Therapy (GDMT)"           value={selected.gdmt ? 'On therapy' : 'Not on therapy'} warn={!selected.gdmt} />}
            </div>

            {/* Comorbidities */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
              {selected.comorbidities.map(c => <Badge key={c} label={c} variant="default" />)}
            </div>

            {/* Tricuspid Regurgitation (TR) progression risk ladder */}
            {selected.pathway === 'tricuspid' && (
              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
                  Progression Risk by Severity
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['mild','mild-moderate','moderate','moderate-severe','severe'] as const).map((lvl, i) => {
                    const pcts = [0.3, 1.9, 4.2, 10, null];
                    const isCurrent = lvl === selected.echoSeverity;
                    const isPast = i < (['mild','mild-moderate','moderate','moderate-severe','severe'] as const).indexOf(selected.echoSeverity as typeof lvl);
                    return (
                      <div key={lvl} style={{ flex: 1, padding: '8px', background: isCurrent ? 'var(--accent-mid)' : 'var(--surface-2)', border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 7, opacity: isPast ? 0.35 : 1, textAlign: 'center' }}>
                        <div style={{ fontSize: 9, color: isCurrent ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 600, marginBottom: 4, textTransform: 'capitalize' }}>
                          {lvl.replace('-', '–')}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: i >= 3 ? 'var(--danger)' : i >= 2 ? 'var(--silver)' : 'var(--text-secondary)' }}>
                          {pcts[i] !== null ? `${pcts[i]}%` : '—'}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 8 }}>
                  Khalique et al., JACC 2023 · n=33,108
                </div>
              </Card>
            )}

            {/* Research risk factors */}
            {activeRisks.length > 0 && (
              <Card style={{ marginBottom: 16, borderColor: 'rgba(204,59,59,0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <BookOpen size={13} color="var(--danger)" />
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Risk Factors
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeRisks.map(f => (
                    <div key={f.factor} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 12px', background: 'var(--danger-dim)', borderRadius: 7 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--danger)' }}>{f.factor}</div>
                        {f.note && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{f.note}</div>}
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>📄 {f.source}</div>
                      </div>
                      {f.hazardRatio && (
                        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--danger)' }}>HR {f.hazardRatio}</div>
                          {f.ci && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>95% CI {f.ci}</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* COAPT eligibility */}
            {selected.pathway === 'mitral' && selected.condition.includes('Secondary') && coaptElig && (
              <div style={{ padding: '10px 14px', background: coaptElig.eligible ? 'var(--success-dim)' : 'var(--surface-2)', border: `1px solid ${coaptElig.eligible ? 'rgba(34,165,90,0.3)' : 'var(--border)'}`, borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                {coaptElig.eligible
                  ? <CheckCircle size={14} color="var(--success)" style={{ marginTop: 1, flexShrink: 0 }} />
                  : <AlertCircle size={14} color="var(--silver)" style={{ marginTop: 1, flexShrink: 0 }} />
                }
                <div style={{ fontSize: 12 }}>
                  <span style={{ fontWeight: 600, color: coaptElig.eligible ? 'var(--success)' : 'var(--text-secondary)' }}>
                    {coaptElig.eligible ? 'COAPT criteria met — Transcatheter Edge-to-Edge Repair (TEER) eligible' : 'COAPT criteria: review required'}
                  </span>
                  {coaptElig.reasons.length > 0 && (
                    <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>{coaptElig.reasons.join(' · ')}</span>
                  )}
                </div>
              </div>
            )}

            {/* Device options */}
            <Card style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
                Device Eligibility
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {devices.map(d => (
                  <div key={d.device} style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{d.device}</span>
                      <div style={{ display: 'flex', gap: 5, flexShrink: 0, marginLeft: 10 }}>
                        <Badge label={d.trial} variant="accent" />
                        <Badge label={`FDA ${d.approved}`} variant="success" />
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{d.notes}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* ── Decision zone ──────────────────────────────────────────── */}

            {/* Referral flow */}
            {referralStarted && (
              <Card style={{ marginBottom: 0, borderColor: orch.step === 'done' ? 'rgba(34,165,90,0.4)' : 'var(--border)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: orch.step === 'done' && clinicSlots.length ? 14 : 0 }}>
                  {orchSteps.map(({ key, label }) => {
                    const isDone = orch.done.includes(key);
                    const isRunning = orch.step === key;
                    return (
                      <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', background: isDone ? 'var(--success-dim)' : isRunning ? 'var(--accent-dim)' : 'var(--surface-2)', borderRadius: 7 }}>
                        {isDone
                          ? <CheckCircle size={14} color="var(--success)" />
                          : isRunning
                            ? <Loader size={14} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                            : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1px solid var(--border)' }} />
                        }
                        <span style={{ fontSize: 13, color: isDone ? 'var(--success)' : isRunning ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {orch.step === 'done' && (
                  <>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                      {clinicSlots.map((slot, i) => (
                        <div key={slot} style={{ padding: '7px 12px', background: i === 0 ? 'var(--success-dim)' : 'var(--surface-2)', border: `1px solid ${i === 0 ? 'rgba(34,165,90,0.4)' : 'var(--border)'}`, borderRadius: 7, fontSize: 12, color: i === 0 ? 'var(--success)' : 'var(--text-secondary)', fontWeight: i === 0 ? 700 : 400 }}>
                          {i === 0 ? '✓ ' : ''}{slot}
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>
                      Referral complete — document generated, PA submitted, appointment reserved.
                    </div>
                  </>
                )}
              </Card>
            )}

            {/* Decline flow */}
            {declining && !declineConfirmed && (
              <Card>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Select a reason</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 14 }}>
                  {(Object.entries(declineReasonLabels) as [DeclineReason, string][]).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setDeclineReason(key)}
                      style={{ padding: '9px 13px', background: declineReason === key ? 'var(--surface-3)' : 'var(--surface-2)', border: `1px solid ${declineReason === key ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 7, cursor: 'pointer', textAlign: 'left', fontSize: 13, color: 'var(--text-primary)' }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {declineReason && (
                  <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 7, marginBottom: 12, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 600 }}>→ </span>
                    {declineReasonActions[declineReason].description}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={handleDeclineConfirm}
                    disabled={!declineReason}
                    style={{ padding: '8px 16px', background: declineReason ? 'var(--surface-3)' : 'var(--surface-2)', color: declineReason ? 'var(--text-primary)' : 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: declineReason ? 'pointer' : 'default' }}
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setDeclining(false)}
                    style={{ padding: '8px 16px', background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: 13, cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </div>
              </Card>
            )}

            {declineConfirmed && declineReason && (
              <div style={{ padding: '12px 16px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{declineReasonActions[declineReason].label}</span> — {declineReasonActions[declineReason].description}
              </div>
            )}

            {/* Primary actions */}
            {!referralStarted && !declining && !declineConfirmed && (
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button
                  onClick={handleRefer}
                  style={{ padding: '10px 20px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}
                >
                  <ChevronRight size={14} /> Refer to Structural Heart
                </button>
                <button
                  onClick={() => setDeclining(true)}
                  style={{ padding: '10px 16px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 8, fontWeight: 500, fontSize: 13, cursor: 'pointer' }}
                >
                  Not Referring
                </button>
              </div>
            )}

          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
