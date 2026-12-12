import React, { useRef, useState } from 'react';
import {
  Compass,
  Calendar,
  Radio,
  Network,
  Layers,
  ShieldCheck,
  AlertCircle,
  FileCheck2,
  CheckCircle2,
  Lock,
  Zap,
  Sparkles,
  GitBranch,
  Clock,
  BookOpen,
  Sliders,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { ViewableDocumentGroup } from '@/types/portfolio';

export const ViswashibaLabsSection: React.FC = () => {
  const viswashiba = portfolioData.viswashibaLabs;
  const [activeTab, setActiveTab] = useState<'all' | string>('all');
  const [hoveredEiosIndex, setHoveredEiosIndex] = useState<number | null>(null);
  const [researchViewer, setResearchViewer] = useState<ViewableDocumentGroup | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { getDocsForTarget, getDocsByCategory } = usePortfolioDocuments();
  const publishedResearchDocs = [
    ...getDocsForTarget('research:atest'),
    ...getDocsByCategory(['Research papers']),
  ].filter((doc, index, arr) => arr.findIndex((d) => d.id === doc.id) === index);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.labs-mask-reveal',
        { clipPath: 'inset(0 0 100% 0)', y: 18, opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'clipPath,transform,opacity',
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

  if (!viswashiba) return null;

  const projects = viswashiba.projects;
  const filteredProjects =
    activeTab === 'all' ? projects : projects.filter((p) => p.id === activeTab);

  return (
    <section
      id="viswashiba-labs"
      ref={sectionRef}
      className="relative border-b border-surface-border/40"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/3 h-96 w-[600px] rounded-full bg-accent-primary/5 blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-[500px] rounded-full bg-accent-secondary/5 blur-[120px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <Compass className="h-3.5 w-3.5 text-accent-secondary" />
            <span>07 // Venture &amp; R&amp;D Initiatives</span>
          </div>
          <h2 className="section-title">Building VISWASHIBΛ LΛBS</h2>
          <p className="section-description font-medium text-accent-secondary">
            {viswashiba.sloganLine}
          </p>
        </div>

        {/* Founder & Umbrella Vision Card */}
        <div className="labs-mask-reveal relative mb-10 overflow-hidden rounded-2xl border border-surface-border/80 bg-surface p-6 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute inset-0 bg-procedural-grid opacity-30" />
          <div className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-accent-secondary/70" />
          <div className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-accent-primary/70" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-accent-primary/70" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-accent-secondary/70" />

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                <span className="rounded bg-accent-secondary/15 px-3 py-1 font-semibold text-accent-secondary">
                  Technology Startup Vision
                </span>
                <span className="text-text-muted">&bull;</span>
                <span className="text-text-primary">Founder: {viswashiba.founderName}</span>
                <span className="text-text-muted">&bull;</span>
                <span className="rounded border border-surface-border bg-surface-muted/80 px-2 py-0.5 text-text-muted">
                  {viswashiba.ventureStatus}
                </span>
              </div>

              <div>
                <h3 className="font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
                  {viswashiba.ventureName}
                </h3>
                <p className="mt-1.5 font-mono text-sm text-accent-primary">
                  {viswashiba.sloganLine}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-text-secondary">
                VISWASHIBΛ LΛBS represents my long-term technology startup vision dedicated to
                practical software products, intelligent scheduling research, and engineering
                concepts—separate from my completed independent B.Tech project (NEWSCAT).
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 font-mono text-xs">
                <div className="rounded-lg border border-surface-border/80 bg-surface-muted/60 p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-primary">
                    Venture Mission
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {viswashiba.mission}
                  </p>
                </div>

                <div className="rounded-lg border border-surface-border/80 bg-surface-muted/60 p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-secondary">
                    Venture Vision
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {viswashiba.vision}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-xl border border-surface-border/80 bg-surface-muted/70 p-5 shadow-inner font-mono text-xs">
                <div className="flex items-center justify-between border-b border-surface-border/60 pb-3">
                  <span className="text-text-muted">PORTFOLIO UMBRELLA</span>
                  <span className="text-accent-secondary">3 Initiatives</span>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {projects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setActiveTab(proj.id)}
                      className={`w-full text-left cursor-pointer rounded-lg border p-3 transition-all ${
                        activeTab === proj.id
                          ? 'border-accent-secondary/60 bg-accent-secondary/10'
                          : 'border-surface-border/60 bg-surface hover:border-surface-border'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-accent-primary">
                          {proj.number}
                        </span>
                        <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[9px] text-accent-secondary">
                          {proj.statusLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-text-primary line-clamp-1">
                        {proj.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-text-muted">{proj.domain}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-4 border-t border-surface-border/50 pt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="text-[11px] text-text-secondary hover:text-accent-secondary transition-colors cursor-pointer"
                  >
                    View All 3 Initiatives
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-surface-border/60 pb-4">
          <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Initiatives Under VISWASHIBΛ LΛBS
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded px-3 py-1.5 transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-accent-primary text-text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              All Initiatives (3)
            </button>
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveTab(p.id)}
                className={`rounded px-3 py-1.5 transition-colors cursor-pointer ${
                  activeTab === p.id
                    ? 'bg-accent-primary text-text-primary font-semibold'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {p.number}
              </button>
            ))}
          </div>
        </div>

        {/* Published Research Papers & Reports (from Document Manager) */}
        {publishedResearchDocs.length > 0 && (
          <div className="mb-8 rounded-xl border border-accent-secondary/40 bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="font-mono text-xs">
              <span className="text-accent-secondary font-semibold">
                Published Research Documents ({publishedResearchDocs.length})
              </span>
              <p className="text-[11px] text-text-muted mt-0.5">
                Live research papers and technical reports published via Document Manager.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setResearchViewer({
                  id: 'research-docs',
                  groupLabel: 'Research & Labs',
                  title: 'Published Research Papers & Technical Reports',
                  subtitle: 'VISWASHIBΛ LΛBS & ATEST Academic Studio',
                  documents: publishedResearchDocs,
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 px-4 py-2 font-mono text-xs font-semibold text-accent-secondary hover:bg-accent-secondary hover:text-background transition-all cursor-pointer shrink-0"
            >
              <Eye className="h-4 w-4" />
              <span>View Research PDFs</span>
            </button>
          </div>
        )}

        {/* Detailed Projects Presentation */}
        <div className="space-y-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="labs-mask-reveal group rounded-2xl border border-surface-border/80 bg-surface p-6 transition-all duration-300 hover:border-surface-border sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border/60 pb-4 font-mono text-xs">
                <div className="flex items-center gap-3">
                  <span className="rounded bg-accent-primary/20 px-2.5 py-1 font-bold text-accent-primary">
                    {project.number}
                  </span>
                  <span className="text-text-muted">{project.domain}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-text-muted">Stage:</span>
                  <span
                    className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                      project.statusLabel === 'Implementation Ongoing'
                        ? 'border border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                        : project.statusLabel === 'R&D Proposal'
                        ? 'border border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border border-purple-500/40 bg-purple-500/10 text-purple-300'
                    }`}
                  >
                    {project.statusLabel}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-heading text-xl font-bold text-text-primary sm:text-2xl">
                  {project.title}
                </h3>
                {project.subtitle && (
                  <p className="mt-1 font-mono text-xs text-accent-secondary">
                    {project.subtitle}
                  </p>
                )}
                {project.researchFoundation && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded border border-accent-primary/35 bg-accent-primary/10 px-2.5 py-1 font-mono text-[11px] text-text-primary">
                    <BookOpen className="h-3.5 w-3.5 text-accent-primary" />
                    <span>Research Foundation: {project.researchFoundation}</span>
                  </p>
                )}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                <div className="space-y-5 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-rose-300">
                        <AlertCircle className="h-4 w-4" />
                        <span>Problem Statement</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
                        {project.problemStatement}
                      </p>
                    </div>

                    <div className="rounded-lg border border-accent-secondary/20 bg-accent-secondary/5 p-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-accent-secondary">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>System Scope &amp; Approach</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-text-primary sm:text-sm">
                        {project.proposedSolution}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">
                      {project.keyPointsHeading}:
                    </h4>
                    <ul className="grid grid-cols-1 gap-2 font-mono text-xs sm:grid-cols-2">
                      {project.keyPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 rounded border border-surface-border/50 bg-surface-muted/40 p-2.5 text-text-secondary"
                        >
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-accent-secondary mt-0.5" />
                          <span className="leading-snug text-[11px]">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.futureOrDirection && (
                    <div className="rounded-lg border border-surface-border/80 bg-surface-muted/60 p-3.5 font-mono text-xs">
                      <span className="font-semibold text-accent-primary uppercase tracking-wider text-[11px]">
                        Research Direction &amp; Future Scope:
                      </span>
                      <p className="mt-1 text-xs text-text-secondary leading-relaxed">
                        {project.futureOrDirection}
                      </p>
                    </div>
                  )}

                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      Focus Areas &amp; Stack:
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {project.proposedTechStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-surface-border bg-surface-muted px-2.5 py-1 font-mono text-xs text-text-primary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-surface-border/60 bg-surface-muted/30 p-3 font-mono text-[11px] text-text-muted">
                    <span className="text-accent-secondary font-semibold">Integrity Notice: </span>
                    {project.constraintNote}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  {project.id === 'atest-academic-studio' && <AtestStudioVisual />}
                  {project.id === 'wake-on-radio-key-fob' && <WakeOnRadioVisual />}
                  {project.id === 'eios-platform' && (
                    <EiosArchitectureVisual
                      hoveredIndex={hoveredEiosIndex}
                      onHoverIndex={setHoveredEiosIndex}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AcademicDocumentViewer
        documentGroup={researchViewer}
        onClose={() => setResearchViewer(null)}
      />
    </section>
  );
};

/**
 * Visual Concept 01: ATEST Academic Studio Scheduling & Evaluation Overview
 */
const AtestStudioVisual: React.FC = () => {
  return (
    <div className="rounded-xl border border-surface-border/80 bg-surface-muted/60 p-5 font-mono text-xs shadow-inner">
      <div className="flex items-center justify-between border-b border-surface-border/60 pb-3">
        <span className="flex items-center gap-2 text-accent-secondary font-semibold">
          <Calendar className="h-4 w-4" />
          <span>ATEST_ACADEMIC_STUDIO</span>
        </span>
        <span className="rounded bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-300">
          Implementation Ongoing
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded border border-surface-border/60 bg-surface p-3">
          <div className="flex items-center justify-between text-[11px] text-text-muted pb-2 border-b border-surface-border/40">
            <span>Template &amp; Institute Intake</span>
            <span className="text-accent-secondary">1 Base + 5 Ref Papers</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded border border-surface-border bg-surface-muted p-2">
              <span className="text-text-muted block text-[9px]">TEMPLATES</span>
              <span className="text-text-primary font-bold">Upload / Predefined</span>
            </div>
            <div className="rounded border border-surface-border bg-surface-muted p-2">
              <span className="text-text-muted block text-[9px]">RESOURCES</span>
              <span className="text-text-primary font-bold">Faculty / Room / Period</span>
            </div>
          </div>
        </div>

        <div className="rounded border border-surface-border/60 bg-surface p-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Scheduling &amp; Validation Pipeline
          </span>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                Clash Prevention &amp; Constraints:
              </span>
              <span className="text-emerald-400 font-bold">Active Scope</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary flex items-center gap-1.5">
                <FileCheck2 className="h-3 w-3 text-accent-secondary" />
                Authorized Editing &amp; Evaluation:
              </span>
              <span className="text-accent-secondary font-bold">Active Scope</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary flex items-center gap-1.5">
                <Sliders className="h-3 w-3 text-amber-300" />
                Experiments &amp; Validation:
              </span>
              <span className="text-amber-300 font-bold">Pending</span>
            </div>
          </div>
        </div>

        <div className="rounded border border-surface-border/60 bg-surface p-3 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-text-muted">Examination Hall Allocation:</span>
            <span className="rounded border border-surface-border bg-surface-muted px-2 py-0.5 text-[10px] text-text-secondary">
              Future Scope
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Visual Concept 02: Wake-on-Radio Smart Key Fob
 */
const WakeOnRadioVisual: React.FC = () => {
  return (
    <div className="rounded-xl border border-surface-border/80 bg-surface-muted/60 p-5 font-mono text-xs shadow-inner">
      <div className="flex items-center justify-between border-b border-surface-border/60 pb-3">
        <span className="flex items-center gap-2 text-amber-300 font-semibold">
          <Radio className="h-4 w-4" />
          <span>RF_SUBSYSTEM // R&amp;D SCHEMATIC</span>
        </span>
        <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
          Sub-GHz WoR
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded border border-surface-border/60 bg-surface p-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Wake Sequence &amp; Proximity Feedback
          </span>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between rounded bg-surface-muted p-2">
              <span className="text-[11px] text-text-secondary flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-accent-secondary" />
                1. Requesting Node:
              </span>
              <span className="text-[10px] text-accent-secondary">Mobile / Gateway</span>
            </div>

            <div className="flex justify-center text-[10px] text-text-muted">
              &darr; Authenticated Sub-GHz Discovery
            </div>

            <div className="flex items-center justify-between rounded bg-surface-muted p-2">
              <span className="text-[11px] text-text-secondary flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-accent-primary" />
                2. Embedded MCU:
              </span>
              <span className="text-[10px] text-accent-primary">Cryptographic Auth</span>
            </div>

            <div className="flex justify-center text-[10px] text-text-muted">
              &darr; Signal Verified (RSSI Ranging)
            </div>

            <div className="flex items-center justify-between rounded border border-amber-500/30 bg-amber-500/10 p-2 text-amber-300">
              <span className="text-[11px] flex items-center gap-1.5 font-bold">
                <Zap className="h-3.5 w-3.5" />
                3. Physical Guidance:
              </span>
              <span className="text-[10px]">Illuminated Logo + RSSI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EIOS_AREAS = [
  { num: '01', name: 'Decision Intelligence', icon: Sparkles, desc: 'Preserves engineering decisions and rationale.', color: 'text-purple-400' },
  { num: '02', name: 'Knowledge Intelligence', icon: BookOpen, desc: 'Organizes technical knowledge and context.', color: 'text-cyan-400' },
  { num: '03', name: 'Architecture Intelligence', icon: Layers, desc: 'Represents dependencies and design rationale.', color: 'text-indigo-400' },
  { num: '04', name: 'Risk Intelligence', icon: ShieldCheck, desc: 'Tracks technical risks and dependencies.', color: 'text-rose-400' },
  { num: '05', name: 'Timeline Intelligence', icon: Clock, desc: 'Connects tasks, milestones, and progress.', color: 'text-amber-400' },
  { num: '06', name: 'Learning Intelligence', icon: GitBranch, desc: 'Captures lessons learned continuously.', color: 'text-emerald-400' },
];

const EiosArchitectureVisual: React.FC<{
  hoveredIndex: number | null;
  onHoverIndex: (idx: number | null) => void;
}> = ({ hoveredIndex, onHoverIndex }) => {
  return (
    <div className="rounded-xl border border-surface-border/80 bg-surface-muted/60 p-5 font-mono text-xs shadow-inner">
      <div className="flex items-center justify-between border-b border-surface-border/60 pb-3">
        <span className="flex items-center gap-2 text-purple-300 font-semibold">
          <Network className="h-4 w-4" />
          <span>EIOS // 6 INTELLIGENCE AREAS</span>
        </span>
        <span className="rounded bg-purple-500/10 px-2 py-0.5 text-[10px] text-purple-300">
          Research Concept
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {EIOS_AREAS.map((area, idx) => {
          const Icon = area.icon;
          const isHovered = hoveredIndex === idx;

          return (
            <div
              key={area.num}
              onMouseEnter={() => onHoverIndex(idx)}
              onMouseLeave={() => onHoverIndex(null)}
              className={`rounded-lg border p-2.5 transition-all ${
                isHovered
                  ? 'border-accent-secondary bg-surface shadow-glow-cyan'
                  : 'border-surface-border/70 bg-surface/80 hover:border-surface-border'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted">{area.num}</span>
                <Icon className={`h-3.5 w-3.5 ${area.color}`} />
              </div>
              <h5 className="mt-1 font-bold text-text-primary text-[11px] leading-tight">
                {area.name}
              </h5>
              <p className="mt-1 text-[9px] text-text-muted line-clamp-2">{area.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
