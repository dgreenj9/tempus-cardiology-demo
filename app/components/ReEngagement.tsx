'use client';

import { useState } from 'react';
import { patients } from '../data/patients';
import { RefreshCw, AlertCircle, AlertTriangle, Clock, Send, CheckCircle, Zap } from 'lucide-react';
import Badge from './Badge';
import Card from './Card';

interface EscalationLevel {
  level: string;
  color: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  automatedActions: { label: string; firedAt: string; status: 'sent' }[];
  nextAction: string | null;
}

function getEscalationLevel(days: number): EscalationLevel {
  if (days >= 90) return {
    level: 'EXPIRED',
    color: 'var(--danger)',
    urgency: 'critical',
    automatedActions: [
      { label: '30-day follow-up sent', firedAt: 'Day 30', status: 'sent' },
      { label: '60-day escalation sent', firedAt: 'Day 60', status: 'sent' },
      { label: '75-day final escalation sent', firedAt: 'Day 75', status: 'sent' },
      { label: 'Notification marked lost', firedAt: 'Day 90', status: 'sent' },
    ],
    nextAction: 'Manual intervention required — re-initiate outreach',
  };
  if (days >= 75) return {
    level: '75-DAY ESCALATION',
    color: 'var(--danger)',
    urgency: 'critical',
    automatedActions: [
      { label: '30-day follow-up sent', firedAt: 'Day 30', status: 'sent' },
      { label: '60-day escalation sent', firedAt: 'Day 60', status: 'sent' },
      { label: '75-day final escalation sent', firedAt: `Day ${days}`, status: 'sent' },
    ],
    nextAction: `Expires in ${90 - days} days — manual follow-up recommended`,
  };
  if (days >= 60) return {
    level: '60-DAY ALERT',
    color: 'var(--gold)',
    urgency: 'high',
    automatedActions: [
      { label: '30-day follow-up sent', firedAt: 'Day 30', status: 'sent' },
      { label: '60-day escalation sent', firedAt: `Day ${days}`, status: 'sent' },
    ],
    nextAction: `75-day final escalation fires in ${75 - days} days`,
  };
  if (days >= 30) return {
    level: '30-DAY CHECK-IN',
    color: 'var(--accent)',
    urgency: 'medium',
    automatedActions: [
      { label: '30-day follow-up sent', firedAt: `Day ${days}`, status: 'sent' },
    ],
    nextAction: `60-day escalation fires in ${60 - days} days`,
  };
  return {
    level: 'MONITORING',
    color: 'var(--silver)',
    urgency: 'low',
    automatedActions: [],
    nextAction: `First automated follow-up fires in ${30 - days} days`,
  };
}

