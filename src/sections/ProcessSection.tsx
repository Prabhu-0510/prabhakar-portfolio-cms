import React, { useRef, useState } from 'react';
import {
  GitFork,
  Search,
  BookOpen,
  AlertTriangle,
  Layers,
  Sliders,
  Code2,
  FlaskConical,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Clock,
  Compass,
} from 'lucide-react';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';

interface LifecycleStage {
  number: string;
  title: string;
  shortDesc: string;
  methodology: string;
  deliverables: string[];
  icon: React.ElementType;
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    number: '01',
    title: 'Problem',
    shortDesc: 'Identify practical friction and domain requirements.',
    methodology:
      'Start from concrete real-world pain points—such as manual news categorization volume, multi-layer web state defects, or institutional timetable clashes—before writing code.',
    deliverables: ['Problem Scope', 'User Friction Points'],
    icon: Search,
  },
  {
    number: '02',
    title: 'Research',
    shortDesc: 'Study literature, existing tools, and technical baselines.',
    methodology:
      'Review peer-reviewed literature and production patterns (such as 1 base + 5 reference papers for ATEST Academic Studio, or classical vs. deep NLP models for NEWSCAT).',
    deliverables: ['Literature Review', 'Baseline Benchmarks'],
    icon: BookOpen,
  },
  {
    number: '03',
    title: 'Research Gap',
    shortDesc: 'Isolate where existing approaches fall short.',
    methodology:
      'Identify unresolved constraints—such as balancing classical vs. neural text classifiers, preserving institutional timetable templates, or eliminating continuous RF battery drain.',
    deliverables: ['Gap Analysis', 'Constraint Definition'],
    icon: AlertTriangle,
  },
  {
    number: '04',
    title: 'Architecture',
    shortDesc: 'Structure components, data schemas, and interfaces.',
    methodology:
      'Design modular React.js component hierarchies, relational MySQL/PostgreSQL data models, preprocessing pipelines, and clear system boundaries.',
    deliverables: ['Schema Design', 'Modular Component Map'],
    icon: Layers,
  },
  {
    number: '05',
    title: 'Algorithm Selection',
    shortDesc: 'Choose suitable models, heuristics, or scheduling rules.',
    methodology:
      'Match algorithms to constraints—evaluating Naive Bayes, Random Forest, XGBoost, DNN, and Bi-LSTM in NEWSCAT, or constraint checking and candidate evaluation in ATEST.',
    deliverables: ['Model / Solver Fit', 'Constraint Rules'],
    icon: Sliders,
  },
  {
    number: '06',
    title: 'Development',
    shortDesc: 'Build working frontend, backend, and ML/scheduling modules.',
    methodology:
      'Implement clean, maintainable code across React.js interfaces, backend database integration, Python ML training pipelines, and Streamlit diagnostic tools.',
    deliverables: ['Working Implementation', 'Data Integration'],
    icon: Code2,
  },
  {
    number: '07',
    title: 'Testing',
    shortDesc: 'Verify responsiveness, edge cases, and integration behavior.',
    methodology:
      'Debug frontend-to-database state synchronization, test layouts across desktop, tablet, and mobile viewports, and verify constraint/clash checks.',
    deliverables: ['Cross-Viewport Checks', 'Layer Debugging'],
    icon: FlaskConical,
  },
  {
    number: '08',
    title: 'Validation',
    shortDesc: 'Measure outputs against real metrics without false claims.',
    methodology:
      'Evaluate completed systems using genuine metrics (accuracy, precision, recall, F1 in NEWSCAT/GradTwin) while keeping unvalidated prototypes clearly labeled as ongoing.',
    deliverables: ['Metric Verification', 'Honest Status Tracking'],
    icon: CheckCircle2,
  },
  {
    number: '09',
    title: 'Improvement',
    shortDesc: 'Refine usability, code quality, and future scope.',
    methodology:
      'Iterate on maintainability, reduce unnecessary complexity, document lessons in Engineering Notes, and plan clear next-phase extensions.',
    deliverables: ['Iterative Refinement', 'Scoped Future Roadmap'],
    icon: RefreshCw,
  },
];

