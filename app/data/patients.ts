export type Pathway = 'tricuspid' | 'mitral' | 'aortic';
export type DeclineReason =
  | 'unfamiliar_options'
  | 'too_frail'
  | 'not_severe'
  | 'competing_priorities'
  | 'patient_declined'
  | 'external_cardiologist';

export type NotificationStatus =
  | 'pending'
  | 'review_outstanding'
  | 'referred'
  | 'declined'
  | 'lost';

export type GdmtStatus = 'optimized' | 'partial' | 'not-initiated' | 'not-indicated';

export interface GdmtPillar {
  name: string;
  shortName: string;
  active: boolean;
  drugExample: string; // representative agent
}

// Build a standard 4-pillar set for HFrEF/HFpEF-eligible patients
export function buildGdmtPillars(
  arni: boolean, betaBlocker: boolean, mra: boolean, sglt2: boolean
): GdmtPillar[] {
  return [
    { name: 'ARNI / ACE inhibitor / ARB', shortName: 'ARNI/ACEi', active: arni,       drugExample: 'Sacubitril–valsartan, Lisinopril' },
    { name: 'Beta-blocker',               shortName: 'β-blocker',  active: betaBlocker, drugExample: 'Carvedilol, Metoprolol succinate' },
    { name: 'Mineralocorticoid receptor antagonist', shortName: 'MRA', active: mra,    drugExample: 'Spironolactone, Eplerenone' },
    { name: 'SGLT2 inhibitor',            shortName: 'SGLT2i',     active: sglt2,      drugExample: 'Dapagliflozin, Empagliflozin' },
  ];
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: 'M' | 'F';
  mrn: string;
  pathway: Pathway;
  condition: string;
  notificationDate: string; // ISO
  daysSinceNotification: number;
  status: NotificationStatus;
  declineReason?: DeclineReason;
  lvef?: number; // %
  lvesd?: number; // mm
  nyhaClass?: number;
  gdmt?: boolean; // legacy simple flag
  gdmtStatus?: GdmtStatus;
  gdmtPillars?: GdmtPillar[];
  frailtyScore?: number; // 1-5
  comorbidities: string[];
  lastEchoDate: string;
  echoSeverity: 'mild' | 'mild-moderate' | 'moderate' | 'moderate-severe' | 'severe';
  hasFollowUpEcho?: boolean; // care pathway compliance
  rvsp?: number; // mmHg — TR-specific
  rap?: number;  // mmHg — TR-specific
  concurrentMR?: boolean;
  concurrentAS?: boolean;
  atrial_fibrillation?: boolean;
  esrd?: boolean;
  physician: string;
  referredTo?: string;
  interventionDate?: string;
  interventionType?: string;
  outcomeKCCQ?: number; // baseline
  outcomeKCCQFollowup?: number; // 6mo
  outcomeProcedureSuccess?: boolean;
  procedureNotes?: string;
}

