import React, { useRef, useState } from 'react';
import { Award, Eye, ArrowUpRight, ShieldCheck, Layers } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { AcademicAchievement, ViewableDocumentGroup } from '@/types/portfolio';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

export const AcademicAchievementsSection: React.FC = () => {
  const achievements = portfolioData.academicAchievements ?? [];
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedAwardGroup, setSelectedAwardGroup] =
    useState<ViewableDocumentGroup | null>(null);
  const { getDocsForTarget } = usePortfolioDocuments();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.achievement-reveal',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power3.out',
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

  if (achievements.length === 0) return null;

  const handleOpenCertificate = (item: AcademicAchievement) => {
    const cmsDocs = getDocsForTarget('project:newscat-framework');
    const docs = cmsDocs.length > 0 ? cmsDocs : [item.certificateDoc];
    setSelectedAwardGroup({
      id: `achievement-${item.id}`,
      groupLabel: 'Academic Award Certificate',
      title: item.title,
      subtitle: item.associatedProject,
      documents: docs,
    });
  };

  return (
    <section
      id="achievements"
      ref={sectionRef}
      aria-label="Academic Achievements and Awards"
      className="relative border-b border-surface-border/40"
    >
      {/* Subtle Ambient Accent */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/2 left-1/3 -translate-y-1/2 h-80 w-[520px] rounded-full bg-accent-primary/5 blur-[130px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <Award className="h-3.5 w-3.5 text-accent-secondary" />
            <span>Honors // Academic Recognition</span>
          </div>
          <h2 className="section-title">Academic Achievements &amp; Awards</h2>
          <p className="section-description">
            Verified academic project honors and distinctions—presented separately from research
            publications, journals, conferences, and technical insights.
          </p>
        </div>

        {/* Achievement Cards */}
        <div className="space-y-6">
          {achievements.map((item) => (
            <article
              key={item.id}
              className="achievement-reveal group relative overflow-hidden rounded-xl border border-surface-border/80 bg-surface p-6 sm:p-8 transition-all duration-300 hover:border-accent-secondary/50 hover:shadow-glow-secondary"
            >
              {/* Restrained Corner Accents */}
              <div className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-accent-secondary/70" />
              <div className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-accent-primary/70" />
              <div className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-accent-primary/70" />
              <div className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-accent-secondary/70" />

              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-4 max-w-3xl">
                  {/* Category / Scope Badges */}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded border border-accent-primary/40 bg-accent-primary/15 px-2.5 py-1 font-semibold text-accent-primary-light">
                      <Award className="h-3.5 w-3.5 text-accent-secondary" />
                      <span>Academic Project Award</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded border border-surface-border bg-surface-muted/70 px-2.5 py-1 text-text-secondary">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{item.scopeNote}</span>
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                      {item.description}
                    </p>
                  </div>

                  {/* Associated Project Metadata */}
                  <div className="rounded-lg border border-surface-border/70 bg-surface-muted/40 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <Layers className="h-4 w-4 shrink-0 text-accent-secondary mt-0.5" />
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-secondary">
                          Associated Project
                        </span>
                        <p className="mt-0.5 text-xs sm:text-sm font-medium text-text-primary leading-relaxed">
                          {item.associatedProject}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenCertificate(item)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-accent-secondary/60 bg-accent-secondary/10 px-4 py-2.5 font-mono text-xs font-semibold text-accent-secondary transition-all hover:bg-accent-secondary hover:text-background hover:shadow-glow-secondary cursor-pointer"
                    aria-label={`View certificate for ${item.title}`}
                  >
                    <Eye className="h-4 w-4" />
                    <span>View Award Certificate</span>
                  </button>

                  {item.associatedProjectAnchor && (
                    <a
                      href={item.associatedProjectAnchor}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-surface-muted/60 px-4 py-2 font-mono text-xs text-text-secondary transition-colors hover:border-accent-primary/50 hover:text-text-primary"
                    >
                      <span>View Project Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-accent-primary" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Controlled View-Only Award Certificate Viewer */}
      <AcademicDocumentViewer
        documentGroup={selectedAwardGroup}
        onClose={() => setSelectedAwardGroup(null)}
      />
    </section>
  );
};
