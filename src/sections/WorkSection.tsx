import React, { useRef, useState } from 'react';
import {
  FolderKanban,
  Layers,
  Sparkles,
  Cpu,
  Layout,
  Activity,
  CheckCircle2,
  Terminal,
  ArrowRight,
  ExternalLink,
  Award,
  Eye,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { ProjectItem, ViewableDocumentGroup } from '@/types/portfolio';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

export const WorkSection: React.FC = () => {
  const { projects } = portfolioData;
  const featuredProject = projects.find((p) => p.featured) || projects[0];
  const gridProjects = projects.filter((p) => p.id !== featuredProject.id);
  const sectionRef = useRef<HTMLElement>(null);

  const [activeFilter, setActiveFilter] = useState<'all' | 'ml' | 'web'>('all');
  const [selectedAwardDoc, setSelectedAwardDoc] =
    useState<ViewableDocumentGroup | null>(null);
  const { getDocsForTarget, getDocsByCategory } = usePortfolioDocuments();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.work-horizontal-reveal',
        { x: -34, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const filteredGrid = gridProjects.filter((project) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'ml') {
      return (
        project.tags.includes('Python') ||
        project.category?.toLowerCase().includes('machine learning')
      );
    }
    if (activeFilter === 'web') {
      return (
        project.tags.includes('React.js') ||
        project.category?.toLowerCase().includes('web')
      );
    }
    return true;
  });

  const handleViewAwardCertificate = () => {
    const cmsProjectDocs = [
      ...getDocsForTarget(`project:${featuredProject.id}`),
      ...getDocsByCategory(['Project reports']),
    ];
    const baseDocs = featuredProject.award ? [featuredProject.award.certificateDoc] : [];
    const docs = cmsProjectDocs.length > 0 ? cmsProjectDocs : baseDocs;
    if (docs.length === 0) return;
    setSelectedAwardDoc({
      id: featuredProject.id,
      groupLabel: 'Project Award & Reports',
      title: featuredProject.award?.title || featuredProject.title,
      subtitle: featuredProject.award?.context || featuredProject.tagline,
      documents: docs,
    });
  };

  return (
    <section id="work" ref={sectionRef} className="relative border-b border-surface-border/40">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-96 w-[700px] rounded-full bg-accent-primary/5 blur-[120px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <FolderKanban className="h-3.5 w-3.5 text-accent-secondary" />
            <span>04 // Completed Academic &amp; Internship Projects</span>
          </div>
          <h2 className="section-title">Completed Projects &amp; Applied Systems</h2>
          <p className="section-description">
            Completed B.Tech final-year project (NEWSCAT) and hands-on internship deliverables.
            Ongoing scheduling work (ATEST Academic Studio) and R&amp;D concepts are presented
            separately under{' '}
            <a href="#viswashiba-labs" className="text-accent-secondary hover:underline">
              VISWASHIBΛ LΛBS
            </a>
            .
          </p>
        </div>

        {/* Featured Case Study: NEWSCAT */}
        <div id={`project-${featuredProject.id}`} className="work-horizontal-reveal mb-10 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 font-mono text-xs text-text-muted">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-primary" />
              Independent B.Tech Final-Year Academic Project
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {featuredProject.award && (
                <span className="inline-flex items-center gap-1.5 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                  <Award className="h-3.5 w-3.5" />
                  <span>{featuredProject.award.title}</span>
                </span>
              )}
              <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                {featuredProject.status || 'Completed Academic Project'}
              </span>
            </div>
          </div>

          <div className="group relative rounded-xl border border-surface-border/80 bg-surface p-6 transition-all duration-300 hover:border-accent-primary/60 hover:shadow-glow-purple sm:p-8">
            <div className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-accent-primary/70" />
            <div className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-accent-secondary/70" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-accent-secondary/70" />
            <div className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-accent-primary/70" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              {/* Left narrative column */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="rounded bg-accent-primary/15 px-2.5 py-1 font-semibold text-accent-primary">
                    {featuredProject.category}
                  </span>
                  <span className="text-text-muted">&bull;</span>
                  <span className="text-text-muted">{featuredProject.role}</span>
                  <span className="text-text-muted">&bull;</span>
                  <span className="text-text-muted">{featuredProject.year}</span>
                </div>

                {featuredProject.academicContext && (
                  <div className="inline-flex items-center gap-1.5 rounded border border-surface-border bg-surface-muted/60 px-2.5 py-1 font-mono text-[11px] text-text-secondary">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary" />
                    <span>{featuredProject.academicContext}</span>
                  </div>
                )}

                <div>
                  <h3 className="font-heading text-xl font-bold text-text-primary sm:text-2xl lg:text-3xl leading-snug">
                    {featuredProject.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-text-secondary">
                  {featuredProject.description}
                </p>

                {/* Best Project Award Recognition Box */}
                {featuredProject.award && (
                  <div className="rounded-lg border border-amber-500/35 bg-amber-500/5 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2.5">
                        <Award className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                            {featuredProject.award.title}
                          </p>
                          <p className="mt-1 text-xs text-text-primary">
                            {featuredProject.award.note}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-text-muted">
                            {featuredProject.award.context}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleViewAwardCertificate}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3.5 py-2 font-mono text-xs font-semibold text-amber-200 transition-all hover:bg-amber-400 hover:text-background cursor-pointer"
                        aria-label="View NEWSCAT Best Project Award Certificate"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Award Certificate</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Documented Contributions */}
                <div className="rounded-lg border border-surface-border/70 bg-surface-muted/40 p-3.5 font-mono text-xs">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-secondary">
                    Documented Contributions:
                  </span>
                  <ul className="mt-2 space-y-1.5 text-[11px] text-text-secondary">
                    <li className="flex items-start gap-2">
                      <span className="text-accent-secondary">▹</span>
                      <span>Developed a hybrid news classification framework using NLP, Machine Learning, and Deep Learning.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-secondary">▹</span>
                      <span>Implemented and evaluated Naive Bayes, Random Forest, XGBoost, DNN, and Bi-LSTM models.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-secondary">▹</span>
                      <span>Built preprocessing pipelines and multi-metric performance evaluation workflows.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-secondary">▹</span>
                      <span>Created an interactive Streamlit application for model exploration and diagnostics.</span>
                    </li>
                  </ul>
                </div>

                {/* Outcome callout */}
                <div className="rounded-lg border border-accent-secondary/20 bg-accent-secondary/5 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-secondary mt-0.5" />
                    <div>
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-secondary">
                        Key Outcome:
                      </span>
                      <p className="mt-0.5 text-xs leading-relaxed text-text-primary">
                        {featuredProject.outcome}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Technologies */}
                <div className="flex flex-wrap gap-1.5">
                  {featuredProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-surface-border bg-surface-muted/60 px-2 py-1 font-mono text-xs text-text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {featuredProject.liveUrl && (
                    <a
                      href={featuredProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-2 text-xs"
                    >
                      <span>Open Streamlit App</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <a
                    href="#viswashiba-labs"
                    className="btn-secondary inline-flex items-center gap-2 text-xs"
                  >
                    <span>Explore VISWASHIBΛ LΛBS Roadmap</span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent-secondary" />
                  </a>
                </div>
              </div>

              {/* Right technical blueprint visualization */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-lg border border-surface-border/80 bg-surface-muted/60 p-5 shadow-inner">
                  <div className="flex items-center justify-between border-b border-surface-border/60 pb-3 font-mono text-[11px]">
                    <span className="flex items-center gap-1.5 text-text-muted">
                      <Terminal className="h-3.5 w-3.5 text-accent-secondary" />
                      newscat_pipeline.yaml
                    </span>
                    <span className="text-accent-secondary">Streamlit UI</span>
                  </div>

                  <div className="mt-4 space-y-3 font-mono text-xs">
                    <div className="flex items-center gap-3 rounded border border-surface-border/50 bg-surface p-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-accent-primary/20 text-accent-primary">
                        <Layers className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-text-primary">Text Preprocessing</span>
                          <span className="text-accent-secondary">NLTK / Pandas</span>
                        </div>
                        <p className="truncate text-[10px] text-text-muted">
                          Tokenization &bull; Stopwords &bull; Cleaning
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded border border-surface-border/50 bg-surface p-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-accent-secondary/20 text-accent-secondary">
                        <Cpu className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-text-primary">Feature Extraction</span>
                          <span className="text-accent-primary">Scikit-learn / NumPy</span>
                        </div>
                        <p className="truncate text-[10px] text-text-muted">
                          Vectorization &amp; Sequence Encoding
                        </p>
                      </div>
                    </div>

                    <div className="rounded border border-accent-primary/40 bg-surface p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-accent-primary">
                          Hybrid Classification Suite
                        </span>
                        <Activity className="h-3 w-3 text-accent-secondary animate-pulse" />
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
                        <div className="rounded border border-surface-border/60 bg-surface-muted/80 p-1.5">
                          <span className="text-text-muted">Deep Learning</span>
                          <p className="font-bold text-text-primary">DNN + Bi-LSTM</p>
                        </div>
                        <div className="rounded border border-surface-border/60 bg-surface-muted/80 p-1.5">
                          <span className="text-text-muted">Classical / Ensemble</span>
                          <p className="font-bold text-text-primary">NB, RF &amp; XGBoost</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded border border-surface-border/50 bg-surface p-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-accent-secondary/20 text-accent-secondary">
                        <Layout className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-text-primary">Interactive Diagnostic UI</span>
                          <span className="text-accent-secondary">Plotly &amp; Streamlit</span>
                        </div>
                        <p className="truncate text-[10px] text-text-muted">
                          Comparative Performance Evaluation
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-surface-border/60 pt-3">
                    {featuredProject.metrics?.map((m, idx) => (
                      <div key={idx} className="rounded bg-surface p-2 text-center font-mono">
                        <div className="text-[10px] uppercase text-text-muted">{m.label}</div>
                        <div className="text-xs font-bold text-text-primary mt-0.5">{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter controls for internship deliverables */}
        <div
          id="internship-projects"
          className="mb-6 scroll-mt-24 flex flex-wrap items-center justify-between gap-4 border-b border-surface-border/60 pb-4"
        >
          <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Completed Internship Deliverables
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`rounded px-3 py-1 transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-accent-primary text-text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              All ({gridProjects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('ml')}
              className={`rounded px-3 py-1 transition-colors cursor-pointer ${
                activeFilter === 'ml'
                  ? 'bg-accent-primary text-text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Machine Learning
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('web')}
              className={`rounded px-3 py-1 transition-colors cursor-pointer ${
                activeFilter === 'web'
                  ? 'bg-accent-primary text-text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Full Stack &amp; Web
            </button>
          </div>
        </div>

        {/* Supporting Projects Grid */}
        <div className="work-horizontal-reveal grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredGrid.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>

      {/* View-Only Award Certificate Viewer */}
      <AcademicDocumentViewer
        documentGroup={selectedAwardDoc}
        onClose={() => setSelectedAwardDoc(null)}
      />
    </section>
  );
};

const ProjectCard: React.FC<{ project: ProjectItem }> = ({ project }) => {
  return (
    <article
      id={`project-${project.id}`}
      className="group scroll-mt-24 flex h-full flex-col justify-between rounded-xl border border-surface-border/70 bg-surface p-6 transition-all duration-300 hover:border-accent-secondary/50 hover:shadow-glow-cyan"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border/50 pb-3 font-mono text-xs">
          <span className="rounded bg-surface-muted px-2 py-0.5 text-accent-secondary">
            {project.category || 'Internship Project'}
          </span>
          <span className="text-text-muted">{project.year}</span>
        </div>

        <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-lg border border-surface-border/60 bg-surface-muted/50 p-3">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-accent-secondary/5 opacity-50" />
          {project.id === 'movie-review-portal' && (
            <div className="flex w-full flex-col items-center gap-1.5 font-mono text-[11px] text-text-secondary">
              <div className="flex items-center gap-2">
                <span className="rounded border border-accent-secondary/40 bg-surface px-2 py-1 text-accent-secondary">
                  Frontend
                </span>
                <span className="text-text-muted">⇄</span>
                <span className="rounded border border-surface-border bg-surface px-2 py-1">
                  Backend
                </span>
                <span className="text-text-muted">⇄</span>
                <span className="rounded border border-accent-primary/40 bg-surface px-2 py-1 text-accent-primary">
                  MySQL DB
                </span>
              </div>
              <span className="text-[10px] text-text-muted">Application Debugging &amp; DB Integration</span>
            </div>
          )}
          {project.id === 'corporate-portfolio-architecture' && (
            <div className="flex w-full flex-col items-center gap-1.5 font-mono text-[11px] text-text-secondary">
              <div className="flex items-center gap-2">
                <span className="h-6 w-12 rounded border border-surface-border/80 bg-surface text-center text-[10px] leading-6">
                  Nav
                </span>
                <span className="h-6 w-20 rounded border border-accent-secondary/40 bg-surface text-center text-[10px] leading-6 text-accent-secondary">
                  React UI
                </span>
                <span className="h-6 w-14 rounded border border-surface-border/80 bg-surface text-center text-[10px] leading-6">
                  Layout
                </span>
              </div>
              <span className="text-[10px] text-text-muted">Responsiveness &amp; Usability Focus</span>
            </div>
          )}
          {project.id === 'gradtwin-classification-system' && (
            <div className="flex w-full flex-col items-center gap-1.5 font-mono text-[11px] text-text-secondary">
              <div className="flex items-center gap-2">
                <span className="rounded border border-surface-border bg-surface px-2 py-0.5 text-[10px]">
                  Preprocess
                </span>
                <span className="text-text-muted">→</span>
                <span className="rounded border border-accent-primary/40 bg-surface px-2 py-0.5 text-[10px] text-accent-primary">
                  Train
                </span>
                <span className="text-text-muted">→</span>
                <span className="rounded border border-accent-secondary/40 bg-surface px-2 py-0.5 text-[10px] text-accent-secondary">
                  Analyze
                </span>
              </div>
              <span className="text-[10px] text-text-muted">Python Classification Evaluation</span>
            </div>
          )}
        </div>

        <div>
          <h4 className="font-heading text-lg font-bold text-text-primary transition-colors group-hover:text-accent-secondary">
            {project.title}
          </h4>
          <p className="mt-1 font-mono text-xs text-text-muted">{project.role}</p>
        </div>

        <p className="text-xs leading-relaxed text-text-secondary">{project.description}</p>

        {project.outcome && (
          <div className="rounded border border-surface-border/60 bg-surface-muted/40 p-2.5 font-mono text-[11px]">
            <span className="text-accent-secondary">Outcome: </span>
            <span className="text-text-secondary">{project.outcome}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-1 pt-1">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-surface-border/50 bg-surface-muted/40 px-2 py-0.5 font-mono text-[10px] text-text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-surface-border/50 pt-3.5 font-mono text-xs">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{project.status || 'Completed'}</span>
        </span>
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-accent-secondary"
            aria-label={`View ${project.title} live system`}
          >
            <span>Open</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
};