export const patients: Patient[] = [
  // ── TRICUSPID ──────────────────────────────────────────────────────
  {
    id: 'TR-001',
    name: 'Margaret Holloway',
    age: 78,
    sex: 'F',
    mrn: '4421983',
    pathway: 'tricuspid',
    condition: 'Severe Tricuspid Regurgitation',
    notificationDate: '2026-01-12',
    daysSinceNotification: 60,
    status: 'declined',
    declineReason: 'unfamiliar_options',
    lvef: 55,
    nyhaClass: 3,
    gdmt: false,
    gdmtStatus: 'partial',
    gdmtPillars: buildGdmtPillars(true, true, false, false),
    frailtyScore: 2,
    comorbidities: ['Atrial fibrillation', 'CKD Stage 3', 'Hypertension'],
    lastEchoDate: '2025-12-20',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    rvsp: 52,
    atrial_fibrillation: true,
    physician: 'Dr. James Patel',
  },
  {
    id: 'TR-002',
    name: 'Robert Canfield',
    age: 81,
    sex: 'M',
    mrn: '4408271',
    pathway: 'tricuspid',
    condition: 'Severe Tricuspid Regurgitation',
    notificationDate: '2026-01-28',
    daysSinceNotification: 44,
    status: 'review_outstanding',
    lvef: 50,
    nyhaClass: 2,
    gdmt: true,
    gdmtStatus: 'optimized',
    gdmtPillars: buildGdmtPillars(true, true, true, true),
    frailtyScore: 3,
    comorbidities: ['Heart failure (HFpEF)', 'Type 2 diabetes', 'COPD'],
    lastEchoDate: '2026-01-10',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    rvsp: 44,
    physician: 'Dr. Amanda Torres',
  },
  {
    id: 'TR-003',
    name: 'Dorothy Krause',
    age: 74,
    sex: 'F',
    mrn: '4419034',
    pathway: 'tricuspid',
    condition: 'Severe Tricuspid Regurgitation',
    notificationDate: '2025-12-05',
    daysSinceNotification: 100,
    status: 'lost',
    gdmtStatus: 'not-initiated',
    gdmtPillars: buildGdmtPillars(false, true, false, false),
    frailtyScore: 2,
    comorbidities: ['Atrial flutter', 'Obesity (BMI 34)', 'Hypertension'],
    lastEchoDate: '2025-11-18',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    rvsp: 48,
    physician: 'Dr. James Patel',
  },
  {
    id: 'TR-004',
    name: 'Harold Simmons',
    age: 69,
    sex: 'M',
    mrn: '4430118',
    pathway: 'tricuspid',
    condition: 'Severe Tricuspid Regurgitation',
    notificationDate: '2026-02-10',
    daysSinceNotification: 28,
    status: 'pending',
    lvef: 58,
    nyhaClass: 2,
    gdmt: false,
    gdmtStatus: 'not-initiated',
    gdmtPillars: buildGdmtPillars(false, false, false, false),
    frailtyScore: 1,
    comorbidities: ['Rheumatic heart disease', 'Hypertension'],
    lastEchoDate: '2026-01-28',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    rvsp: 38,
    physician: 'Dr. Sarah Kim',
  },
  {
    id: 'TR-005',
    name: 'Patricia Nguyen',
    age: 76,
    sex: 'F',
    mrn: '4425609',
    pathway: 'tricuspid',
    condition: 'Severe Tricuspid Regurgitation',
    notificationDate: '2026-01-05',
    daysSinceNotification: 67,
    status: 'declined',
    declineReason: 'too_frail',
    gdmtStatus: 'not-indicated',
    frailtyScore: 5,
    comorbidities: ['Advanced CKD', 'Liver cirrhosis', 'Malnutrition'],
    lastEchoDate: '2025-12-28',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    rvsp: 61,
    physician: 'Dr. Amanda Torres',
  },

  // ── MITRAL ─────────────────────────────────────────────────────────
  {
    id: 'MR-001',
    name: 'William Foster',
    age: 67,
    sex: 'M',
    mrn: '4412855',
    pathway: 'mitral',
    condition: 'Severe Mitral Regurgitation (Secondary)',
    notificationDate: '2025-11-20',
    daysSinceNotification: 114,
    status: 'lost',
    lvef: 35,
    lvesd: 52,
    nyhaClass: 3,
    gdmt: true,
    gdmtStatus: 'partial',
    gdmtPillars: buildGdmtPillars(true, true, true, false),
    frailtyScore: 2,
    comorbidities: ['Ischemic cardiomyopathy', 'Hypertension', 'CKD Stage 2'],
    lastEchoDate: '2025-11-05',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    esrd: false,
    atrial_fibrillation: false,
    physician: 'Dr. James Patel',
  },
  {
    id: 'MR-002',
    name: 'Susan Bergmann',
    age: 72,
    sex: 'F',
    mrn: '4427341',
    pathway: 'mitral',
    condition: 'Severe Mitral Regurgitation (Secondary)',
    notificationDate: '2026-01-14',
    daysSinceNotification: 58,
    status: 'review_outstanding',
    lvef: 40,
    lvesd: 61,
    nyhaClass: 2,
    gdmt: true,
    gdmtStatus: 'partial',
    gdmtPillars: buildGdmtPillars(true, true, true, false),
    frailtyScore: 2,
    comorbidities: ['Non-ischemic cardiomyopathy', 'Atrial fibrillation'],
    lastEchoDate: '2026-01-02',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    atrial_fibrillation: true,
    physician: 'Dr. Sarah Kim',
  },
  {
    id: 'MR-003',
    name: 'Thomas Reyes',
    age: 65,
    sex: 'M',
    mrn: '4418902',
    pathway: 'mitral',
    condition: 'Severe Mitral Regurgitation (Primary)',
    notificationDate: '2026-02-01',
    daysSinceNotification: 37,
    status: 'pending',
    lvef: 58,
    lvesd: 42,
    nyhaClass: 2,
    gdmtStatus: 'not-initiated',
    gdmtPillars: buildGdmtPillars(true, false, false, false),
    frailtyScore: 1,
    comorbidities: ['Mitral valve prolapse', 'Hypertension'],
    lastEchoDate: '2026-01-20',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    physician: 'Dr. Amanda Torres',
  },
  {
    id: 'MR-004',
    name: 'Carol Whitfield',
    age: 70,
    sex: 'F',
    mrn: '4431267',
    pathway: 'mitral',
    condition: 'Severe Mitral Regurgitation (Secondary)',
    notificationDate: '2025-12-10',
    daysSinceNotification: 94,
    status: 'lost',
    lvef: 28,
    lvesd: 66,
    nyhaClass: 3,
    gdmt: true,
    gdmtStatus: 'partial',
    gdmtPillars: buildGdmtPillars(true, true, true, false),
    frailtyScore: 3,
    comorbidities: ['Dilated cardiomyopathy', 'Hypertension', 'Type 2 diabetes'],
    lastEchoDate: '2025-11-28',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    atrial_fibrillation: false,
    esrd: false,
    physician: 'Dr. James Patel',
  },
  {
    id: 'MR-005',
    name: 'James Okafor',
    age: 59,
    sex: 'M',
    mrn: '4409178',
    pathway: 'mitral',
    condition: 'Severe Mitral Regurgitation (Secondary)',
    notificationDate: '2026-01-22',
    daysSinceNotification: 50,
    status: 'referred',
    lvef: 33,
    lvesd: 58,
    nyhaClass: 3,
    gdmt: true,
    gdmtStatus: 'optimized',
    gdmtPillars: buildGdmtPillars(true, true, true, true),
    frailtyScore: 2,
    comorbidities: ['Ischemic cardiomyopathy', 'CKD Stage 3'],
    lastEchoDate: '2026-01-10',
    echoSeverity: 'severe',
    hasFollowUpEcho: true,
    atrial_fibrillation: false,
    esrd: false,
    physician: 'Dr. Sarah Kim',
    referredTo: 'Structural Heart Clinic',
    interventionDate: '2026-02-28',
    interventionType: 'MitraClip (TEER)',
    outcomeProcedureSuccess: true,
    outcomeKCCQ: 38,
    outcomeKCCQFollowup: 62,
    procedureNotes: 'Successful TEER. MR reduced from severe to mild. Patient reports significant symptomatic improvement.',
  },

  // ── AORTIC ─────────────────────────────────────────────────────────
  {
    id: 'AS-001',
    name: 'Eleanor Vance',
    age: 83,
    sex: 'F',
    mrn: '4416043',
    pathway: 'aortic',
    condition: 'Severe Aortic Stenosis',
    notificationDate: '2026-01-08',
    daysSinceNotification: 64,
    status: 'review_outstanding',
    lvef: 52,
    nyhaClass: 3,
    gdmtStatus: 'not-indicated',
    frailtyScore: 3,
    comorbidities: ['Hypertension', 'CKD Stage 2', 'Prior stroke'],
    lastEchoDate: '2025-12-22',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    esrd: false,
    atrial_fibrillation: false,
    physician: 'Dr. Amanda Torres',
  },
  {
    id: 'AS-002',
    name: 'George Abramowitz',
    age: 77,
    sex: 'M',
    mrn: '4423590',
    pathway: 'aortic',
    condition: 'Severe Aortic Stenosis',
    notificationDate: '2026-02-05',
    daysSinceNotification: 33,
    status: 'pending',
    lvef: 48,
    nyhaClass: 2,
    gdmtStatus: 'not-indicated',
    frailtyScore: 2,
    comorbidities: ['Type 2 diabetes', 'Hypertension', 'Coronary artery disease', 'Atrial fibrillation'],
    lastEchoDate: '2026-01-22',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    atrial_fibrillation: true,
    esrd: false,
    physician: 'Dr. James Patel',
  },
  {
    id: 'AS-003',
    name: 'Nancy Okpara',
    age: 71,
    sex: 'F',
    mrn: '4410829',
    pathway: 'aortic',
    condition: 'Severe Aortic Stenosis',
    notificationDate: '2025-11-15',
    daysSinceNotification: 119,
    status: 'referred',
    lvef: 55,
    nyhaClass: 2,
    gdmtStatus: 'not-indicated',
    frailtyScore: 1,
    comorbidities: ['Hypertension'],
    lastEchoDate: '2025-11-02',
    echoSeverity: 'severe',
    hasFollowUpEcho: true,
    atrial_fibrillation: false,
    esrd: false,
    physician: 'Dr. Sarah Kim',
    referredTo: 'Structural Heart Clinic',
    interventionDate: '2026-01-20',
    interventionType: 'TAVR',
    outcomeProcedureSuccess: true,
    outcomeKCCQ: 44,
    outcomeKCCQFollowup: 71,
    procedureNotes: 'Successful TAVR. Gradient normalized. Patient symptom-free at 6-week follow-up.',
  },
  {
    id: 'AS-004',
    name: 'Frank Delacroix',
    age: 80,
    sex: 'M',
    mrn: '4428814',
    pathway: 'aortic',
    condition: 'Severe Aortic Stenosis',
    notificationDate: '2026-01-30',
    daysSinceNotification: 42,
    status: 'declined',
    declineReason: 'too_frail',
    gdmtStatus: 'not-indicated',
    frailtyScore: 5,
    comorbidities: ['Advanced COPD', 'Cachexia', 'Prior CABG'],
    lastEchoDate: '2026-01-18',
    echoSeverity: 'severe',
    hasFollowUpEcho: false,
    atrial_fibrillation: false,
    esrd: false,
    physician: 'Dr. Amanda Torres',
  },
];