function DayMeter({ days }: { days: number }) {
  const pct = Math.min(days / 90, 1) * 100;
  const color = days >= 75 ? 'var(--danger)' : days >= 60 ? 'var(--gold)' : days >= 30 ? 'var(--accent)' : 'var(--silver)';

  // Milestone markers
  const milestones = [
    { pct: (30 / 90) * 100, color: 'var(--accent)' },
    { pct: (60 / 90) * 100, color: 'var(--gold)' },
    { pct: (75 / 90) * 100, color: 'var(--danger)' },
  ];

  return (
    <div style={{ flex: 1 }}>
      <div style={{ height: 6, background: 'var(--surface-3)', borderRadius: 3, overflow: 'visible', position: 'relative' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.3s' }} />
        {milestones.map((m) => (
          <div
            key={m.pct}
            style={{
              position: 'absolute',
              left: `${m.pct}%`,
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 3,
              height: 10,
              background: m.color,
              opacity: 0.6,
              borderRadius: 1,
            }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, position: 'relative' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Day 0</span>
        <span style={{ fontSize: 10, color: 'var(--accent)', position: 'absolute', left: `${(30/90)*100}%`, transform: 'translateX(-50%)' }}>30</span>
        <span style={{ fontSize: 10, color: 'var(--gold)', position: 'absolute', left: `${(60/90)*100}%`, transform: 'translateX(-50%)' }}>60</span>
        <span style={{ fontSize: 10, color: 'var(--danger)', position: 'absolute', left: `${(75/90)*100}%`, transform: 'translateX(-50%)' }}>75</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>90</span>
      </div>
    </div>
  );
}

const pathwayColor: Record<string, string> = {
  tricuspid: 'var(--tricuspid)',
  mitral: 'var(--mitral)',
  aortic: 'var(--aortic)',
};

export default function ReEngagement() {
  const [manualSent, setManualSent] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const backlogPatients = patients
    .filter((p) => ['pending', 'review_outstanding', 'lost'].includes(p.status))
    .sort((a, b) => b.daysSinceNotification - a.daysSinceNotification);

  const critical = backlogPatients.filter((p) => p.daysSinceNotification >= 75);
  const high = backlogPatients.filter((p) => p.daysSinceNotification >= 60 && p.daysSinceNotification < 75);
  const medium = backlogPatients.filter((p) => p.daysSinceNotification >= 30 && p.daysSinceNotification < 60);
  const active = backlogPatients.filter((p) => p.daysSinceNotification < 30);

  const stats = [
    { label: 'Total Backlog', value: backlogPatients.length, color: 'var(--text-primary)' },
    { label: 'Critical (≥75d)', value: critical.length, color: 'var(--danger)' },
    { label: 'High Priority (≥60d)', value: high.length, color: 'var(--warning)' },
    { label: 'Monitoring (≥30d)', value: medium.length, color: 'var(--accent)' },
  ];

  function PatientRow({ p }: { p: typeof patients[0] }) {
    const esc = getEscalationLevel(p.daysSinceNotification);
    const isManuallySent = manualSent[p.id];
    const isExpanded = expanded[p.id];

    return (
      <div style={{
        background: 'var(--surface)',
        border: `1px solid ${esc.urgency === 'critical' ? 'rgba(239,68,68,0.3)' : esc.urgency === 'high' ? 'rgba(245,158,11,0.2)' : 'var(--border)'}`,
        borderRadius: 10,
        marginBottom: 8,
        overflow: 'hidden',
      }}>
        {/* Main row */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', cursor: 'pointer' }}
          onClick={() => setExpanded((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
        >
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: pathwayColor[p.pathway], flexShrink: 0 }} />

          <div style={{ minWidth: 160 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{p.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Age {p.age} · {p.physician}</div>
          </div>

          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: esc.color, marginBottom: 5 }}>
              Day {p.daysSinceNotification} · {esc.level}
            </div>
            <DayMeter days={p.daysSinceNotification} />
          </div>

          {/* Auto-fired count */}
          <div style={{ minWidth: 120, textAlign: 'center' }}>
            {esc.automatedActions.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'center' }}>
                <Zap size={12} color="var(--accent)" />
                <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                  {esc.automatedActions.length} auto-sent
                </span>
              </div>
            ) : (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No alerts yet</span>
            )}
            {esc.nextAction && (
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{esc.nextAction}</div>
            )}
          </div>

          {/* Manual re-engage */}
          <div style={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
            {isManuallySent ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--success)', fontSize: 12, fontWeight: 600 }}>
                <CheckCircle size={13} /> Sent
              </div>
            ) : (
              <button
                onClick={() => setManualSent((prev) => ({ ...prev, [p.id]: true }))}
                style={{
                  padding: '6px 12px',
                  background: 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: 7,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Send size={10} /> Manual Re-Engage
              </button>
            )}
          </div>
        </div>

        {/* Expanded: automated action log */}
        {isExpanded && (
          <div style={{ padding: '0 16px 14px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '12px 0 8px' }}>
              Automated Action Log
            </div>
            {esc.automatedActions.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0' }}>
                No automated actions fired yet. First follow-up triggers at Day 30.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {esc.automatedActions.map((action, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', background: 'var(--surface-2)', borderRadius: 7 }}>
                    <Zap size={12} color="var(--accent)" />
                    <span style={{ fontSize: 12, color: 'var(--text-primary)', flex: 1 }}>{action.label}</span>
                    <Badge label={action.firedAt} variant="muted" />
                    <Badge label="Auto-sent" variant="accent" />
                  </div>
                ))}
              </div>
            )}
            {esc.nextAction && (
              <div style={{ marginTop: 8, padding: '7px 12px', background: 'var(--surface-2)', borderRadius: 7, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Clock size={12} color="var(--text-muted)" />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  <span style={{ fontWeight: 600 }}>Next: </span>{esc.nextAction}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <RefreshCw size={20} color="var(--accent)" />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Re-Engagement Agent</h1>
          <Badge label="Active · All Pathways" variant="success" />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          Automated follow-ups fire at Day 30, 60, and 75 for every open notification. Click any row to see the action log. Manual re-engagement is available at any time.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
        {stats.map((s) => (
          <Card key={s.label}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
          </Card>
        ))}
      </div>

      {/* Timeline legend */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 20, padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>
          <Zap size={12} color="var(--accent)" /> Escalation Schedule
        </div>
        {[
          { label: 'Day 30 — Follow-up', color: 'var(--accent)' },
          { label: 'Day 60 — Escalation', color: 'var(--gold)' },
          { label: 'Day 75 — Final alert', color: 'var(--danger)' },
          { label: 'Day 90 — Notification lost', color: 'var(--text-muted)' },
        ].map((item) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 5, color: item.color, fontWeight: 600 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: item.color }} />
            {item.label}
          </div>
        ))}
      </div>

      {/* Critical */}
      {critical.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <AlertCircle size={14} color="var(--danger)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Critical — At Risk of Loss ({critical.length})
            </span>
          </div>
          {critical.map((p) => <PatientRow key={p.id} p={p} />)}
        </div>
      )}

      {/* High */}
      {high.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <AlertTriangle size={14} color="var(--warning)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              High Priority — 60-Day Alert ({high.length})
            </span>
          </div>
          {high.map((p) => <PatientRow key={p.id} p={p} />)}
        </div>
      )}

      {/* Medium */}
      {medium.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Clock size={14} color="var(--accent)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Monitoring — 30-Day Check-In ({medium.length})
            </span>
          </div>
          {medium.map((p) => <PatientRow key={p.id} p={p} />)}
        </div>
      )}

      {/* Active */}
      {active.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <CheckCircle size={14} color="var(--success)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Recently Notified — Active ({active.length})
            </span>
          </div>
          {active.map((p) => <PatientRow key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}
