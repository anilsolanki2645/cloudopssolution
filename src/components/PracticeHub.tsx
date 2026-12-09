import { useState } from 'react';
import { Activity, AlertTriangle, Award, Bug, Clock, Cpu, DollarSign, Sparkles } from 'lucide-react';
import { ArchitectureSimulator } from './ArchitectureSimulator';
import { IncidentSimulator } from './IncidentSimulator';
import { FinopsCalculator } from './FinopsCalculator';
import { MockInterviewSimulator } from './MockInterviewSimulator';
import { BugHunterSimulator } from './BugHunterSimulator';
import { CronBuilderTool } from './CronBuilderTool';
import { ApacheMonitorSimulator } from './ApacheMonitorSimulator';

export type PracticeToolId =
  | 'architecture'
  | 'incidents'
  | 'finops'
  | 'mock-interview'
  | 'bug-hunter'
  | 'cron'
  | 'apache-ep001';

interface PracticeHubProps {
  onAwardXp: (key: string, xp: number) => void;
  solvedItems: Record<string, boolean>;
  onOpenTutorial?: (tutorialId: string) => void;
}

export function PracticeHub({ onAwardXp, solvedItems, onOpenTutorial }: PracticeHubProps) {
  const [activeTool, setActiveTool] = useState<PracticeToolId>('architecture');

  return (
    <main className="container">
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <div className="section-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} /> Interactive Practice Arena
          </div>
          <h1 style={{ fontSize: '2rem', margin: '0.25rem 0 0.4rem' }}>
            Cloud &amp; Data Engineering Simulators
          </h1>
          <p className="section-sub">
            Design real-world architectures, diagnose outages, estimate FinOps savings, and practice timed mock interviews.
          </p>
        </div>
      </div>

      <div className="track-tabs" style={{ marginBottom: '1.5rem' }}>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'architecture' ? 'active' : ''}`}
          onClick={() => setActiveTool('architecture')}
        >
          <Cpu size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          1. Build the Pipeline
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'incidents' ? 'active' : ''}`}
          onClick={() => setActiveTool('incidents')}
        >
          <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          2. On-Call War Room
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'finops' ? 'active' : ''}`}
          onClick={() => setActiveTool('finops')}
        >
          <DollarSign size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          3. FinOps Cost Calculator
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'mock-interview' ? 'active' : ''}`}
          onClick={() => setActiveTool('mock-interview')}
        >
          <Award size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          4. Timed Mock Interview
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'bug-hunter' ? 'active' : ''}`}
          onClick={() => setActiveTool('bug-hunter')}
        >
          <Bug size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          5. Bug Hunter
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'cron' ? 'active' : ''}`}
          onClick={() => setActiveTool('cron')}
        >
          <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          6. Cron Explainer
        </button>
        <button
          type="button"
          className={`track-tab-btn ${activeTool === 'apache-ep001' ? 'active' : ''}`}
          onClick={() => setActiveTool('apache-ep001')}
        >
          <Activity size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          7. Ep. 001: CloudWatch Sim
        </button>
      </div>

      {activeTool === 'architecture' && (
        <ArchitectureSimulator
          solvedIds={solvedItems}
          onSolved={(id) => onAwardXp(id, 25)}
        />
      )}

      {activeTool === 'incidents' && (
        <IncidentSimulator
          solvedIds={solvedItems}
          onSolved={(id) => onAwardXp(id, 25)}
        />
      )}

      {activeTool === 'finops' && (
        <FinopsCalculator
          solvedIds={solvedItems}
          onComplete={(id) => onAwardXp(id, 15)}
        />
      )}

      {activeTool === 'mock-interview' && (
        <MockInterviewSimulator
          solvedIds={solvedItems}
          onPass={(id) => onAwardXp(id, 30)}
        />
      )}

      {activeTool === 'bug-hunter' && (
        <BugHunterSimulator
          solvedIds={solvedItems}
          onSolved={(id) => onAwardXp(id, 20)}
        />
      )}

      {activeTool === 'cron' && <CronBuilderTool />}

      {activeTool === 'apache-ep001' && (
        <ApacheMonitorSimulator
          solvedIds={solvedItems}
          onSolved={(id) => onAwardXp(id, 25)}
          onOpenCaseStudy={
            onOpenTutorial
              ? () => onOpenTutorial('aws-ep001-apache2-cloudwatch-sns')
              : undefined
          }
        />
      )}
    </main>
  );
}