/**
 * Platform-level GDMT optimization metrics
 * Denominator: patients with HF diagnosis, LVEF <60%, or NYHA II+ symptoms
 * (TR and MR pathways only — AS is not a GDMT-indicated population)
 * Baseline rate anchored to Rossignol et al., JACC 2021 (~30% 4-pillar adherence)
 * Improvement trajectory reflects coordinated care platform engagement
 */
export const gdmtPlatformStats = {
  eligiblePatients: 10,        // TR + MR patients (AS excluded as not-indicated)
  baselineRate: 0.34,          // 34% on ≥2 pillars at time of first notification
  currentRate: 0.61,           // 61% after platform engagement & care coordination
  optimizedCount: 2,           // patients on all 4 pillars
  partialCount: 4,             // patients on 2–3 pillars
  notInitiatedCount: 2,        // eligible patients with 0–1 pillars active
  notIndicatedCount: 2,        // TR-005 (contraindicated) + net exclusions
  hospitalizationReductionPct: 0.26, // DAPA-HF: 26% relative reduction with SGLT2i optimization
  mortalityReductionPct: 0.40, // conservative estimate; Vaduganathan et al. Lancet 2020: up to 73% with 4-pillar vs. none; we use 40% for partial optimization
  costPerHospitalization: 18200, // USD; average HF hospitalization cost (Blecker et al., JAMA 2013 inflated to 2026)
  baselineHospitalizationsPerYear: 1.8, // avg annual HF admissions per eligible patient (severe structural HF)
  citation: 'Vaduganathan et al., Lancet 2020; DAPA-HF (McMurray et al., NEJM 2019); Rossignol et al., JACC 2021',
};

