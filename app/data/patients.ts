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
  gdmt?: boolean;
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
