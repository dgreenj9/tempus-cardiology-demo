'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, Loader2, X, Zap } from 'lucide-react';

export interface AgentStep {
  key: string;
  label: string;
  detail?: string;
}

export interface AgentActionConfig {
  title: string;
  subtitle: string;
  steps: AgentStep[];
  completionMessage: string;
  completionDetail: string;
  primaryAction?: { label: string; onClick?: () => void };
}

// Pre-built configs for each action type
export function getSurveillanceConfig(patientName: string, date: string): AgentActionConfig {
  return {
    title: 'Scheduling Surveillance Echo',
    subtitle: `${patientName} · Automated care coordination`,
    steps: [
      { key: 'eligibility', label: 'Verifying insurance coverage for echocardiogram', detail: 'CPT 93306 — transthoracic echo with Doppler' },
      { key: 'referral',    label: 'Generating cardiology surveillance order',         detail: 'Attaching prior echo for comparison' },
      { key: 'slot',        label: 'Identifying available echo slots',                 detail: 'Matching patient availability preferences' },
      { key: 'notify',      label: 'Sending scheduling request to cardiology',         detail: 'Notification queued to ordering physician' },
    ],
    completionMessage: 'Surveillance echo scheduled',
    completionDetail: `${patientName} — ${date}. Ordering physician notified. Reminder set for 48h pre-appointment.`,
    primaryAction: { label: 'View in Schedule' },
  };
}

export function getConsultConfig(patientName: string): AgentActionConfig {
  return {
    title: 'Requesting Structural Heart Consult',
    subtitle: `${patientName} · Automated referral orchestration`,
    steps: [
      { key: 'docs',        label: 'Compiling patient record summary',                 detail: 'Echo reports, labs, NYHA classification, risk factors' },
      { key: 'auth',        label: 'Initiating prior authorization (PA)',               detail: 'Checking structural heart program eligibility' },
      { key: 'scheduling',  label: 'Reserving structural heart clinic slot',           detail: 'Tue Mar 24 @ 9:00 AM · Thu Mar 26 @ 2:30 PM' },
      { key: 'notify',      label: 'Notifying referring and receiving physicians',     detail: 'Referral letter drafted and sent' },
    ],
    completionMessage: 'Structural heart consult requested',
    completionDetail: `${patientName} — appointment options sent. PA initiated. Structural heart team notified.`,
    primaryAction: { label: 'View Referral' },
  };
}

export function getGdmtConfig(patientName: string): AgentActionConfig {
  return {
    title: 'Initiating GDMT Care Coordination',
    subtitle: `${patientName} · Guideline-directed therapy optimization`,
    steps: [
      { key: 'review',     label: 'Reviewing current medication list',                 detail: 'Checking for contraindications and interactions' },
      { key: 'gaps',       label: 'Identifying missing GDMT pillars',                  detail: 'ARNI/ACEi · Beta-blocker · MRA · SGLT2i' },
      { key: 'protocol',   label: 'Generating GDMT initiation protocol',               detail: 'Dose titration schedule per ACC/AHA guidelines' },
      { key: 'notify',     label: 'Sending protocol to attending physician',           detail: 'With supporting evidence from DAPA-HF & EMPEROR-Reduced' },
    ],
    completionMessage: 'GDMT protocol sent to physician',
    completionDetail: `${patientName} — missing pillar protocol delivered. Follow-up flagged at 30 days.`,
    primaryAction: { label: 'View Protocol' },
  };
}

export function getReengageConfig(patientName: string, reason: string): AgentActionConfig {
  return {
    title: 'Re-Engagement Sequence Initiated',
    subtitle: `${patientName} · ${reason}`,
    steps: [
      { key: 'context',    label: 'Pulling updated patient context',                   detail: 'New echo data, labs, clinical notes since last contact' },
      { key: 'message',    label: 'Drafting re-engagement message',                    detail: 'Personalized to decline reason with new supporting data' },
      { key: 'route',      label: 'Routing to physician via preferred channel',        detail: 'EHR inbox notification + care coordinator alert' },
      { key: 'schedule',   label: 'Scheduling follow-up check at 14 days',             detail: 'Auto-escalate if no response' },
    ],
    completionMessage: 'Re-engagement message sent',
    completionDetail: `${patientName} — physician notified. Follow-up check scheduled in 14 days.`,
    primaryAction: { label: 'View Message' },
  };
}

interface AgentActionModalProps {
  config: AgentActionConfig;
  onClose: () => void;
}

export default function AgentActionModal({ config, onClose }: AgentActionModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      for (let i = 0; i < config.steps.length; i++) {
        if (cancelled) return;
        setCurrentStep(i);
        await new Promise(r => setTimeout(r, 950));
        if (cancelled) return;
        setCompletedSteps(prev => [...prev, config.steps[i].key]);
      }
      if (!cancelled) setDone(true);
    }
    run();
    return () => { cancelled = true; };
  }, [config]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(5,8,18,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{
        background: 'var(--surface)', border: `1px solid ${done ? 'rgba(64,128,255,0.4)' : 'var(--border)'}`,
        borderRadius: 14, padding: '28px 32px', width: 480, maxWidth: '90vw',
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        transition: 'border-color 0.3s ease',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Zap size={14} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Agent Running
              </span>
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>{config.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{config.subtitle}</div>
          </div>
          {done && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {config.steps.map((step, i) => {
            const isComplete = completedSteps.includes(step.key);
            const isRunning = currentStep === i && !done;
            const isPending = !isComplete && !isRunning;
            return (
              <div key={step.key} style={{
                padding: '10px 14px', borderRadius: 9,
                background: isComplete ? 'var(--accent-dim)' : isRunning ? 'var(--surface-2)' : 'var(--surface-3)',
                border: `1px solid ${isComplete ? 'rgba(64,128,255,0.25)' : isRunning ? 'var(--border)' : 'transparent'}`,
                transition: 'background 0.2s ease',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {isComplete
                    ? <CheckCircle2 size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
                    : isRunning
                      ? <Loader2 size={14} color="var(--accent)" style={{ flexShrink: 0, animation: 'spin 1s linear infinite' }} />
                      : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1px solid var(--border)', flexShrink: 0 }} />
                  }
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: isComplete ? 'var(--text-primary)' : isRunning ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {step.label}
                    </div>
                    {step.detail && (isComplete || isRunning) && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{step.detail}</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Completion state */}
        {done && (
          <div style={{ padding: '14px 16px', background: 'var(--accent-dim)', border: '1px solid rgba(64,128,255,0.3)', borderRadius: 10, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <CheckCircle2 size={14} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{config.completionMessage}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{config.completionDetail}</div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {done && config.primaryAction && (
            <button
              onClick={config.primaryAction.onClick ?? onClose}
              style={{ padding: '9px 18px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
            >
              {config.primaryAction.label}
            </button>
          )}
          <button
            onClick={onClose}
            style={{ padding: '9px 18px', background: 'var(--surface-2)', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
          >
            {done ? 'Close' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}
