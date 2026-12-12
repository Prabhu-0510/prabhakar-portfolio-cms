import React, { useRef, useState } from 'react';
import {
  GraduationCap,
  Eye,
  Calendar,
  Award,
  Building2,
  BookOpenCheck,
  Clock,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { EducationQualification, ViewableDocumentGroup } from '@/types/portfolio';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

export const EducationSection: React.FC = () => {
  const qualifications = [...portfolioData.education].sort((a, b) => a.order - b.order);
  const [selectedDocGroup, setSelectedDocGroup] =
    useState<ViewableDocumentGroup | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { getDocsForTarget } = usePortfolioDocuments();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.edu-timeline-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 1.0,
          ease: 'power2.out',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: '.edu-timeline-wrap',
            start: 'top 80%',
            once: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.edu-card-item').forEach((card, index) => {
        const isLeft = index % 2 === 0;
        gsap.fromTo(
          card,
          { x: isLeft ? -36 : 36, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  const handleOpenDocuments = (qual: EducationQualification) => {
    const cmsDocs = getDocsForTarget(`education:${qual.id}`);
    const activeDocs = cmsDocs.length > 0 ? cmsDocs : qual.documents;
    setSelectedDocGroup({
      id: qual.id,
      groupLabel: qual.level,
      title: qual.degree,
      subtitle: qual.institution ?? `${qual.degree} — Verified Academic Record`,
      documents: activeDocs,
    });
  };

  return (
    <section
      id="education"
      ref={sectionRef}
      aria-label="Academic Qualifications"
      className="relative border-b border-surface-border/40"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/3 left-1/4 h-80 w-[520px] rounded-full bg-accent-primary/5 blur-[130px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <GraduationCap className="h-3.5 w-3.5 text-accent-secondary" />
            <span>02 // Academic Qualifications</span>
          </div>
          <h2 className="section-title">Education &amp; Academic Records</h2>
          <p className="section-description">
            From my ongoing M.E. in Computer Science &amp; Engineering (my sole pursuing qualification)
            through B.Tech IT, NTTF Diploma, Class 12 (HSC), and Class 10 (SSLC).
          </p>
        </div>

        {/* 5-Stage Alternating Vertical Timeline */}
        <div className="edu-timeline-wrap relative max-w-6xl mx-auto">
          {/* Glowing Vertical Spine: left on mobile/tablet, center on lg+ */}
          <div
            className="edu-timeline-line absolute left-5 lg:left-1/2 top-4 bottom-4 w-[2px] lg:-translate-x-1/2 bg-gradient-to-b from-accent-secondary via-accent-primary to-accent-secondary/20 shadow-[0_0_16px_rgba(34,211,238,0.45)]"
            aria-hidden="true"
          />

          <div className="space-y-8 lg:space-y-10">
            {qualifications.map((qual, index) => {
              const cmsDocs = getDocsForTarget(`education:${qual.id}`);
              const activeDocs = cmsDocs.length > 0 ? cmsDocs : qual.documents;
              const uploadedCount = activeDocs.filter((d) => d.uploaded).length;
              const isPursuing = qual.status === 'Pursuing';
              const isLeft = index % 2 === 0;

              return (
                <article
                  key={qual.id}
                  className="edu-card-item relative pl-14 lg:pl-0 lg:grid lg:grid-cols-2 lg:gap-12 items-start group"
                >
                  {/* Numbered Milestone Node */}
                  <div
                    className={`absolute left-0 lg:left-1/2 lg:-translate-x-1/2 top-5 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold shadow-card transition-all duration-200 z-10 ${
                      isPursuing
                        ? 'border-accent-secondary bg-surface text-accent-secondary shadow-glow-cyan ring-4 ring-accent-secondary/15'
                        : 'border-accent-primary/70 bg-surface text-accent-primary group-hover:border-accent-secondary group-hover:shadow-glow-cyan'
                    }`}
                    aria-hidden="true"
                  >
                    0{qual.order}
                  </div>

                  {/* Alternating Card Placement on lg+ */}
                  <div
                    className={
                      isLeft ? 'lg:col-start-1 lg:pr-4' : 'lg:col-start-2 lg:pl-4'
                    }
                  >
                    <div className="rounded-xl border border-surface-border/80 bg-surface p-5 sm:p-6 transition-all duration-200 hover:border-accent-secondary/50 hover:bg-surface-hover shadow-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border/50 font-mono text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-accent-primary/15 px-2.5 py-0.5 font-semibold text-accent-primary">
                            0{qual.order} // {qual.level}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-semibold ${
                              isPursuing
                                ? 'border-accent-secondary/40 bg-accent-secondary/10 text-accent-secondary'
                                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            }`}
                          >
                            {isPursuing ? (
                              <Clock className="h-3 w-3" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            {qual.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {qual.period && (
                            <span className="inline-flex items-center gap-1 rounded border border-surface-border bg-surface-muted px-2 py-0.5 text-text-primary">
                              <Calendar className="h-3 w-3 text-accent-secondary" />
                              <span>{qual.period}</span>
                            </span>
                          )}
                          {qual.grade && (
                            <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-400">
                              <Award className="h-3 w-3" />
                              <span>{qual.grade}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3.5 space-y-2">
                        <h3 className="text-lg font-bold text-text-primary sm:text-xl">
                          {qual.degree}
                        </h3>
                        {qual.institution && (
                          <div className="flex flex-col gap-1 text-xs text-text-secondary">
                            <span className="inline-flex items-center gap-1.5">
                              <Building2 className="h-3.5 w-3.5 text-accent-secondary shrink-0" />
                              <span>{qual.institution}</span>
                            </span>
                            {qual.boardOrUniversity && (
                              <span className="inline-flex items-center gap-1.5 text-text-muted">
                                <BookOpenCheck className="h-3.5 w-3.5 text-accent-primary shrink-0" />
                                <span>{qual.boardOrUniversity}</span>
                              </span>
                            )}
                          </div>
                        )}
                        {qual.highlight && (
                          <p className="text-xs leading-relaxed text-text-secondary pt-1">
                            {qual.highlight}
                          </p>
                        )}
                      </div>

                      {/* Document Scope Chips & View Action */}
                      <div className="mt-4 pt-3.5 border-t border-surface-border/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {activeDocs.map((doc) => (
                            <span
                              key={doc.id}
                              className="rounded border border-surface-border/70 bg-surface-muted/50 px-2 py-0.5 font-mono text-[10px] text-text-muted"
                            >
                              {doc.title}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="hidden xl:inline-flex items-center gap-1 font-mono text-[10px] text-text-muted">
                            <FileCheck2 className="h-3 w-3 text-accent-secondary" />
                            {uploadedCount}/{activeDocs.length}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleOpenDocuments(qual)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-accent-secondary transition-all hover:bg-accent-secondary hover:text-background hover:shadow-glow-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-secondary cursor-pointer"
                            aria-label={`View Documents for ${qual.degree}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Documents</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* View-Only Academic Document & ID Viewer Modal */}
      <AcademicDocumentViewer
        documentGroup={selectedDocGroup}
        onClose={() => setSelectedDocGroup(null)}
      />
    </section>
  );
};
