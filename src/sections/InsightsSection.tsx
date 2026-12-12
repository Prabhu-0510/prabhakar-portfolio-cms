import React, { useRef, useState } from 'react';
import {
  BookOpen,
  ArrowRight,
  BrainCircuit,
  Calendar,
  Radio,
  Network,
  Code2,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  'Machine Learning & NLP': BrainCircuit,
  'Academic Systems & Optimization': Calendar,
  'Embedded Systems & RF Hardware': Radio,
  'Engineering Intelligence & Dev Tools': Network,
  'React.js & Full-Stack Development': Code2,
};

const CATEGORY_COLORS: Record<string, { border: string; bg: string; text: string }> = {
  'Machine Learning & NLP': {
    border: 'border-accent-primary/50',
    bg: 'bg-accent-primary/10',
    text: 'text-accent-primary',
  },
  'Academic Systems & Optimization': {
    border: 'border-cyan-500/50',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-300',
  },
  'Embedded Systems & RF Hardware': {
    border: 'border-amber-500/50',
    bg: 'bg-amber-500/10',
    text: 'text-amber-300',
  },
  'Engineering Intelligence & Dev Tools': {
    border: 'border-purple-500/50',
    bg: 'bg-purple-500/10',
    text: 'text-purple-300',
  },
  'React.js & Full-Stack Development': {
    border: 'border-accent-secondary/50',
    bg: 'bg-accent-secondary/10',
    text: 'text-accent-secondary',
  },
};

