'use client';

import { useState } from 'react';
import { patients } from '../data/patients';
import { FileText, CheckCircle, Clock, Loader, ChevronRight } from 'lucide-react';
import Badge from './Badge';
import Card from './Card';

type Step = 'idle' | 'generating' | 'auth' | 'scheduling' | 'complete';

const stepLabels: Record<Step, string> = {
  idle: 'Ready',
  generating: 'Generating referral documentation...',
  auth: 'Initiating prior authorization...',
  scheduling: 'Coordinating with Structural Heart clinic...',
  complete: 'Referral orchestrated successfully',
};

function useOrchestration() {
  const [step, setStep] = useState<Step>('idle');
  const [completedSteps, setCompletedSteps] = useState<Step[]>([]);

  const run = async () => {
    const sequence: Step[] = ['generating', 'auth', 'scheduling', 'complete'];
    for (const s of sequence) {
      setStep(s);
      await new Promise((r) => setTimeout(r, 1200));
      if (s !== 'complete') setCompletedSteps((prev) => [...prev, s]);
    }
  };

  const reset = () => { setStep('idle'); setCompletedSteps([]); };

  return { step, completedSteps, run, reset };
}

const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};

export default function ReferralOrchestration() {
  const [selected, setSelected] = useState<typeof patients[0] | null>(null);
  const { step, completedSteps, run, reset } = useOrchestration();

  const referrablePatients = patients.filter((p) =>
    ['pending', 'review_outstanding'].includes(p.status)
  );

  const referralContent = selected
    ? {
        patient: selected.name,
        dob: `${new Date().getFullYear() - selected.age}-06-12`,
        mrn: selected.mrn,
        diagnosis: selected.condition,
        severity: 'Severe',
        reason: `Patient identified via Tempus Next Cardiology platform with ${selected.condition}. ${
          selected.pathway === 'tricuspid'
            ? 'Given NYHA Class III symptoms and newly FDA-approved transcatheter options (EVOQUE/TriClip, 2024), structural heart evaluation is warranted.'
            : selected.pathway === 'mitral'
            ? `LVEF ${selected.lvef ?? '?'}%, LVESD ${selected.lvesd ?? '?'}mm. ${selected.condition.includes('Secondary') ? 'Meets COAPT criteria for TEER evaluation.' : 'Surgical MV repair evaluation recommended.'}`
            : `LVEF ${selected.lvef ?? '?'}%, NYHA Class ${selected.nyhaClass}. TAVR vs. SAVR heart team discussion recommended.`
        }`,
        urgency: 'Routine',
        requestedService: 'Structural Heart Clinic Evaluation',
        insurancePlan: 'Medicare Advantage — Aetna (Group #80412)',
        cptCodes: selected.pathway === 'aortic' ? '93458, 33361' : selected.pathway === 'mitral' ? '33418, 93303' : '0569T, 93303',
        attending: selected.physician,
        clinicAvailability: ['Tue Mar 24 @ 9:00 AM', 'Thu Mar 26 @ 2:30 PM', 'Fri Mar 27 @ 11:00 AM'],
      }
    : null;

  const steps: { key: Step; label: string; description: string }[] = [
    { key: 'generating', label: 'Generate Referral Document', description: 'Pre-populates clinical summary, diagnosis, urgency, and CPT codes' },
    { key: 'auth', label: 'Initiate Prior Authorization', description: 'Submits insurance eligibility check and PA request automatically' },
    { key: 'scheduling', label: 'Coordinate Scheduling', description: 'Queries structural heart clinic availability and reserves slot' },
  ];

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <FileText size={20} color="var(--accent)" />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Referral Orchestration Agent</h1>
          <Badge label="Active" variant="success" />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          For every &ldquo;yes&rdquo; decision, the agent handles all downstream logistics — referral documentation, prior authorization, and scheduling — with a single physician confirmation.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        {/* Patient List */}
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Select Patient to Refer
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {referrablePatients.map((p) => (
              <Card
                key={p.id}
                highlighted={selected?.id === p.id}
                onClick={() => { setSelected(p); reset(); }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Age {p.age} · Day {p.daysSinceNotification}</div>
                  </div>
                  <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Orchestration Panel */}
        <div>
          {!selected ? (
            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14, border: '1px dashed var(--border)', borderRadius: 12 }}>
              Select a patient to begin referral orchestration
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Referral Preview */}
              {referralContent && (
                <Card>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                    Referral Document
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                      { label: 'Patient', value: referralContent.patient },
                      { label: 'MRN', value: referralContent.mrn },
                      { label: 'Diagnosis', value: referralContent.diagnosis },
                      { label: 'Severity', value: referralContent.severity },
                      { label: 'Requested Service', value: referralContent.requestedService },
                      { label: 'Urgency', value: referralContent.urgency },
                      { label: 'Insurance', value: referralContent.insurancePlan },
                      { label: 'CPT Codes', value: referralContent.cptCodes },
                      { label: 'Attending', value: referralContent.attending },
                    ].map(({ label, value }) => (
                      <div key={label} style={{ padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 6 }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 2 }}>{label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-primary)' }}>{value}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>CLINICAL REASON</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{referralContent.reason}</div>
                  </div>
                </Card>
              )}

              {/* Orchestration Steps */}
              <Card>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                  Steps
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {steps.map(({ key, label, description }) => {
                    const isDone = completedSteps.includes(key);
                    const isRunning = step === key;
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '12px 14px',
                          background: isDone ? 'var(--success-dim)' : isRunning ? 'var(--accent-dim)' : 'var(--surface-2)',
                          border: `1px solid ${isDone ? 'rgba(34,197,94,0.3)' : isRunning ? 'var(--accent)' : 'var(--border)'}`,
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        {isDone ? (
                          <CheckCircle size={16} color="var(--success)" />
                        ) : isRunning ? (
                          <Loader size={16} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                        ) : (
                          <Clock size={16} color="var(--text-muted)" />
                        )}
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: isDone ? 'var(--success)' : isRunning ? 'var(--accent)' : 'var(--text-secondary)' }}>
                            {label}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Clinic Availability — shown after scheduling */}
                {(completedSteps.includes('scheduling') || step === 'complete') && referralContent && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>AVAILABLE APPOINTMENT SLOTS</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {referralContent.clinicAvailability.map((slot, i) => (
                        <div key={slot} style={{
                          padding: '8px 14px',
                          background: i === 0 ? 'var(--success-dim)' : 'var(--surface-2)',
                          border: `1px solid ${i === 0 ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
                          borderRadius: 8,
                          fontSize: 12,
                          color: i === 0 ? 'var(--success)' : 'var(--text-secondary)',
                          fontWeight: i === 0 ? 700 : 400,
                        }}>
                          {i === 0 && '✓ '}{slot}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ marginTop: 16 }}>
                  {step === 'idle' && (
                    <button
                      onClick={run}
                      style={{ padding: '10px 20px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <ChevronRight size={14} /> Confirm Referral
                    </button>
                  )}
                  {step === 'complete' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'var(--success-dim)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8 }}>
                      <CheckCircle size={16} color="var(--success)" />
                      <div style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>
                        Referral complete. Document generated · PA submitted · Appointment reserved.
                        <span style={{ fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 8 }}>
                          Physician effort: 1 confirmation click.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