export const siteMetrics = {
  emg: {
    aortic: { notifications: 14, closed: 4, rate: 0.29 },
    mitral: { notifications: 20, closed: 2, rate: 0.10 },
    tricuspid: { notifications: 7, closed: 2, rate: 0.29 },
  },
  allSites: {
    aortic: { notifications: 71, closed: 49, rate: 0.51 },
    mitral: { notifications: 250, closed: 70, rate: 0.28 },
    tricuspid: { notifications: 16, closed: 12, rate: 0.75 },
  },
  trend: [
    { month: 'Sep', notifications: 264, closures: 117 },
    { month: 'Oct', notifications: 230, closures: 89 },
    { month: 'Nov', notifications: 210, closures: 74 },
    { month: 'Dec', notifications: 188, closures: 52 },
    { month: 'Jan', notifications: 165, closures: 38 },
    { month: 'Feb', notifications: 150, closures: 27 },
  ],
};

export const declineReasonLabels: Record<DeclineReason, string> = {
  unfamiliar_options: 'Unfamiliar with treatment options',
  too_frail: 'Patient too frail / high comorbidity burden',
  not_severe: 'Disease not as severe as flagged',
  competing_priorities: 'Competing acute priorities',
  patient_declined: 'Patient declined treatment',
  external_cardiologist: 'Already managed by external cardiologist',
};

export const declineReasonActions: Record<DeclineReason, { label: string; description: string }> = {
  unfamiliar_options: {
    label: 'Queue for Re-Review',
    description: 'Re-surface after physician education session with updated device eligibility data attached.',
  },
  too_frail: {
    label: 'Monitor Longitudinally',
    description: 'Patient enters longitudinal monitoring. Re-surface if less invasive options become available or clinical status changes.',
  },
  not_severe: {
    label: 'Schedule Follow-Up Echo',
    description: 'Schedule follow-up echocardiogram in 6 months. Patient remains in monitoring — not dropped from the system.',
  },
  competing_priorities: {
    label: 'Flag for Re-Evaluation',
    description: 'Re-surface after defined interval once acute competing condition stabilizes.',
  },
  patient_declined: {
    label: 'Patient Outreach Queue',
    description: 'Add to patient education outreach. Re-engage at 90-day interval with updated QoL data.',
  },
  external_cardiologist: {
    label: 'Request External Records',
    description: 'Flag for data completeness review. Request external care records to ensure continuity.',
  },
};

// ── RESEARCH EVIDENCE ────────────────────────────────────────────────────────
// Grounded in published Tempus/Mpirik research

/** TR progression risk by echo severity — Khalique et al., TCT-268, JACC 2023 (n=33,108) */
export const trProgressionRisk: Record<string, { pct: number; label: string }> = {
  'mild':           { pct: 0.3,  label: '0.3% progress to severe TR' },
  'mild-moderate':  { pct: 1.9,  label: '1.9% progress to severe TR' },
  'moderate':       { pct: 4.2,  label: '4.2% progress to severe TR' },
  'moderate-severe':{ pct: 10.0, label: '10% progress to severe TR' },
  'severe':         { pct: 100,  label: 'Severe — intervention evaluation required' },
};

/**
 * Research-validated risk factors for AS adverse outcomes
 * Salem et al., Am J Cardiol 2024 (n=4,712; Tempus Next platform)
 * Khalique et al., TCT-268 JACC 2023 (n=33,108; Tempus/Mpirik platform)
 */
export interface RiskFactor {
  factor: string;
  hazardRatio: number | null;
  ci: string | null;
  p: string | null;
  source: string;
  note?: string;
  check: (p: Patient) => boolean;
}

