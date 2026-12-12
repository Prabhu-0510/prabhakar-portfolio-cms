import React, { useRef, useState } from 'react';
import {
  Cpu,
  Code2,
  Globe,
  Database,
  BrainCircuit,
  Wrench,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Terminal,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { SkillsConstellation } from '@/three/SkillsConstellation';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';

// Category descriptions and practical contexts
const CATEGORY_META: Record<
  string,
  {
    icon: React.ElementType;
    badge: string;
    description: string;
    practicalUsage: string;
    deliverables: string[];
  }
> = {
  'Programming Languages': {
    icon: Code2,
    badge: 'Core Syntax & Logic',
    description:
      'Foundational programming competencies applied in systems design, algorithms, algorithmic automation, and backend architectures.',
    practicalUsage:
      'Python for deep learning, NLP tokenization, and automation pipelines; Java for structured object-oriented software engineering; JavaScript for interactive web systems.',
    deliverables: [
      'Automated Python classification frameworks',
      'Modular object-oriented Java modules',
      'Asynchronous JavaScript client scripting',
    ],
  },
  'Web Technologies': {
    icon: Globe,
    badge: 'Frontend & Interactive Runtimes',
    description:
      'Responsive, component-driven UI architectures and rapid ML application deployment interfaces.',
    practicalUsage:
      'React.js for scalable component trees, state synchronicity, and fluid user interactions; Streamlit for interactive real-time ML diagnostic portals; semantic HTML and CSS for accessible layout engineering.',
    deliverables: [
      'Interactive Streamlit model diagnostic web apps',
      'Production-tested React.js UI ecosystems',
      'Fluid cross-device responsive web layouts',
    ],
  },
  Database: {
    icon: Database,
    badge: 'Data Persistence & Modeling',
    description:
      'Relational database architecture, normalized schema design, query optimization, and transaction integrity.',
    practicalUsage:
      'MySQL schema definition, relational indexing, and API persistence pipelines developed for dynamic applications like the Movie Review Portal.',
    deliverables: [
      'Relational schemas and foreign-key constraints',
      'Optimized SQL queries for user review datasets',
      'Persistent data integration pipelines',
    ],
  },
  'Machine Learning & AI': {
    icon: BrainCircuit,
    badge: 'Deep Learning & Predictive Systems',
    description:
      'End-to-end artificial intelligence workflows encompassing feature extraction, classification modeling, and comparative performance analysis.',
    practicalUsage:
      'Developing hybrid NLP architectures (Bi-LSTM, DNN, XGBoost, Random Forest, Naive Bayes); engineering text preprocessing and multi-class evaluation matrices at GradTwin.',
    deliverables: [
      'Hybrid news classification frameworks',
      'Bi-LSTM & Deep Neural Network pipelines',
      'F1 / Precision / Recall confusion matrix benchmarks',
      'Data preprocessing & feature extraction pipelines',
    ],
  },
  'Libraries & Tools': {
    icon: Wrench,
    badge: 'Data Science & Scientific Stack',
    description:
      'Specialized computational, NLP, deep learning, and data visualization libraries.',
    practicalUsage:
      'TensorFlow for deep neural network training; Scikit-learn for ensemble classifiers; NLTK for natural language processing; NumPy & Pandas for high-speed matrix manipulations; Plotly for interactive diagnostic telemetry.',
    deliverables: [
      'TensorFlow & Scikit-learn model graphs',
      'NLTK tokenization & lemmatization routines',
      'Interactive Plotly ROC/AUC curves & charts',
    ],
  },
};

export const SkillsSection: React.FC = () => {
  const { skillCategories } = portfolioData;
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const activeCategory = skillCategories[activeCategoryIndex] || skillCategories[0];
  const [selectedSkill, setSelectedSkill] = useState<string>(activeCategory.skills[0]?.name || '');
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.skills-scale-reveal',
        { scale: 0.92, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'back.out(1.2)',
          clearProps: 'transform,opacity',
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

  const meta = CATEGORY_META[activeCategory.category] || {
    icon: Cpu,
    badge: 'Core Competency',
    description: 'Technical competencies applied across engineering projects.',
    practicalUsage: 'Applied in web systems and machine learning workflows.',
    deliverables: ['Production codebases', 'Validated models'],
  };

  const handleCategoryChange = (index: number) => {
    setActiveCategoryIndex(index);
    if (skillCategories[index]?.skills[0]) {
      setSelectedSkill(skillCategories[index].skills[0].name);
    }
  };

  return (
    <section id="skills" ref={sectionRef} className="relative border-b border-surface-border/40">
      {/* Background glow wrapper - clipped */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/3 right-10 h-80 w-80 rounded-full bg-accent-secondary/5 blur-[100px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <Cpu className="h-3.5 w-3.5 text-accent-secondary" />
            <span>05 // Technical Capabilities</span>
          </div>
          <h2 className="section-title">The Stack in Practice</h2>
          <p className="section-description">
            Exact technologies, machine learning classifiers, and engineering tooling utilized in
            production frameworks, research architectures, and full-stack applications.
          </p>
        </div>

        {/* Category Navigation Pills */}
        <div
          role="tablist"
          aria-label="Skill Categories"
          className="skills-scale-reveal no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto border-b border-surface-border/60 pb-4"
        >
          {skillCategories.map((cat, idx) => {
            const isActive = idx === activeCategoryIndex;
            const IconComponent = CATEGORY_META[cat.category]?.icon || Cpu;

            return (
              <button
                key={cat.category}
                role="tab"
                id={`skill-tab-${idx}`}
                aria-selected={isActive}
                aria-controls={`skill-tabpanel-${idx}`}
                onClick={() => handleCategoryChange(idx)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'border border-accent-secondary/50 bg-accent-secondary/10 text-accent-secondary font-semibold shadow-glow-cyan'
                    : 'border border-surface-border bg-surface-card/60 text-text-secondary hover:border-surface-border/80 hover:text-text-primary'
                }`}
              >
                <IconComponent className="h-3.5 w-3.5" />
                <span>{cat.category}</span>
                <span className="ml-1 rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] text-text-muted">
                  {cat.skills.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Content: Split Grid with 3D Constellation & Technical Explanatory Panel */}
        <div
          id={`skill-tabpanel-${activeCategoryIndex}`}
          role="tabpanel"
          aria-labelledby={`skill-tab-${activeCategoryIndex}`}
          className="skills-scale-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
        >
          {/* Left: 3D Procedural Constellation on desktop, clean skill list on mobile */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-surface-border/80 bg-surface-card p-6">
              {/* Constellation header */}
              <div className="flex items-center justify-between border-b border-surface-border/60 pb-3 font-mono text-xs">
                <span className="flex items-center gap-2 text-text-primary font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-accent-primary" />
                  {activeCategory.category}
                </span>
                <span className="rounded bg-accent-primary/10 px-2 py-0.5 text-[10px] text-accent-primary">
                  Interactive Network
                </span>
              </div>

              {/* 3D Constellation Canvas (Desktop & tablet) */}
              <div className="hidden sm:block h-[340px] w-full">
                <SkillsConstellation
                  categoryName={activeCategory.category}
                  skills={activeCategory.skills}
                  onSelectSkill={(name) => setSelectedSkill(name)}
                  selectedSkill={selectedSkill}
                />
              </div>

              {/* Mobile / Screen-Reader Accessible Skill Node Grid */}
              <div className="mt-4 sm:hidden">
                <div className="grid grid-cols-2 gap-2">
                  {activeCategory.skills.map((skill) => {
                    const isSelected = selectedSkill === skill.name;
                    return (
                      <button
                        key={skill.name}
                        onClick={() => setSelectedSkill(skill.name)}
                        className={`flex items-center justify-between rounded border p-2.5 text-left font-mono text-xs transition-colors ${
                          isSelected
                            ? 'border-accent-secondary bg-accent-secondary/15 text-accent-secondary font-semibold'
                            : 'border-surface-border/70 bg-surface-muted/60 text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        <span className="truncate">{skill.name}</span>
                        {skill.highlight && (
                          <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick skill chip selector row under 3D canvas */}
              <div className="mt-4 hidden sm:flex flex-wrap gap-1.5 border-t border-surface-border/50 pt-3">
                {activeCategory.skills.map((skill) => {
                  const isSelected = selectedSkill === skill.name;
                  return (
                    <button
                      key={skill.name}
                      onClick={() => setSelectedSkill(skill.name)}
                      className={`rounded px-2 py-1 font-mono text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-accent-secondary bg-accent-secondary/20 text-accent-secondary font-semibold'
                          : skill.highlight
                          ? 'border border-accent-primary/40 bg-surface-muted text-text-primary hover:border-accent-primary'
                          : 'border border-surface-border bg-surface-muted/50 text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {skill.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Explanatory Context Panel */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-xl border border-surface-border/80 bg-surface-card p-6 sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs text-accent-secondary">
                <Terminal className="h-4 w-4" />
                <span>{meta.badge}</span>
              </div>

              <h3 className="mt-3 font-heading text-xl font-bold text-text-primary sm:text-2xl">
                {activeCategory.category}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {meta.description}
              </p>

              {/* In Practice Context Box */}
              <div className="mt-6 rounded-lg border border-accent-primary/30 bg-accent-primary/5 p-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-primary">
                  Engineering Application
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-text-primary">
                  {meta.practicalUsage}
                </p>
              </div>

              {/* Verified Deliverables */}
              <div className="mt-6 space-y-2.5">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Technical Deliverables
                </span>
                <ul className="space-y-2">
                  {meta.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-text-secondary">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-secondary mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Active Selected Skill Detail Callout */}
              {selectedSkill && (
                <div className="mt-6 flex items-center justify-between rounded border border-surface-border/70 bg-surface-muted/60 p-3 font-mono text-xs">
                  <span className="text-text-muted">Selected Skill Node:</span>
                  <span className="flex items-center gap-1.5 font-semibold text-accent-secondary">
                    {selectedSkill}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Global Summary Matrix Across All 5 Categories */}
        <div className="mt-12 rounded-xl border border-surface-border/60 bg-surface-card/40 p-6">
          <div className="mb-4 flex items-center justify-between font-mono text-xs text-text-muted">
            <span>Stack Overview // 5 Core Disciplines</span>
            <span className="text-accent-secondary">Complete Matrix</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {skillCategories.map((cat, idx) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => handleCategoryChange(idx)}
                className={`group text-left cursor-pointer rounded-lg border p-3.5 transition-all ${
                  idx === activeCategoryIndex
                    ? 'border-accent-secondary/60 bg-accent-secondary/5'
                    : 'border-surface-border/50 bg-surface hover:border-surface-border'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-text-primary">
                  <span className="truncate">{cat.category}</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {cat.skills.length}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {cat.skills.slice(0, 3).map((s) => (
                    <span
                      key={s.name}
                      className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-text-secondary"
                    >
                      {s.name}
                    </span>
                  ))}
                  {cat.skills.length > 3 && (
                    <span className="font-mono text-[10px] text-text-muted">
                      +{cat.skills.length - 3}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
