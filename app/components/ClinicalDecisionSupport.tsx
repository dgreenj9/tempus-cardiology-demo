'use client';

import { useState } from 'react';
import { patients, Patient, trProgressionRisk, researchRiskFactors } from '../data/patients';
import { Brain, ChevronRight, AlertCircle, CheckCircle, Info, AlertTriangle, BookOpen } from 'lucide-react';
import Badge from './Badge';
import Card from './Card';

const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid',
  mitral: 'mitral',
  aortic: 'aortic',
};

function getCOAPTEligibility(patient: Patient): { eligible: boolean; reasons: string[] } {
  if (patient.pathway !== 'mitral') return { eligible: false, reasons: [] };
  const reasons: string[] = [];
  const lvefOk = patient.lvef !== undefined && patient.lvef >= 20 && patient.lvef <= 50;
  const lvesdOk = patient.lvesd !== undefined && patient.lvesd <= 70;
  const nyhaOk = patient.nyhaClass !== undefined && patient.nyhaClass >= 2;
  const gdmtOk = patient.gdmt === true;
  if (!lvefOk) reasons.push(`LVEF ${patient.lvef ?? '?'}% (needs 20–50%)`);
  if (!lvesdOk) reasons.push(`LVESD ${patient.lvesd ?? '?'}mm (needs ≤70mm)`);
  if (!nyhaOk) reasons.push(`NYHA Class ${patient.nyhaClass ?? '?'} (needs ≥II)`);
  if (!gdmtOk) reasons.push('Not on maximally tolerated GDMT');
  return { eligible: lvefOk && lvesdOk && nyhaOk && gdmtOk, reasons };
}

function getDeviceOptions(patient: Patient): { device: string; trial: string; approved: string; notes: string }[] {
  if (patient.pathway === 'tricuspid') {
    return [
      { device: 'EVOQUE (Edwards)', trial: 'TRISCEND II', approved: 'Feb 2024', notes: 'Transcatheter valve replacement. Eliminated TR in 94% of patients. Preferred for complex anatomy or when leaflet coaptation gap is large.' },
      { device: 'TriClip (Abbott)', trial: 'TRILUMINATE Pivotal', approved: 'Apr 2024', notes: 'Edge-to-edge repair. 572-patient RCT showed significant QoL gains and reduced HF hospitalizations at 1 year. Suitable for patients meeting leaflet coaptation criteria.' },
    ];
  }
  if (patient.pathway === 'mitral') {
    const isPrimary = patient.condition.includes('Primary');
    if (isPrimary) return [{ device: 'Surgical MV Repair / Replacement', trial: 'ACC/AHA Class I', approved: 'Established', notes: 'Gold standard for primary MR. Repair preferred over replacement when feasible. Low surgical risk patients benefit most.' }];
    return [{ device: 'MitraClip / TEER (Abbott)', trial: 'COAPT', approved: '2019 (expanded)', notes: 'For secondary MR meeting COAPT criteria: LVEF 20–50%, LVESD ≤70mm, on maximally tolerated GDMT. 5-year follow-up confirms sustained mortality and HF hospitalization benefit.' }];
  }
  if (patient.pathway === 'aortic') {
    const age = patient.age;
    return [
      { device: 'TAVR', trial: 'Evolut Low Risk / PARTNER 3', approved: 'All risk levels (2019)', notes: `Preferred for age ≥75 or high surgical risk. ${age >= 75 ? `At age ${age}, TAVR is typically first-line.` : 'Consider valve durability discussion — 10-15 year horizon.'}` },
      { device: 'SAVR', trial: 'ACC/AHA Class I', approved: 'Established', notes: `${age < 70 ? `Consider for younger patients (age ${age}) given superior long-term durability of surgical prosthesis.` : 'Reasonable alternative if anatomical or access concerns preclude TAVR.'}` },
    ];
  }
  return [];
}

function RiskChip({ label, value, status }: { label: string; value: string; status: 'ok' | 'warn' | 'info' }) {
  const colors = { ok: 'var(--success)', warn: 'var(--gold)', info: 'var(--accent)' };
  return (
    <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', minWidth: 100 }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: colors[status] }}>{value}</div>
    </div>
  );
}

