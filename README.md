# Tempus Next Cardiology — Care Gap Acceleration Demo

An interactive product concept demo: an AI-powered platform that finds, prioritizes, and closes structural heart disease care gaps for a health system cardiology service line.

![Program overview dashboard](docs/overview.jpg)

> **Disclaimer** — This is an independent, unaffiliated product concept built for demonstration and portfolio purposes. It is not a Tempus AI product and is not endorsed by or associated with Tempus AI, Inc. All patient data is synthetic. Nothing here is medical advice or a clinical tool.

## The problem it demonstrates

Health systems already have the diagnostic signal — echocardiograms get read, severity gets coded — but patients with severe valve disease still slip through: notifications get declined by referring physicians, lost to follow-up, or never acted on. This demo imagines the layer that sits on top of an echo-based identification engine and answers the operational question: *"we found them — now what?"*

It follows a fictional "Example Medical Group" (EMG) whose care-gap closure rates trail all-site benchmarks across three structural heart pathways: **aortic stenosis, mitral regurgitation, and tricuspid regurgitation**.

## What's in the demo

Five views, navigable from the sidebar:

| View | What it shows |
|---|---|
| **Overview** | Program-level scorecard: urgent actions, per-pathway performance vs. benchmark, primary bottleneck diagnosis for each pathway, GDMT platform KPI |
| **Patient Queue** | Physician-review worklist. Each patient gets a full dossier: identification provenance (echo → severity → risk stratification → device eligibility → notification), literature-cited risk factors with hazard ratios, GDMT 4-pillar status, and TAVR/SAVR/TEER eligibility |
| **Opportunity Pipeline** | The upstream expansion argument: mild and moderate disease surveillance as the higher-ROI pipeline, before patients become severe |
| **Pipeline** | Referral orchestration and decline re-routing — what happens when a referring physician says no (unfamiliarity, frailty concern, "not severe enough"), and how each decline reason gets a different re-engagement play |
| **Outcomes** | Attribution view: closures, time-to-treatment, and program value traced back to platform actions |

Every button is live — agent-action modals simulate surveillance enrollment, e-consults, GDMT optimization, and patient re-engagement.

![Patient queue with clinical dossier](docs/patient-detail.jpg)

## Clinical grounding

The synthetic cohort and UI copy are built around real clinical scaffolding:

- **GDMT tracking** uses the four HF pillars (ARNI/ACEi/ARB, beta-blocker, MRA, SGLT2i) with representative agents, plus a "not indicated" state (e.g., no proven GDMT alters aortic stenosis progression — risk-factor optimization per ACC/AHA instead).
- **Risk factors** carry hazard ratios with confidence intervals and citations (AF HR 3.29, LVEF <50% HR 2.42, age >65 HR 2.5 in AS progression).
- **Device eligibility** reflects the current landscape: TAVR first-line at advanced age (Evolut Low Risk / PARTNER 3), SAVR ACC/AHA Class I, TEER per COAPT for secondary MR on maximally tolerated GDMT.
- **Decline taxonomy** mirrors the real reasons referrals die: option unfamiliarity, perceived frailty, "moderate" false reassurance, competing priorities, external cardiologist.

## Stack

- **Next.js 16** (App Router, static export — no server or API needed)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**, **Recharts**, **lucide-react**
- All state is client-side; the entire "backend" is a typed synthetic dataset in [`app/data/patients.ts`](app/data/patients.ts)

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

`npm run build` produces a fully static site — deployable to any static host.

## Project structure

```
app/
├── page.tsx                 # Tab router (Overview / Queue / Opportunity / Pipeline / Outcomes)
├── layout.tsx               # Metadata + global styles
├── data/
│   └── patients.ts          # Typed synthetic cohort: pathways, GDMT pillars, decline reasons
└── components/
    ├── Dashboard.tsx        # Program overview scorecard
    ├── Queue.tsx            # Patient worklist + clinical dossier
    ├── OpportunityPipeline.tsx  # Mild/moderate upstream expansion
    ├── Pipeline.tsx         # Referral orchestration
    ├── OutcomeAttribution.tsx   # Outcomes + attribution
    ├── AgentActionModal.tsx # Simulated agent actions (surveillance, consult, GDMT, re-engage)
    ├── DeclineReRouting.tsx # Decline-reason → re-engagement strategy
    ├── GdmtPanel.tsx        # 4-pillar GDMT status
    ├── IdentificationFlow.tsx / PatientFlowDiagram.tsx / ClinicalDecisionSupport.tsx
    └── Sidebar.tsx, Card.tsx, Badge.tsx, ValveIcon.tsx, ReferralOrchestration.tsx, ReEngagement.tsx
```

## Author

**Daniel J. Green** — PT, DPT · MBA candidate, Chicago Booth · applied AI in healthcare
[danielj.green](https://danielj.green)

## License

Code is MIT licensed (see [LICENSE](LICENSE)). The Tempus name and mark belong to Tempus AI, Inc. and are used here solely in a nominative, illustrative capacity within an unaffiliated concept demo.
