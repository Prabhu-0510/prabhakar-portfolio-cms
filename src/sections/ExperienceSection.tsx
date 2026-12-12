import React, { useRef, useState, useEffect } from 'react';
import {
  Briefcase,
  Calendar,
  MapPin,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { ExperienceItem, ViewableDocumentGroup } from '@/types/portfolio';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { gsap, prefersReducedMotion as checkReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

interface TimelineItemProps {
  item: ExperienceItem;
  index: number;
  hasCmsDocs: boolean;
  onViewCertificate?: (item: ExperienceItem) => void;
}

const TimelineItem: React.FC<TimelineItemProps> = ({
  item,
  index,
  hasCmsDocs,
  onViewCertificate,
}) => {
  const getIcon = () => {
    if (item.role.includes('Machine Learning')) return <Cpu className="h-4 w-4 text-accent-secondary" />;
    if (item.role.includes('Full Stack')) return <Layers className="h-4 w-4 text-accent-primary" />;
    return <Sparkles className="h-4 w-4 text-accent-secondary" />;
  };

  return (
    <div className="exp-card-rtl relative pl-8 sm:pl-12 pb-8 last:pb-0">
      {/* Timeline Node on the Spine */}
      <div className="absolute left-0 top-1.5 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border border-surface-border bg-surface shadow-card z-10">
        <div className="h-2.5 w-2.5 rounded-full bg-accent-secondary animate-pulse" />
      </div>

      {/* Main Experience Card */}
      <div className="card-technical transition-all duration-300 hover:border-surface-border/80">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border/60 pb-3.5">
          <div className="flex items-start gap-3">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-muted/60">
              {getIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-text-muted">
                  0{index + 1} // INTERNSHIP
                </span>
                <span className="h-1 w-1 rounded-full bg-surface-border" />
                <span className="font-mono text-[10px] font-semibold text-emerald-400">
                  COMPLETED
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-text-primary mt-0.5">
                {item.role}
              </h3>
              <p className="font-mono text-xs font-semibold text-accent-primary-light">
                {item.company}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 mt-2 sm:mt-0 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1 rounded border border-surface-border bg-surface-muted px-2.5 py-0.5 text-text-primary">
              <Calendar className="h-3 w-3 text-accent-secondary" />
              <span>{item.period}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-text-muted text-[10px]">
              <MapPin className="h-2.5 w-2.5" />
              <span>{item.location}</span>
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-text-secondary">
          {item.summary}
        </p>

        <div className="mt-4 space-y-2">
          {item.highlights.map((highlight, hIdx) => (
            <div key={hIdx} className="flex items-start gap-2.5 text-xs text-text-secondary leading-relaxed">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent-secondary/80 mt-0.5" />
              <span>{highlight}</span>
            </div>
          ))}
        </div>

        {/* Footer: Tech Stack + Certificate Viewer & Project Link */}
        <div className="mt-5 pt-4 border-t border-surface-border/50 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center rounded border border-surface-border/80 bg-surface-muted/50 px-2 py-0.5 font-mono text-[10px] text-text-secondary"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {item.relatedProjectAnchor && (
              <a
                href={item.relatedProjectAnchor}
                className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-surface-muted/60 px-3 py-1.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-primary/50 hover:text-text-primary"
              >
                <span>View Deliverable</span>
                <ArrowRight className="h-3 w-3 text-accent-primary" />
              </a>
            )}
            {(item.certificateDoc || hasCmsDocs) && onViewCertificate && (
              <button
                type="button"
                onClick={() => onViewCertificate(item)}
                className="inline-flex items-center gap-1.5 rounded-md border border-accent-secondary/50 bg-accent-secondary/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-accent-secondary transition-all hover:bg-accent-secondary hover:text-background hover:shadow-glow-secondary cursor-pointer"
                aria-label={`View Certificate for ${item.company} ${item.role}`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Certificate</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ExperienceSection: React.FC = () => {
  const experiences = portfolioData.experience;
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [selectedCertGroup, setSelectedCertGroup] =
    useState<ViewableDocumentGroup | null>(null);
  const { getDocsForTarget } = usePortfolioDocuments();

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const start = windowHeight * 0.7;
      const end = rect.height;
      const current = start - rect.top;
      const progress = Math.min(1, Math.max(0, current / Math.max(end, 1)));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      mediaQuery.removeEventListener('change', listener);
    };
  }, []);

  useGSAP(
    () => {
      if (checkReducedMotion()) return;

      gsap.fromTo(
        '.exp-card-rtl',
        { x: 42, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.14,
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

  const handleViewCertificate = (item: ExperienceItem) => {
    const cmsDocs = getDocsForTarget(`experience:${item.id}`);
    const baseDocs =
      item.certificateDoc && (item.certificateDoc.uploaded || cmsDocs.length === 0)
        ? [item.certificateDoc]
        : [];
    const combinedDocs = [...cmsDocs, ...baseDocs];
    if (combinedDocs.length === 0) return;
    setSelectedCertGroup({
      id: item.id,
      groupLabel: 'Internship Certificate',
      title: `${item.role} — ${item.company}`,
      subtitle: `${item.company} (${item.period})`,
      documents: combinedDocs,
    });
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="Experience & Internships"
      className="relative border-b border-surface-border/40"
    >
      <div className="section-container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <Briefcase className="h-3.5 w-3.5 text-accent-secondary" />
            <span>03 // Internships &amp; Applied Experience</span>
          </div>
          <h2 className="section-title">Internships &amp; Industry Roles</h2>
          <p className="section-description">
            Three distinct internships spanning Machine Learning classification (GradTwin),
            Full Stack Development (EntryKode IT Solution), and Frontend Development (Pearl Thoughts).
          </p>
        </div>

        {/* Timeline Container */}
        <div className="relative max-w-4xl mx-auto">
          <div
            className="absolute left-0 top-3 bottom-8 w-[2px] bg-surface-border/60 -translate-x-1/2"
            aria-hidden="true"
          />

          <div
            className="absolute left-0 top-3 w-[2px] bg-gradient-to-b from-accent-secondary via-accent-primary to-accent-secondary -translate-x-1/2 shadow-glow-secondary transition-all duration-150 ease-out"
            style={{
              height: prefersReducedMotion ? '100%' : `${scrollProgress * 100}%`,
              maxHeight: 'calc(100% - 24px)',
            }}
            aria-hidden="true"
          >
            <div className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent-secondary shadow-glow-secondary" />
          </div>

          <div className="relative">
            {experiences.map((exp, idx) => (
              <TimelineItem
                key={exp.id}
                item={exp}
                index={idx}
                hasCmsDocs={getDocsForTarget(`experience:${exp.id}`).length > 0}
                onViewCertificate={handleViewCertificate}
              />
            ))}
          </div>
        </div>
      </div>

      {/* View-Only Internship Certificate Viewer */}
      <AcademicDocumentViewer
        documentGroup={selectedCertGroup}
        onClose={() => setSelectedCertGroup(null)}
      />
    </section>
  );
};