export const ProcessSection: React.FC = () => {
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.process-mask-reveal',
        { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'clipPath,transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section id="process" ref={sectionRef} className="relative border-b border-surface-border/40">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-[700px] rounded-full bg-accent-secondary/5 blur-[130px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <GitFork className="h-3.5 w-3.5 text-accent-secondary" />
            <span>06 // Engineering Lifecycle</span>
          </div>
          <h2 className="section-title">From Idea to Working Product</h2>
          <p className="section-description">
            A structured 9-stage engineering lifecycle—Problem &rarr; Research &rarr; Research Gap
            &rarr; Architecture &rarr; Algorithm Selection &rarr; Development &rarr; Testing &rarr;
            Validation &rarr; Improvement—with transparent separation of completed, ongoing, and
            proposed work.
          </p>
        </div>

        {/* Genuine Work Status Classification Matrix */}
        <div className="process-mask-reveal mb-10 grid grid-cols-1 gap-4 md:grid-cols-3 font-mono text-xs">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2 font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>COMPLETED WORK</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
              NEWSCAT (Best Project Award – B.Tech), GradTwin ML Classification, EntryKode Movie
              Review Portal, Pearl Thoughts Portfolio UI, and Class 10 / 12 / Diploma / B.Tech.
            </p>
          </div>

          <div className="rounded-xl border border-accent-secondary/35 bg-accent-secondary/5 p-4">
            <div className="flex items-center gap-2 font-semibold text-accent-secondary">
              <Clock className="h-4 w-4" />
              <span>ONGOING WORK</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
              M.E. Computer Science &amp; Engineering (2026–2028) and ATEST Academic Studio
              (implementation ongoing; experiments and validation not yet completed).
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <Compass className="h-4 w-4" />
              <span>PROPOSED &amp; R&amp;D CONCEPTS</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
              Wake-on-Radio Smart Key Fob (Hardware R&amp;D Proposal) and EIOS — Engineering
              Intelligence Operating System (Research Concept under VISWASHIBΛ LΛBS).
            </p>
          </div>
        </div>

        {/* Desktop Interactive 9-Stage Stepper */}
        <div className="hidden lg:block">
          <div className="mb-6 grid grid-cols-9 gap-2">
            {LIFECYCLE_STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIndex;
              const IconComp = stage.icon;
              return (
                <button
                  key={stage.number}
                  type="button"
                  onClick={() => setActiveStageIndex(idx)}
                  className={`flex flex-col items-center rounded-xl border p-3 text-center transition-all cursor-pointer ${
                    isActive
                      ? 'border-accent-secondary bg-accent-secondary/10 shadow-glow-cyan'
                      : 'border-surface-border bg-surface hover:border-accent-primary/50'
                  }`}
                >
                  <IconComp
                    className={`h-4 w-4 ${
                      isActive ? 'text-accent-secondary' : 'text-text-muted'
                    }`}
                  />
                  <span
                    className={`mt-2 font-mono text-[10px] font-bold ${
                      isActive ? 'text-accent-secondary' : 'text-text-muted'
                    }`}
                  >
                    {stage.number}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-semibold leading-tight ${
                      isActive ? 'text-text-primary' : 'text-text-secondary'
                    }`}
                  >
                    {stage.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Focused Stage Detail Panel */}
          <div className="relative overflow-hidden rounded-2xl border border-surface-border/80 bg-surface p-7 shadow-card">
            <div className="grid grid-cols-12 gap-8 items-center">
              <div className="col-span-8 space-y-3.5">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="rounded bg-accent-primary/20 px-2.5 py-1 font-bold text-accent-primary">
                    STAGE {LIFECYCLE_STAGES[activeStageIndex].number}
                  </span>
                  <span className="text-text-muted">//</span>
                  <span className="text-accent-secondary font-medium">
                    {LIFECYCLE_STAGES[activeStageIndex].shortDesc}
                  </span>
                </div>

                <h3 className="font-heading text-2xl font-bold text-text-primary">
                  {LIFECYCLE_STAGES[activeStageIndex].title}
                </h3>

                <p className="text-sm leading-relaxed text-text-secondary">
                  {LIFECYCLE_STAGES[activeStageIndex].methodology}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {LIFECYCLE_STAGES[activeStageIndex].deliverables.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded border border-surface-border bg-surface-muted px-2.5 py-1 font-mono text-xs text-text-primary"
                    >
                      <CheckCircle2 className="h-3 w-3 text-accent-secondary" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="col-span-4 border-l border-surface-border/60 pl-6 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-[11px] text-text-muted pb-1">
                  <span>LIFECYCLE FLOW</span>
                  <span className="text-accent-secondary">{activeStageIndex + 1} / 9</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={activeStageIndex === 0}
                    onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                    className="btn-secondary flex-1 py-2 text-[11px] disabled:opacity-40 cursor-pointer"
                  >
                    Prev Stage
                  </button>
                  <button
                    type="button"
                    disabled={activeStageIndex === LIFECYCLE_STAGES.length - 1}
                    onClick={() =>
                      setActiveStageIndex((i) => Math.min(LIFECYCLE_STAGES.length - 1, i + 1))
                    }
                    className="btn-primary flex-1 py-2 text-[11px] disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Grid */}
        <div className="lg:hidden grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LIFECYCLE_STAGES.map((stage) => {
            const IconComp = stage.icon;
            return (
              <div
                key={stage.number}
                className="rounded-xl border border-surface-border/80 bg-surface p-4"
              >
                <div className="flex items-center justify-between border-b border-surface-border/60 pb-2 font-mono text-xs">
                  <span className="font-bold text-accent-secondary">
                    {stage.number} // {stage.title}
                  </span>
                  <IconComp className="h-4 w-4 text-accent-primary" />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-text-secondary">
                  {stage.methodology}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