export const InsightsSection: React.FC = () => {
  const { technicalInsights } = portfolioData;
  const featuredInsight = technicalInsights.find((i) => i.featured) || technicalInsights[0];
  const editorialInsights = technicalInsights.filter((i) => i.id !== featuredInsight.id);
  const [expandedId, setExpandedId] = useState<string | null>(featuredInsight?.id ?? null);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.insights-up-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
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

  return (
    <section id="insights" ref={sectionRef} className="relative border-b border-surface-border/40">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/3 right-1/4 h-96 w-[600px] rounded-full bg-accent-primary/5 blur-[130px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <BookOpen className="h-3.5 w-3.5 text-accent-secondary" />
            <span>08 // Engineering Notes &amp; Explorations</span>
          </div>
          <h2 className="section-title">Engineering Notes &amp; Explorations</h2>
          <p className="section-description">
            Technical learning, engineering practices, and practical problem-solving derived directly
            from my internships, NEWSCAT, and ongoing R&amp;D work—without invented articles or statistics.
          </p>
        </div>

        {/* Featured Engineering Note */}
        {featuredInsight && (
          <div className="insights-up-reveal mb-8">
            <div className="group relative overflow-hidden rounded-2xl border border-surface-border/80 bg-surface p-6 sm:p-8 transition-all duration-300 hover:border-accent-primary/60 hover:shadow-glow-purple">
              <div className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-accent-secondary/70" />
              <div className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-accent-primary/70" />
              <div className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-accent-primary/70" />
              <div className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-accent-secondary/70" />

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                    <span className="rounded bg-accent-secondary/15 px-2.5 py-0.5 font-semibold text-accent-secondary">
                      {featuredInsight.category}
                    </span>
                    {featuredInsight.isTopicInProgress && (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        <Clock className="h-3 w-3" />
                        In Progress
                      </span>
                    )}
                  </div>

                  <h3 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
                    {featuredInsight.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                    {featuredInsight.description}
                  </p>

                  {expandedId === featuredInsight.id &&
                    featuredInsight.keyTakeaways &&
                    featuredInsight.keyTakeaways.length > 0 && (
                      <ul className="space-y-2 rounded-lg border border-surface-border/60 bg-surface-muted/40 p-4 font-mono text-xs text-text-secondary">
                        {featuredInsight.keyTakeaways.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-accent-secondary">▹</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                  {featuredInsight.tags && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {featuredInsight.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-surface-border bg-surface-muted/60 px-2.5 py-1 font-mono text-xs text-text-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expandedId === featuredInsight.id ? null : featuredInsight.id)
                      }
                      aria-expanded={expandedId === featuredInsight.id}
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-surface-muted px-3 py-1.5 text-text-primary hover:border-accent-secondary/50 hover:text-accent-secondary transition-colors cursor-pointer"
                    >
                      <span>{expandedId === featuredInsight.id ? 'Hide Notes' : 'Read Notes'}</span>
                      {expandedId === featuredInsight.id ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {featuredInsight.relatedSection && (
                      <a
                        href={featuredInsight.relatedSection}
                        className="inline-flex items-center gap-2 font-semibold text-accent-secondary hover:text-text-primary transition-colors"
                      >
                        <span>{featuredInsight.relatedLabel ?? 'View Internship Projects'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Right Practical Pattern Breakdown */}
                <div className="lg:col-span-5">
                  <div className="relative overflow-hidden rounded-xl border border-surface-border/80 bg-surface-muted/60 p-5 font-mono text-xs shadow-inner">
                    <div className="flex items-center justify-between border-b border-surface-border/60 pb-3">
                      <span className="flex items-center gap-1.5 text-text-muted">
                        <Sparkles className="h-3.5 w-3.5 text-accent-secondary" />
                        ENGINEERING_PRACTICE_LOG
                      </span>
                      <span className="text-accent-primary">React.js + MySQL</span>
                    </div>

                    <div className="mt-4 space-y-2.5 text-[11px]">
                      <div className="flex items-center justify-between rounded bg-surface p-2.5 border border-surface-border/50">
                        <span className="text-text-secondary">Pearl Thoughts:</span>
                        <span className="text-accent-secondary font-bold">Reusable React UI</span>
                      </div>
                      <div className="flex items-center justify-between rounded bg-surface p-2.5 border border-surface-border/50">
                        <span className="text-text-secondary">EntryKode IT Solution:</span>
                        <span className="text-accent-primary font-bold">MySQL Integration</span>
                      </div>
                      <div className="flex items-center justify-between rounded bg-surface p-2.5 border border-surface-border/50">
                        <span className="text-text-secondary">Quality Workflow:</span>
                        <span className="text-emerald-400 font-bold">Layer-by-Layer Debugging</span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-surface-border/60 pt-3 text-[10px]">
                      <a
                        href="#project-movie-review-portal"
                        className="text-accent-secondary hover:underline"
                      >
                        Movie Review Portal &rarr;
                      </a>
                      <a
                        href="#project-corporate-portfolio-architecture"
                        className="text-accent-primary hover:underline"
                      >
                        Responsive Portfolio &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Editorial Grid for Supporting Technical Insights */}
        <div className="insights-up-reveal grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {editorialInsights.map((insight) => {
            const IconComponent = CATEGORY_ICONS[insight.category] || BookOpen;
            const colors = CATEGORY_COLORS[insight.category] || {
              border: 'border-surface-border',
              bg: 'bg-surface-muted',
              text: 'text-text-primary',
            };
            const isExpanded = expandedId === insight.id;

            return (
              <article
                key={insight.id}
                className="group flex flex-col justify-between rounded-xl border border-surface-border/80 bg-surface p-5 transition-all duration-300 hover:border-accent-secondary/50 hover:shadow-glow-cyan"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-surface-border/50 pb-3 font-mono text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-semibold ${colors.border} ${colors.bg} ${colors.text}`}
                    >
                      <IconComponent className="h-3 w-3" />
                      <span className="truncate max-w-[110px]">{insight.category.split('&')[0]}</span>
                    </span>
                    {insight.isTopicInProgress && (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">
                        In Progress
                      </span>
                    )}
                  </div>

                  <h4 className="font-heading text-base font-bold text-text-primary group-hover:text-accent-secondary transition-colors leading-snug">
                    {insight.title}
                  </h4>

                  <p className="text-xs leading-relaxed text-text-secondary">
                    {insight.description}
                  </p>

                  {isExpanded && insight.keyTakeaways && insight.keyTakeaways.length > 0 && (
                    <ul className="space-y-1.5 rounded border border-surface-border/60 bg-surface-muted/40 p-2.5 font-mono text-[10px] text-text-secondary">
                      {insight.keyTakeaways.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-accent-secondary">▹</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {insight.tags && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {insight.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-surface-muted px-2 py-0.5 font-mono text-[9px] text-text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-surface-border/50 pt-3 font-mono text-xs">
                  {insight.keyTakeaways && insight.keyTakeaways.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : insight.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-text-secondary hover:text-accent-secondary transition-colors cursor-pointer"
                      aria-expanded={isExpanded}
                    >
                      <span>{isExpanded ? 'Hide Notes' : 'Read Notes'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  ) : (
                    <span />
                  )}

                  {insight.relatedSection && (
                    <a
                      href={insight.relatedSection}
                      className="inline-flex items-center gap-1 text-[11px] text-accent-secondary hover:underline"
                    >
                      <span>{insight.relatedLabel ?? 'Inspect'}</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