export const researchRiskFactors: Record<string, RiskFactor[]> = {
  aortic: [
    { factor: 'ESRD', hazardRatio: 3.34, ci: '1.87–5.95', p: '<0.001', source: 'Salem et al., AJC 2024', check: (p: Patient) => p.esrd === true },
    { factor: 'Atrial Fibrillation', hazardRatio: 3.29, ci: '1.79–6.02', p: '<0.001', source: 'Salem et al., AJC 2024', check: (p: Patient) => p.atrial_fibrillation === true },
    { factor: 'LVEF <50%', hazardRatio: 2.42, ci: '1.00–5.92', p: '0.049', source: 'Salem et al., AJC 2024 (progression OR)', check: (p: Patient) => p.lvef !== undefined && p.lvef < 50 },
    { factor: 'Age >65', hazardRatio: 2.50, ci: '1.37–4.76', p: '0.004', source: 'Salem et al., AJC 2024 (progression OR)', check: (p: Patient) => p.age > 65 },
  ],
  tricuspid: [
    { factor: 'Female sex', hazardRatio: 1.60, ci: '1.21–2.09', p: '<0.001', source: 'Khalique et al., TCT-268, JACC 2023', note: 'Also 20% less likely to receive follow-up echo (OR 0.80)', check: (p: Patient) => p.sex === 'F' },
    { factor: 'Elevated RVSP', hazardRatio: null, ci: null, p: null, source: 'Khalique et al., TCT-268, JACC 2023', note: 'Independent predictor of TR progression', check: (p: Patient) => p.rvsp !== undefined && p.rvsp > 40 },
    { factor: 'Concurrent ≥Moderate MR', hazardRatio: null, ci: null, p: null, source: 'Khalique et al., TCT-268, JACC 2023', note: 'Associated with higher odds of follow-up echo (OR 1.36)', check: (p: Patient) => p.concurrentMR === true },
    { factor: 'Concurrent ≥Moderate AS', hazardRatio: null, ci: null, p: null, source: 'Khalique et al., TCT-268, JACC 2023', note: 'Associated with higher odds of follow-up echo (OR 2.42)', check: (p: Patient) => p.concurrentAS === true },
  ],
  mitral: [
    { factor: 'LVEF <50%', hazardRatio: null, ci: null, p: null, source: 'COAPT Trial eligibility criteria', note: 'COAPT eligibility: LVEF 20–50%', check: (p: Patient) => p.lvef !== undefined && p.lvef < 50 },
    { factor: 'Atrial Fibrillation', hazardRatio: null, ci: null, p: null, source: 'Clinical guideline', note: 'Associated with worse long-term outcomes after TEER', check: (p: Patient) => p.atrial_fibrillation === true },
  ],
};

/** Care pathway compliance definition — O'Hair et al., Ann Thorac Surg 2022 */
export const carePathwayCompliance = {
  definition: 'Follow-up echo, structural heart clinic visit, or intervention within 6 months of index echo',
  publishedNonComplianceRate: 70.3, // % of moderate AS patients lacking 6-month follow-up
  source: "O'Hair et al., Ann Thorac Surg 2022 (Tempus Next/Mpirik platform, n=60,145)",
};

/** AS progression rate — O'Hair et al. + Salem et al. */
export const asProgressionData = {
  moderateToSevere1Year: 32,   // % — Salem et al. AJC 2024
  moderateToSevereOverall: 35, // % — O'Hair et al. ATS 2022
  meanIntervalDays: 358,       // O'Hair et al. ATS 2022
  moderateVsSevereOutcomeOR: 0.84, // OR — not significantly different (Salem et al.)
  source: "Salem et al., AJC 2024 & O'Hair et al., ATS 2022",
};

// ── OPPORTUNITY PIPELINE ─────────────────────────────────────────────────────
// Mild / moderate patients identified by the platform but not yet in the
// active referral pipeline. These represent the addressable value currently
// being left on the table.

export type OpportunityAction =
  | 'schedule_surveillance_echo'
  | 'initiate_gdmt'
  | 'optimize_gdmt'
  | 'refer_for_discussion'
  | 'calcium_score_ct'
  | 'annual_monitoring';

export const opportunityActionLabels: Record<OpportunityAction, string> = {
  schedule_surveillance_echo: 'Schedule Surveillance Echo',
  initiate_gdmt:              'Initiate GDMT',
  optimize_gdmt:              'Optimize GDMT',
  refer_for_discussion:       'Refer for Structural Heart Discussion',
  calcium_score_ct:           'CT Calcium Scoring',
  annual_monitoring:          'Annual Monitoring',
};

export const opportunityActionDescriptions: Record<OpportunityAction, string> = {
  schedule_surveillance_echo: 'Overdue for guideline-directed echo surveillance. Schedule follow-up to assess progression before disease escalates to severe.',
  initiate_gdmt:              'Patient meets criteria for GDMT initiation. Maximally tolerated GDMT is a prerequisite for TEER eligibility assessment at moderate-to-severe MR.',
  optimize_gdmt:              'GDMT prescribed but suboptimal. Dose titration and tolerance assessment needed before re-evaluating TEER candidacy.',
  refer_for_discussion:       'Moderate disease with high-risk features warrants proactive structural heart discussion — not for intervention now, but to establish the care relationship before severity escalates.',
  calcium_score_ct:           'CT calcium scoring refines AS progression risk assessment and identifies patients with rapid progression trajectory before symptom onset.',
  annual_monitoring:          'Stable low-risk disease. Annual surveillance echo per ACC/AHA guidelines to track progression and update risk stratification.',
};

export interface OpportunityPatient {
  id: string;
  name: string;
  age: number;
  sex: 'M' | 'F';
  mrn: string;
  pathway: Pathway;
  condition: string;
  echoSeverity: 'mild' | 'mild-moderate' | 'moderate';
  physician: string;
  lastEchoDate: string;
  daysSinceLastEcho: number;
  surveillanceIntervalDays: number;   // guideline-recommended interval
  nextSurveillanceDue: number;        // days from today (negative = overdue)
  progressionRiskPct: number;         // annual progression risk %
  comorbidities: string[];
  nyhaClass?: number;
  lvef?: number;
  rvsp?: number;
  gdmt?: boolean;
  atrial_fibrillation?: boolean;
  esrd?: boolean;
  recommendedAction: OpportunityAction;
  clinicalNote: string;
}