function TRProgressionLadder({ severity }: { severity: string }) {
  const levels = ['mild', 'mild-moderate', 'moderate', 'moderate-severe', 'severe'];
  const pcts = [0.3, 1.9, 4.2, 10, 100];
  const currentIdx = levels.indexOf(severity);

  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
        TR Progression Risk — By Severity
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {levels.map((lvl, i) => {
          const isCurrentOrWorse = i >= currentIdx;
          const isCurrent = i === currentIdx;
          const risk = trProgressionRisk[lvl];
          const barWidth = lvl === 'severe' ? 100 : Math.min((risk.pct / 10) * 100, 100);
          return (
            <div
              key={lvl}
              style={{
                padding: '7px 10px',
                background: isCurrent ? 'var(--tricuspid-dim)' : 'var(--surface-2)',
                border: `1px solid ${isCurrent ? 'var(--tricuspid)' : 'var(--border)'}`,
                borderRadius: 7,
                opacity: isCurrentOrWorse ? 1 : 0.4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: isCurrent ? 700 : 400, color: isCurrent ? 'var(--tricuspid)' : 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {isCurrent ? '▶ ' : ''}{lvl.replace('-', '–')} TR
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: i >= 3 ? 'var(--danger)' : i >= 2 ? 'var(--gold)' : 'var(--text-muted)' }}>
                  {lvl === 'severe' ? '—' : `${pcts[i]}%`}
                </span>
              </div>
              {lvl !== 'severe' && (
                <div style={{ height: 3, background: 'var(--surface-3)', borderRadius: 2 }}>
                  <div style={{ width: `${barWidth}%`, height: '100%', background: i >= 3 ? 'var(--danger)' : i >= 2 ? 'var(--gold)' : 'var(--accent)', borderRadius: 2 }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
        Source: Khalique et al., TCT-268, JACC 2023 (n=33,108 patients, Tempus/Mpirik platform)
      </div>
    </div>
  );
}

function ResearchRiskPanel({ patient }: { patient: Patient }) {
  const factors = researchRiskFactors[patient.pathway] ?? [];
  const active = factors.filter(f => f.check(patient));
  if (active.length === 0) return null;

  return (
    <Card style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <BookOpen size={14} color="var(--danger)" />
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Risk Factors
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {active.map((f) => (
          <div key={f.factor} style={{ padding: '10px 12px', background: 'var(--danger-dim)', borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: f.note ? 4 : 0 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--danger)' }}>{f.factor}</span>
              {f.hazardRatio && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <Badge label={`HR ${f.hazardRatio}`} variant="danger" />
                  <Badge label={`p${f.p}`} variant="muted" />
                </div>
              )}
            </div>
            {f.ci && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>95% CI: {f.ci}</div>}
            {f.note && <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontStyle: 'italic' }}>{f.note}</div>}
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>📄 {f.source}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function ClinicalDecisionSupport() {
  const [selected, setSelected] = useState<Patient | null>(null);
  const [generated, setGenerated] = useState(false);

  const availablePatients = patients.filter((p) => p.status === 'pending' || p.status === 'review_outstanding');

  const handleGenerate = () => setTimeout(() => setGenerated(true), 600);

  const deviceOptions = selected ? getDeviceOptions(selected) : [];
  const coaptEligibility = selected ? getCOAPTEligibility(selected) : null;

  // TR-specific flags
  const isFemaleWithTR = selected?.pathway === 'tricuspid' && selected?.sex === 'F';
  const hasHighRVSP = selected?.rvsp !== undefined && selected.rvsp > 40;

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Brain size={20} color="var(--accent)" />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Clinical Decision Support Agent</h1>
          <Badge label="Active" variant="success" />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          Enriches each notification with device eligibility, research-validated risk factors, and guideline-concordant recommendations grounded in published Tempus Next clinical evidence.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        {/* Patient List */}
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            Patients Awaiting Review ({availablePatients.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {availablePatients.map((p) => {
              const activeRisks = (researchRiskFactors[p.pathway] ?? []).filter(f => f.check(p));
              return (
                <Card
                  key={p.id}
                  highlighted={selected?.id === p.id}
                  onClick={() => { setSelected(p); setGenerated(false); }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', marginBottom: 2 }}>
                        {p.name}
                        {p.sex === 'F' && p.pathway === 'tricuspid' && (
                          <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--gold)', fontWeight: 700, background: 'var(--gold-dim)', padding: '1px 5px', borderRadius: 4 }}>♀ HIGH RISK</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Age {p.age} · MRN {p.mrn}</div>
                    </div>
                    <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                    Day {p.daysSinceNotification} · {p.physician}
                  </div>
                  {activeRisks.length > 0 && (
                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--danger)' }}>
                      <AlertCircle size={11} /> {activeRisks.length} validated risk factor{activeRisks.length > 1 ? 's' : ''} present
                    </div>
                  )}
                  {p.daysSinceNotification >= 75 && (
                    <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--danger)' }}>
                      <AlertCircle size={11} /> Approaching 90-day loss threshold
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>

        {/* Enriched Notification Panel */}
        <div>
          {!selected ? (
            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14, border: '1px dashed var(--border)', borderRadius: 12 }}>
              Select a patient to generate an enriched notification
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Patient Header */}
              <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
                      Incoming Notification · {selected.id}
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{selected.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                      Age {selected.age} · {selected.sex === 'F' ? 'Female' : 'Male'} · MRN {selected.mrn} · {selected.condition}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      Attending: {selected.physician} · Last echo: {selected.lastEchoDate}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                    <Badge label={selected.echoSeverity.toUpperCase().replace('-', '–')} variant="danger" size="md" />
                    {selected.sex === 'F' && <Badge label="♀ Female" variant="warning" />}
                  </div>
                </div>

                {/* Female + TR disparity warning */}
                {isFemaleWithTR && (
                  <div style={{ marginTop: 12, padding: '10px 12px', background: 'var(--gold-dim)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: 8, display: 'flex', gap: 8 }}>
                    <AlertTriangle size={15} color="var(--gold)" style={{ marginTop: 1, flexShrink: 0 }} />
                    <div style={{ fontSize: 12, color: 'var(--gold)', lineHeight: 1.5 }}>
                      <strong>Sex Disparity Alert:</strong> Female patients with TR have a <strong>1.6× higher progression risk</strong> but are <strong>20% less likely to receive follow-up echo</strong>. Platform-driven notification is the primary corrective mechanism.{' '}
                      <span style={{ color: 'var(--text-muted)' }}>Khalique et al., TCT-268, JACC 2023</span>
                    </div>
                  </div>
                )}

                {/* Clinical Vitals */}
                <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                  {selected.lvef !== undefined && (
                    <RiskChip label="LVEF" value={`${selected.lvef}%`} status={selected.lvef < 40 ? 'warn' : 'ok'} />
                  )}
                  {selected.lvesd !== undefined && (
                    <RiskChip label="LVESD" value={`${selected.lvesd}mm`} status={selected.lvesd > 60 ? 'warn' : 'ok'} />
                  )}
                  {selected.rvsp !== undefined && (
                    <RiskChip label="RVSP" value={`${selected.rvsp} mmHg`} status={selected.rvsp > 40 ? 'warn' : 'ok'} />
                  )}
                  {selected.nyhaClass !== undefined && (
                    <RiskChip label="NYHA Class" value={`Class ${['I','II','III','IV'][selected.nyhaClass - 1]}`} status={selected.nyhaClass >= 3 ? 'warn' : 'ok'} />
                  )}
                  {selected.frailtyScore !== undefined && (
                    <RiskChip label="Frailty Score" value={`${selected.frailtyScore}/5`} status={selected.frailtyScore >= 4 ? 'warn' : selected.frailtyScore >= 3 ? 'info' : 'ok'} />
                  )}
                  {selected.gdmt !== undefined && (
                    <RiskChip label="GDMT" value={selected.gdmt ? 'On GDMT' : 'Not on GDMT'} status={selected.gdmt ? 'ok' : 'warn'} />
                  )}
                </div>

                {/* Comorbidities */}
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>COMORBIDITIES</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {selected.comorbidities.map((c) => (
                      <Badge key={c} label={c} variant="default" />
                    ))}
                  </div>
                </div>

                {!generated && (
                  <button
                    onClick={handleGenerate}
                    style={{ marginTop: 16, padding: '10px 20px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <Brain size={14} /> Generate Summary
                  </button>
                )}
              </Card>

              {generated && (
                <>
                  {/* TR Progression Ladder */}
                  {selected.pathway === 'tricuspid' && (
                    <Card>
                      <TRProgressionLadder severity={selected.echoSeverity} />
                      {hasHighRVSP && (
                        <div style={{ marginTop: 12, padding: '8px 12px', background: 'var(--gold-dim)', borderRadius: 8, fontSize: 12, color: 'var(--gold)' }}>
                          <strong>Elevated RVSP ({selected.rvsp} mmHg)</strong> — independent predictor of TR progression per Khalique et al. Hemodynamic burden supports expedited evaluation.
                        </div>
                      )}
                    </Card>
                  )}

                  {/* Research Risk Factors */}
                  <ResearchRiskPanel patient={selected} />

                  {/* Device Eligibility */}
                  <Card>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
                      Device Eligibility Assessment
                    </div>
                    {selected.pathway === 'mitral' && selected.condition.includes('Secondary') && coaptEligibility && (
                      <div style={{ padding: 12, background: coaptEligibility.eligible ? 'var(--success-dim)' : 'var(--gold-dim)', borderRadius: 8, marginBottom: 14, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        {coaptEligibility.eligible
                          ? <CheckCircle size={15} color="var(--success)" style={{ marginTop: 1, flexShrink: 0 }} />
                          : <AlertCircle size={15} color="var(--gold)" style={{ marginTop: 1, flexShrink: 0 }} />
                        }
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: coaptEligibility.eligible ? 'var(--success)' : 'var(--gold)' }}>
                            {coaptEligibility.eligible ? 'COAPT Criteria Met — TEER Eligible' : 'COAPT Criteria: Review Required'}
                          </div>
                          {coaptEligibility.reasons.length > 0 && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{coaptEligibility.reasons.join(' · ')}</div>
                          )}
                        </div>
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {deviceOptions.map((opt) => (
                        <div key={opt.device} style={{ padding: 12, background: 'var(--surface-2)', borderRadius: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{opt.device}</span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <Badge label={opt.trial} variant="accent" />
                              <Badge label={`FDA ${opt.approved}`} variant="success" />
                            </div>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{opt.notes}</div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Recommendation */}
                  <Card style={{ borderColor: 'var(--accent)', background: 'var(--accent-dim)' }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Info size={16} color="var(--accent)" style={{ marginTop: 1, flexShrink: 0 }} />
                      <div style={{ width: '100%' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>
                          Recommendation
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                          {selected.pathway === 'tricuspid' && (
                            <>
                              {selected.name} ({selected.sex === 'F' ? 'female' : 'male'}, age {selected.age}) presents with {selected.echoSeverity.replace('-', '–')} TR.
                              {' '}Per Khalique et al. (n=33,108), patients at this severity tier carry a {trProgressionRisk[selected.echoSeverity]?.pct}% risk of progression to severe TR.
                              {isFemaleWithTR && ' As a female patient, she carries 1.6× the progression risk of male patients at equivalent severity — and is statistically less likely to receive follow-up echo without platform intervention.'}
                              {hasHighRVSP && ` Elevated RVSP (${selected.rvsp} mmHg) is an additional independent progression predictor.`}
                              {' '}Both FDA-approved transcatheter options (EVOQUE, TriClip) are available. Referral to the structural heart team for device eligibility evaluation is recommended.
                            </>
                          )}
                          {selected.pathway === 'mitral' && (
                            <>
                              {selected.name} has {selected.condition.includes('Secondary') ? 'secondary' : 'primary'} severe MR.
                              {selected.condition.includes('Secondary') && coaptEligibility?.eligible && ' Patient meets COAPT trial eligibility criteria for MitraClip TEER — 5-year outcomes data confirm sustained mortality and HF hospitalization benefit.'}
                              {selected.condition.includes('Primary') && ' Surgical MV repair or replacement is ACC/AHA Class I recommended for primary MR.'}
                              {' '}Structural heart referral recommended.
                            </>
                          )}
                          {selected.pathway === 'aortic' && (
                            <>
                              {selected.name} (age {selected.age}, LVEF {selected.lvef ?? '?'}%) has severe aortic stenosis.
                              {selected.age >= 75 ? ' TAVR is typically first-line for patients over 75 (Evolut Low Risk / PARTNER 3).' : ' Heart team discussion of TAVR vs. SAVR valve durability tradeoffs is warranted.'}
                              {' '}Salem et al. (AJC 2024) demonstrated that moderate AS patients have equivalent adverse outcome risk to severe AS — early identification and timely intervention are critical.
                              {' '}NYHA Class {selected.nyhaClass} symptoms confirm symptomatic stage.
                            </>
                          )}
                        </div>
                        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                          <button style={{ padding: '8px 16px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <ChevronRight size={13} /> Refer to Structural Heart
                          </button>
                          <button style={{ padding: '8px 16px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                            Not Referring
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
