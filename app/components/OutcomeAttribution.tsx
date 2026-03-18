'use client';

import { useState } from 'react';
import { patients, researchRiskFactors, carePathwayCompliance, asProgressionData, trProgressionRisk, gdmtPlatformStats } from '../data/patients';
import { TrendingUp, Heart, CheckCircle, Award, BookOpen, AlertTriangle, Activity } from 'lucide-react';
import Badge from './Badge';
import Card from './Card';
import PatientFlowDiagram from './PatientFlowDiagram';
import { Pill } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const pathwayVariant: Record<string, 'tricuspid' | 'mitral' | 'aortic'> = {
  tricuspid: 'tricuspid', mitral: 'mitral', aortic: 'aortic',
};
const pathwayColor: Record<string, string> = {
  tricuspid: 'var(--tricuspid)', mitral: 'var(--mitral)', aortic: 'var(--aortic)',
};

function GdmtKpiCard() {
  const g = gdmtPlatformStats;
  const improvedPts = Math.round((g.currentRate - g.baselineRate) * g.eligiblePatients);
  const hospitalizationsAvertedPerYear = Math.round(
    improvedPts * g.baselineHospitalizationsPerYear * g.hospitalizationReductionPct
  );
  const costSavings = hospitalizationsAvertedPerYear * g.costPerHospitalization;
  const optimizationBarWidth = Math.round(g.currentRate * 100);
  const baselineBarWidth = Math.round(g.baselineRate * 100);

  return (
    <Card style={{ marginBottom: 24, borderColor: 'rgba(64,128,255,0.2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <Pill size={14} color="var(--accent)" />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
          Guideline-Directed Medical Therapy (GDMT) Optimization
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>TR &amp; MR pathways · {g.eligiblePatients} eligible patients</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
        {/* Current rate */}
        <div style={{ padding: '12px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(64,128,255,0.2)', borderRadius: 9 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Current Rate</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>{Math.round(g.currentRate * 100)}%</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>on ≥2 GDMT pillars</div>
        </div>
        {/* Baseline */}
        <div style={{ padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 9 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>At Notification</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-secondary)', lineHeight: 1 }}>{Math.round(g.baselineRate * 100)}%</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>baseline GDMT adherence</div>
        </div>
        {/* Hospitalizations averted */}
        <div style={{ padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 9 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>HF Admissions Averted</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#E04545', lineHeight: 1 }}>~{hospitalizationsAvertedPerYear}</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>per year (26% reduction)</div>
        </div>
        {/* Cost savings */}
        <div style={{ padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 9 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Est. Cost Impact</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>${(costSavings / 1000).toFixed(0)}K</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>saved per year (~$18K/admission)</div>
        </div>
      </div>

      {/* Progress bar: baseline → current */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>
          <span>GDMT optimization rate</span>
          <span style={{ color: 'var(--accent)', fontWeight: 700 }}>+{Math.round((g.currentRate - g.baselineRate) * 100)}pp improvement</span>
        </div>
        <div style={{ height: 8, background: 'var(--surface-3)', borderRadius: 4, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${baselineBarWidth}%`, background: 'var(--silver)', borderRadius: 4, opacity: 0.5 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${optimizationBarWidth}%`, background: 'var(--accent)', borderRadius: 4 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginTop: 4 }}>
          <span style={{ color: 'var(--silver)' }}>Baseline 34%</span>
          <span style={{ color: 'var(--accent)', fontWeight: 700 }}>Current 61%</span>
        </div>
      </div>

      {/* Pillar breakdown */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {[
          { label: 'Optimized (4/4)', count: g.optimizedCount, color: 'var(--accent)' },
          { label: 'Partial (2–3/4)', count: g.partialCount, color: 'var(--silver)' },
          { label: 'Not initiated', count: g.notInitiatedCount, color: '#E04545' },
        ].map(item => (
          <div key={item.label} style={{ flex: 1, padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 7, textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: item.color }}>{item.count}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Clinical story */}
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.65, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
        <strong style={{ color: 'var(--text-primary)' }}>Why this matters:</strong> Each GDMT pillar added reduces annual HF hospitalization risk by 20–26% and all-cause mortality by up to 40% in this population. Higher GDMT adherence directly reduces avoidable admissions, lowers per-member costs, and improves long-term survival — independent of structural intervention outcomes.
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
          📄 {g.citation}
        </div>
      </div>
    </Card>
  );
}

function RiskProfilePanel({ p }: { p: typeof patients[0] }) {
  const factors = researchRiskFactors[p.pathway] ?? [];
  const active = factors.filter(f => f.check(p));
  if (active.length === 0) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
        Risk Factors at Identification
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {active.map(f => (
          <div key={f.factor} style={{ padding: '4px 10px', background: 'var(--danger-dim)', borderRadius: 6, fontSize: 11, color: 'var(--danger)', fontWeight: 600 }}>
            {f.factor}{f.hazardRatio ? ` · HR ${f.hazardRatio}` : ''}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
        📄 {active[0]?.source}
      </div>
    </div>
  );
}

interface OutcomeAttributionProps { onNavigate?: (tab: string) => void; }

export default function OutcomeAttribution({ onNavigate }: OutcomeAttributionProps = {}) {
  const completedCases = patients.filter((p) => p.status === 'referred' && p.outcomeProcedureSuccess);
  const allPatients = patients;
  const withFollowUp = allPatients.filter(p => p.hasFollowUpEcho).length;
  const complianceRate = Math.round((withFollowUp / allPatients.length) * 100);
  const nonComplianceRate = 100 - complianceRate;

  const kccqData = completedCases.map((p) => ({
    name: p.name.split(' ')[0],
    baseline: p.outcomeKCCQ ?? 0,
    followup: p.outcomeKCCQFollowup ?? 0,
    improvement: (p.outcomeKCCQFollowup ?? 0) - (p.outcomeKCCQ ?? 0),
    pathway: p.pathway,
  }));

  const aggregateImpact = {
    totalReferred: patients.filter((p) => p.status === 'referred').length,
    totalProcedures: completedCases.length,
    avgKCCQImprovement: kccqData.length
      ? Math.round(kccqData.reduce((sum, d) => sum + d.improvement, 0) / kccqData.length)
      : 0,
    estimatedHFHospitalizationsPrevented: completedCases.length * 1.8,
    estimatedCostSavings: completedCases.length * 19000,
  };

  // TR surveillance compliance breakdown
  const trPatients = patients.filter(p => p.pathway === 'tricuspid');
  const trFemale = trPatients.filter(p => p.sex === 'F');
  const trFemaleWithFollowUp = trFemale.filter(p => p.hasFollowUpEcho).length;
  const trMale = trPatients.filter(p => p.sex === 'M');
  const trMaleWithFollowUp = trMale.filter(p => p.hasFollowUpEcho).length;

  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  void onNavigate; // reserved for future cross-tab links

  return (
    <div style={{ padding: '24px 32px', width: '100%' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <TrendingUp size={20} color="var(--accent)" />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Outcome Attribution Agent</h1>
          <Badge label="Active" variant="success" />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          Tracks the full care journey from notification to clinical outcome. Measures care pathway compliance and closes the research-to-practice feedback loop.
        </p>
      </div>

      {/* Patient flow diagram */}
      <PatientFlowDiagram />

      {/* GDMT KPI Card */}
      <GdmtKpiCard />

      {/* Two-column: Aggregate KPIs + 6-Month Follow-Up Compliance */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* KPIs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Heart size={14} color="var(--success)" />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Avg Kansas City Cardiomyopathy Questionnaire (KCCQ) Improvement</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--success)' }}>+{aggregateImpact.avgKCCQImprovement} pts</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>≥5 pts = clinically meaningful · ≥15 pts = large improvement</div>
          </Card>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <CheckCircle size={14} color="var(--accent)" />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Est. HF Hospitalizations Prevented</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>{aggregateImpact.estimatedHFHospitalizationsPrevented.toFixed(0)}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Per completed intervention cohort (modeled)</div>
          </Card>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Award size={14} color="var(--accent)" />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Estimated Cost Savings</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>${(aggregateImpact.estimatedCostSavings / 1000).toFixed(0)}K</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Avoided hospitalizations @ ~$19K avg</div>
          </Card>
        </div>

        {/* 6-Month Follow-Up Compliance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Activity size={14} color="var(--accent)" />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>6-Month Follow-Up Compliance</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
              Defined as: follow-up echo, structural heart visit, or intervention within 6 months of index echo.{' '}
              <span style={{ color: 'var(--accent)' }}>O'Hair et al., Ann Thorac Surg 2022</span>
            </div>

            {/* EMG vs. Published Baseline */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div style={{ padding: '12px', background: 'var(--surface-2)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>EMG NON-COMPLIANCE</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: nonComplianceRate > 60 ? 'var(--danger)' : 'var(--silver)' }}>{nonComplianceRate}%</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--danger-dim)', borderRadius: 8, textAlign: 'center', border: '1px solid rgba(239,68,68,0.2)' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>PUBLISHED BASELINE</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--danger)' }}>{carePathwayCompliance.publishedNonComplianceRate}%</div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2 }}>lacked 6-mo follow-up</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Source: {carePathwayCompliance.source}
            </div>
          </Card>

          {/* TR Sex Disparity Panel */}
          <Card style={{ borderColor: 'rgba(245,158,11,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <AlertTriangle size={14} color="var(--danger)" />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)' }}>TR Follow-Up — Sex Disparity</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>FEMALE ({trFemale.length} patients)</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: trFemaleWithFollowUp === 0 ? 'var(--danger)' : 'var(--silver)', marginTop: 4 }}>
                  {trFemale.length > 0 ? Math.round((trFemaleWithFollowUp / trFemale.length) * 100) : 0}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>follow-up echo rate</div>
              </div>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>MALE ({trMale.length} patients)</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)', marginTop: 4 }}>
                  {trMale.length > 0 ? Math.round((trMaleWithFollowUp / trMale.length) * 100) : 0}%
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>follow-up echo rate</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Female patients carry <strong style={{ color: 'var(--danger)' }}>1.6× higher Tricuspid Regurgitation (TR) progression risk</strong> but are 20% less likely to receive follow-up echo.
              Platform-driven notification is the corrective mechanism.
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
              📄 Khalique et al., TCT-268, JACC 2023 (n=33,108)
            </div>
          </Card>
        </div>
      </div>

      {/* AS Progression Research Context */}
      <Card style={{ marginBottom: 24, borderColor: 'rgba(79,142,247,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <BookOpen size={14} color="var(--accent)" />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>Disease Progression — Aortic Stenosis</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            { label: 'Moderate → Severe AS Within 1 Year', value: `${asProgressionData.moderateToSevere1Year}%`, sub: 'of moderate AS patients', color: 'var(--silver)' },
            { label: 'Mean Time to Progression', value: `${asProgressionData.meanIntervalDays}d`, sub: 'moderate → severe', color: 'var(--text-secondary)' },
            { label: 'Moderate vs. Severe Outcome Risk', value: 'Equal', sub: `OR ${asProgressionData.moderateVsSevereOutcomeOR}, p=0.296`, color: 'var(--danger)' },
            { label: 'Platform Algorithm Accuracy', value: '98.6%', sub: 'AS detection (O\'Hair et al.)', color: 'var(--success)' },
          ].map(item => (
            <div key={item.label} style={{ padding: '12px', background: 'var(--surface-2)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6, lineHeight: 1.4 }}>{item.label}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: item.color }}>{item.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{item.sub}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <strong style={{ color: 'var(--accent)' }}>Key insight:</strong> Moderate AS patients experience equivalent adverse outcome rates to severe AS (death or HF hospitalization). Current ACC/AHA guidelines recommend surveillance echo every 1–2 years for moderate AS — Salem et al. demonstrates this interval is too long for high-risk patients. The Tempus Next platform directly addresses this gap through continuous, automated monitoring.
        </div>
      </Card>

      {/* Individual Patient Outcome Cards */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
          Patient Outcomes
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {completedCases.map((p) => {
            const isExpanded = expandedCard === p.id;
            return (
            <Card key={p.id} className="card-link" onClick={() => setExpandedCard(isExpanded ? null : p.id)} style={{ borderColor: isExpanded ? 'rgba(64,128,255,0.4)' : 'rgba(64,128,255,0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: isExpanded ? 12 : 0 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Age {p.age} · {p.sex === 'F' ? 'Female' : 'Male'} · {p.condition}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Attending: {p.physician} · {p.interventionType}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge label={p.pathway} variant={pathwayVariant[p.pathway]} />
                  <Badge label="Procedure Complete" variant="success" />
                  <span style={{ fontSize: 18, color: 'var(--text-muted)', marginLeft: 4 }}>{isExpanded ? '−' : '+'}</span>
                </div>
              </div>

              {/* Collapsed summary */}
              {!isExpanded && (
                <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 12 }}>
                  <span style={{ color: 'var(--success)', fontWeight: 700 }}>+{(p.outcomeKCCQFollowup ?? 0) - (p.outcomeKCCQ ?? 0)} pts KCCQ</span>
                  <span style={{ color: 'var(--text-muted)' }}>{p.interventionType}</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Click to expand →</span>
                </div>
              )}

              {/* Expanded detail */}
              {isExpanded && (
              <div>
              {/* Care journey timeline */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: 12 }}>
                {[
                  { label: 'Notification', date: p.notificationDate },
                  { label: 'Referral', date: p.notificationDate },
                  { label: p.interventionType ?? 'Procedure', date: p.interventionDate ?? '' },
                  { label: '6-Mo Follow-Up', date: 'Documented' },
                ].map((step, i, arr) => (
                  <div key={step.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', margin: '0 auto 3px' }} />
                      <div style={{ color: 'var(--success)', fontWeight: 600, whiteSpace: 'nowrap' }}>{step.label}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>{step.date}</div>
                    </div>
                    {i < arr.length - 1 && <div style={{ width: 24, height: 1, background: 'var(--success)', opacity: 0.4 }} />}
                  </div>
                ))}
              </div>

              {/* KCCQ */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
                <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>KCCQ Baseline Score</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-secondary)' }}>{p.outcomeKCCQ}</div>
                </div>
                <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>KCCQ 6-Month Score</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--success)' }}>{p.outcomeKCCQFollowup}</div>
                </div>
                <div style={{ padding: '10px 12px', background: 'var(--success-dim)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--success)', fontWeight: 600 }}>IMPROVEMENT</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--success)' }}>
                    +{(p.outcomeKCCQFollowup ?? 0) - (p.outcomeKCCQ ?? 0)} pts
                  </div>
                </div>
              </div>

              {/* Research risk profile at time of identification */}
              <RiskProfilePanel p={p} />

              {/* Physician attribution message */}
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(79,142,247,0.3)', borderRadius: 8, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18 }}>💬</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 3 }}>
                    {p.physician}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    &ldquo;Your referral of {p.name.split(' ')[0]} led to a successful {p.interventionType}. Kansas City Cardiomyopathy Questionnaire (KCCQ) score improved {(p.outcomeKCCQFollowup ?? 0) - (p.outcomeKCCQ ?? 0)} points at 6 months — a clinically meaningful improvement. {p.procedureNotes}&rdquo;
                  </div>
                </div>
              </div>
              </div>
              )}
            </Card>
            );
          })}
        </div>
      </div>

      {/* KCCQ Chart */}
      {kccqData.length > 0 && (
        <Card>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Quality of Life Impact — Kansas City Cardiomyopathy Questionnaire (KCCQ) Scores (Baseline vs. 6-Month Follow-Up)
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={kccqData} barCategoryGap="30%">
              <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="baseline" name="Baseline KCCQ Score" fill="var(--surface-3)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="followup" name="6-Month KCCQ Score" radius={[4, 4, 0, 0]}>
                {kccqData.map((entry, i) => (
                  <Cell key={i} fill={pathwayColor[entry.pathway]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center' }}>
            
          </div>
        </Card>
      )}
    </div>
  );
}