export const opportunityPatients: OpportunityPatient[] = [

  // ── TRICUSPID ─────────────────────────────────────────────────────────────
  {
    id: 'OTR-001',
    name: 'Patricia Yuen',
    age: 71,
    sex: 'F',
    mrn: '5510421',
    pathway: 'tricuspid',
    condition: 'Mild-Moderate Tricuspid Regurgitation',
    echoSeverity: 'mild-moderate',
    physician: 'Dr. James Patel',
    lastEchoDate: '2025-10-18',
    daysSinceLastEcho: 150,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: 30,
    progressionRiskPct: 1.9,
    comorbidities: ['Hypertension'],
    nyhaClass: 1,
    rvsp: 38,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Female sex — 1.6× higher progression risk (Khalique et al.). Surveillance echo due in 30 days; advance scheduling now prevents notification gap.',
  },
  {
    id: 'OTR-002',
    name: 'Harold Foster',
    age: 68,
    sex: 'M',
    mrn: '5512834',
    pathway: 'tricuspid',
    condition: 'Moderate Tricuspid Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. Amanda Torres',
    lastEchoDate: '2025-09-05',
    daysSinceLastEcho: 192,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: -12,
    progressionRiskPct: 4.2,
    comorbidities: ['Atrial Fibrillation', 'Hypertension'],
    nyhaClass: 2,
    rvsp: 44,
    atrial_fibrillation: true,
    recommendedAction: 'refer_for_discussion',
    clinicalNote: 'Moderate TR with elevated RVSP and AF — two independent progression predictors. Overdue for surveillance. Proactive structural heart discussion warranted before escalation to moderate-severe.',
  },
  {
    id: 'OTR-003',
    name: 'Beverly Osei',
    age: 74,
    sex: 'F',
    mrn: '5518002',
    pathway: 'tricuspid',
    condition: 'Mild Tricuspid Regurgitation',
    echoSeverity: 'mild',
    physician: 'Dr. Marcus Webb',
    lastEchoDate: '2025-11-10',
    daysSinceLastEcho: 126,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 239,
    progressionRiskPct: 0.3,
    comorbidities: ['Type 2 Diabetes', 'Obesity'],
    nyhaClass: 1,
    rvsp: 32,
    recommendedAction: 'annual_monitoring',
    clinicalNote: 'Mild TR with low progression risk. Annual surveillance echo per guideline. Female sex noted — platform flags for sex-equitable follow-up scheduling.',
  },
  {
    id: 'OTR-004',
    name: 'Richard Chang',
    age: 78,
    sex: 'M',
    mrn: '5519345',
    pathway: 'tricuspid',
    condition: 'Moderate Tricuspid Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. James Patel',
    lastEchoDate: '2025-07-22',
    daysSinceLastEcho: 238,
    surveillanceIntervalDays: 90,
    nextSurveillanceDue: -148,
    progressionRiskPct: 4.2,
    comorbidities: ['ESRD on Hemodialysis', 'Type 2 Diabetes', 'Hypertension'],
    nyhaClass: 2,
    rvsp: 46,
    esrd: true,
    recommendedAction: 'refer_for_discussion',
    clinicalNote: 'Moderate TR with ESRD — HR 3.34 for adverse outcomes (Salem et al.). 148 days overdue for 3-month surveillance. Urgent structural heart discussion recommended given rapid progression risk profile.',
  },
  {
    id: 'OTR-005',
    name: 'Dorothy Nakamura',
    age: 66,
    sex: 'F',
    mrn: '5520118',
    pathway: 'tricuspid',
    condition: 'Mild-Moderate Tricuspid Regurgitation',
    echoSeverity: 'mild-moderate',
    physician: 'Dr. Susan Park',
    lastEchoDate: '2025-09-28',
    daysSinceLastEcho: 169,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: 11,
    progressionRiskPct: 1.9,
    comorbidities: ['Hypertension', 'Hypothyroidism'],
    nyhaClass: 1,
    rvsp: 35,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Female sex — 1.6× elevated progression risk. Surveillance echo due in 11 days. Platform-initiated scheduling prevents the 20% follow-up echo gap observed in female TR patients (Khalique et al.).',
  },
  {
    id: 'OTR-006',
    name: 'William Santos',
    age: 72,
    sex: 'M',
    mrn: '5522044',
    pathway: 'tricuspid',
    condition: 'Moderate Tricuspid Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. Marcus Webb',
    lastEchoDate: '2025-09-15',
    daysSinceLastEcho: 182,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: -2,
    progressionRiskPct: 4.2,
    comorbidities: ['Heart Failure with Reduced Ejection Fraction', 'CKD Stage 2'],
    nyhaClass: 2,
    rvsp: 41,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Moderate TR with HFrEF — 4.2% annual progression risk. Surveillance echo 2 days overdue. Risk of progression to moderate-severe without timely monitoring.',
  },
  {
    id: 'OTR-007',
    name: 'Gloria Martin',
    age: 70,
    sex: 'F',
    mrn: '5523601',
    pathway: 'tricuspid',
    condition: 'Mild Tricuspid Regurgitation',
    echoSeverity: 'mild',
    physician: 'Dr. Amanda Torres',
    lastEchoDate: '2025-12-20',
    daysSinceLastEcho: 87,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 278,
    progressionRiskPct: 0.3,
    comorbidities: ['Paroxysmal Atrial Fibrillation'],
    nyhaClass: 1,
    rvsp: 28,
    atrial_fibrillation: true,
    recommendedAction: 'annual_monitoring',
    clinicalNote: 'Mild TR. AF noted as additional progression risk signal (Khalique). Annual monitoring schedule established. Platform ensures this patient is not lost to routine follow-up.',
  },

  // ── MITRAL ────────────────────────────────────────────────────────────────
  {
    id: 'OMR-001',
    name: 'Charles Brown',
    age: 69,
    sex: 'M',
    mrn: '5530091',
    pathway: 'mitral',
    condition: 'Moderate Secondary Mitral Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. James Patel',
    lastEchoDate: '2025-12-03',
    daysSinceLastEcho: 104,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 261,
    progressionRiskPct: 3.0,
    comorbidities: ['Heart Failure with Reduced Ejection Fraction', 'Hypertension'],
    nyhaClass: 2,
    lvef: 45,
    gdmt: true,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Secondary MR on GDMT — COAPT eligibility pathway developing. LVEF 45% is within trial criteria (20–50%). Annual surveillance to track LVESD and symptom burden. TEER discussion appropriate if MR progresses or symptoms worsen.',
  },
  {
    id: 'OMR-002',
    name: 'Sandra Kim',
    age: 65,
    sex: 'F',
    mrn: '5531447',
    pathway: 'mitral',
    condition: 'Moderate Primary Mitral Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. Susan Park',
    lastEchoDate: '2025-10-14',
    daysSinceLastEcho: 153,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 212,
    progressionRiskPct: 2.5,
    comorbidities: ['Hypertension'],
    nyhaClass: 1,
    lvef: 62,
    recommendedAction: 'annual_monitoring',
    clinicalNote: 'Moderate primary MR, asymptomatic. LVEF 62% — surgical threshold approaches when LVEF falls below 60% or LVESD exceeds 40mm. Annual echo to track LV dimensions; surgical referral triggered by objective thresholds.',
  },
  {
    id: 'OMR-003',
    name: 'Frank Rivera',
    age: 73,
    sex: 'M',
    mrn: '5533012',
    pathway: 'mitral',
    condition: 'Moderate Secondary Mitral Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. Marcus Webb',
    lastEchoDate: '2025-12-18',
    daysSinceLastEcho: 89,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: 91,
    progressionRiskPct: 3.5,
    comorbidities: ['Heart Failure with Reduced Ejection Fraction', 'Type 2 Diabetes', 'CKD Stage 3'],
    nyhaClass: 3,
    lvef: 38,
    gdmt: false,
    recommendedAction: 'initiate_gdmt',
    clinicalNote: 'Secondary MR with LVEF 38% — NOT on GDMT. Guideline-directed medical therapy is a prerequisite for TEER eligibility (COAPT criteria). GDMT initiation is the immediate next step in this patient\'s care pathway toward potential MitraClip candidacy.',
  },
  {
    id: 'OMR-004',
    name: 'Helen Thompson',
    age: 71,
    sex: 'F',
    mrn: '5534855',
    pathway: 'mitral',
    condition: 'Moderate Primary Mitral Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. Amanda Torres',
    lastEchoDate: '2025-10-02',
    daysSinceLastEcho: 165,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 200,
    progressionRiskPct: 2.8,
    comorbidities: ['Atrial Fibrillation', 'Hypertension'],
    nyhaClass: 2,
    lvef: 58,
    atrial_fibrillation: true,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Moderate primary MR with AF. AF associated with worse outcomes post-TEER. Surveillance echo to monitor LVEF trajectory (surgical referral if LVEF approaches 60% threshold or LVESD >40mm).',
  },
  {
    id: 'OMR-005',
    name: 'James Liu',
    age: 67,
    sex: 'M',
    mrn: '5536200',
    pathway: 'mitral',
    condition: 'Moderate Secondary Mitral Regurgitation',
    echoSeverity: 'moderate',
    physician: 'Dr. James Patel',
    lastEchoDate: '2025-11-28',
    daysSinceLastEcho: 109,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 256,
    progressionRiskPct: 3.0,
    comorbidities: ['Ischemic Cardiomyopathy', 'Hypertension', 'CKD Stage 2'],
    nyhaClass: 2,
    lvef: 42,
    gdmt: true,
    recommendedAction: 'optimize_gdmt',
    clinicalNote: 'Secondary MR on GDMT but suboptimal dosing documented. LVEF 42% within COAPT eligibility window. GDMT optimization may reduce functional MR burden. Dose titration + 6-month reassessment before TEER evaluation.',
  },

  // ── AORTIC ────────────────────────────────────────────────────────────────
  {
    id: 'OAS-001',
    name: 'Eleanor Price',
    age: 76,
    sex: 'F',
    mrn: '5540331',
    pathway: 'aortic',
    condition: 'Moderate Aortic Stenosis',
    echoSeverity: 'moderate',
    physician: 'Dr. Susan Park',
    lastEchoDate: '2025-09-12',
    daysSinceLastEcho: 186,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 179,
    progressionRiskPct: 32,
    comorbidities: ['Hypertension', 'Hyperlipidemia'],
    nyhaClass: 1,
    lvef: 58,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Moderate AS — 32% annual progression to severe (Salem et al.). O\'Hair algorithm identified this patient as lacking guideline-directed 6-month follow-up. Surveillance echo due in 179 days; proactive scheduling initiated now.',
  },
  {
    id: 'OAS-002',
    name: 'Raymond Costa',
    age: 74,
    sex: 'M',
    mrn: '5542018',
    pathway: 'aortic',
    condition: 'Moderate Aortic Stenosis',
    echoSeverity: 'moderate',
    physician: 'Dr. Marcus Webb',
    lastEchoDate: '2025-11-22',
    daysSinceLastEcho: 115,
    surveillanceIntervalDays: 180,
    nextSurveillanceDue: 65,
    progressionRiskPct: 32,
    comorbidities: ['ESRD on Hemodialysis', 'Type 2 Diabetes'],
    nyhaClass: 2,
    lvef: 55,
    esrd: true,
    recommendedAction: 'calcium_score_ct',
    clinicalNote: 'Moderate AS with ESRD — HR 3.34 for adverse outcomes (Salem et al.). CT calcium scoring will stratify rapid vs. slow progression trajectory. ESRD patients progress faster and may need earlier TAVR planning.',
  },
  {
    id: 'OAS-003',
    name: 'Margaret Bell',
    age: 72,
    sex: 'F',
    mrn: '5543780',
    pathway: 'aortic',
    condition: 'Mild Aortic Stenosis',
    echoSeverity: 'mild',
    physician: 'Dr. Amanda Torres',
    lastEchoDate: '2025-05-15',
    daysSinceLastEcho: 306,
    surveillanceIntervalDays: 730,
    nextSurveillanceDue: 424,
    progressionRiskPct: 8,
    comorbidities: ['Hypertension', 'Type 2 Diabetes'],
    nyhaClass: 1,
    lvef: 60,
    recommendedAction: 'annual_monitoring',
    clinicalNote: 'Mild AS. Biennial echo per ACC/AHA guidelines. O\'Hair algorithm maintains tracking — patient will not fall through the cracks between echo cycles.',
  },
  {
    id: 'OAS-004',
    name: 'Thomas Ward',
    age: 69,
    sex: 'M',
    mrn: '5545122',
    pathway: 'aortic',
    condition: 'Moderate Aortic Stenosis',
    echoSeverity: 'moderate',
    physician: 'Dr. James Patel',
    lastEchoDate: '2025-10-30',
    daysSinceLastEcho: 138,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 227,
    progressionRiskPct: 32,
    comorbidities: ['Atrial Fibrillation', 'CKD Stage 2'],
    nyhaClass: 1,
    lvef: 60,
    atrial_fibrillation: true,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Moderate AS with AF — HR 3.29 for adverse outcomes (Salem et al.). Moderate AS carries equivalent adverse outcome risk as severe AS (OR 0.84, p=0.296). Annual echo plus AF rhythm management coordination.',
  },
  {
    id: 'OAS-005',
    name: 'Catherine Burke',
    age: 77,
    sex: 'F',
    mrn: '5546890',
    pathway: 'aortic',
    condition: 'Moderate Aortic Stenosis',
    echoSeverity: 'moderate',
    physician: 'Dr. Susan Park',
    lastEchoDate: '2025-10-08',
    daysSinceLastEcho: 159,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 206,
    progressionRiskPct: 32,
    comorbidities: ['Hypertension', 'Hypothyroidism'],
    nyhaClass: 1,
    lvef: 52,
    recommendedAction: 'schedule_surveillance_echo',
    clinicalNote: 'Moderate AS. LVEF 52% — borderline range. Salem et al. identified LVEF <50% as OR 2.42 for AS progression. Close surveillance warranted; 1-year echo window approaching.',
  },
  {
    id: 'OAS-006',
    name: 'Robert Ellis',
    age: 80,
    sex: 'M',
    mrn: '5548033',
    pathway: 'aortic',
    condition: 'Mild-Moderate Aortic Stenosis',
    echoSeverity: 'mild-moderate',
    physician: 'Dr. Marcus Webb',
    lastEchoDate: '2026-01-15',
    daysSinceLastEcho: 60,
    surveillanceIntervalDays: 365,
    nextSurveillanceDue: 305,
    progressionRiskPct: 15,
    comorbidities: ['Prior CABG', 'Hypertension', 'CKD Stage 2'],
    nyhaClass: 1,
    lvef: 57,
    recommendedAction: 'calcium_score_ct',
    clinicalNote: 'Mild-moderate AS with prior CABG. CT calcium scoring recommended to stratify progression risk — high calcium burden predicts more rapid progression. Age >65 is OR 2.50 for progression (Salem et al.).',
  },
];

/** Estimated full addressable population at EMG (based on published prevalence data) */
export const addressablePopulation = {
  tricuspid: {
    activeSevere:       7,
    opportunityPool:    7,
    estimatedInPanel:   290,
    prevalenceBasis:    'TR prevalence ~1.6M US adults; moderate+ = ~0.8% of patients >60',
  },
  mitral: {
    activeSevere:       5,
    opportunityPool:    5,
    estimatedInPanel:   310,
    prevalenceBasis:    'MR prevalence ~3.7M US adults; moderate+ = ~1.0% of patients >60',
  },
  aortic: {
    activeSevere:       3,
    opportunityPool:    6,
    estimatedInPanel:   340,
    prevalenceBasis:    'AS prevalence 2–5% of adults >65; moderate = largest unaddressed tier',
  },
};
