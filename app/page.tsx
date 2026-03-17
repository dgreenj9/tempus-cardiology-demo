'use client';

import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Queue from './components/Queue';
import Pipeline from './components/Pipeline';
import OutcomeAttribution from './components/OutcomeAttribution';
import OpportunityPipeline from './components/OpportunityPipeline';

export default function Home() {
  const [active, setActive] = useState('overview');
  const [queuePatientId, setQueuePatientId] = useState<string | null>(null);

  function navigate(tab: string, patientId?: string) {
    setActive(tab);
    if (patientId) setQueuePatientId(patientId);
  }

  return (
    <div style={{ display: 'flex', background: 'var(--background)' }}>
      <Sidebar active={active} onChange={setActive} />
      <main style={{ flex: 1 }}>
        {active === 'overview'    && <Dashboard onNavigate={navigate} />}
        {active === 'queue'       && <Queue initialPatientId={queuePatientId} />}
        {active === 'opportunity' && <OpportunityPipeline onNavigate={navigate} />}
        {active === 'pipeline'    && <Pipeline onNavigate={navigate} />}
        {active === 'outcomes'    && <OutcomeAttribution onNavigate={navigate} />}
      </main>
    </div>
  );
}
