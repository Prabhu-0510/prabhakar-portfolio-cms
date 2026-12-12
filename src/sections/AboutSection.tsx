import React, { useRef, useState } from 'react';
import {
  MapPin,
  GraduationCap,
  Briefcase,
  Target,
  Sparkles,
  Database,
  Cpu,
  Globe,
  Layers,
  Terminal,
  Code2,
  FileDown,
  Award,
  ArrowRight,
  CircleDot,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

export const AboutSection: React.FC = () => {
  const about = portfolioData.about;
  const personal = portfolioData.personal;
  const educationSummary = [...portfolioData.education].sort((a, b) => a.order - b.order);
  const sectionRef = useRef<HTMLElement>(null);
  const { resumeDocument } = usePortfolioDocuments();
  const resumeHref = resumeDocument?.blob_url || '/prabhakar-resume.pdf';

  // Restrained 3D tilt on portrait frame only
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.about-reveal-ltr',
        { x: -36, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -(y * 8),
      rotateY: x * 8,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setIsHovered(false);
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About Prabhakar A"
      className="relative border-b border-surface-border/40"
    >
      <div className="section-container">
        {/* Section Header */}
        <div className="section-header about-reveal-ltr">
          <div className="section-badge">
            <Terminal className="h-3.5 w-3.5 text-accent-secondary" />
            <span>01 // Dossier &amp; Background</span>
          </div>
          <h2 className="section-title">{about?.editorialHeading ?? 'Behind the Build'}</h2>
          <p className="section-description">
            From precision Tool &amp; Die Manufacturing training at NTTF to full-stack web
            engineering, NLP classification frameworks, and postgraduate Computer Science studies.
          </p>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Column 1: Premium Developer Identity Card */}
          <div className="about-reveal-ltr lg:col-span-4 flex flex-col items-center sm:items-start">
            <div
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={handleMouseLeave}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out',
              }}
              className="group relative flex flex-col justify-between w-full max-w-[360px] rounded-2xl border border-surface-border/90 bg-gradient-to-b from-surface to-background/95 p-4 shadow-card overflow-hidden hover:border-accent-secondary/50 transition-colors"
            >
              {/* Top Identity Header */}
              <div className="flex items-center justify-between font-mono text-[10px] pb-3 border-b border-surface-border/50 select-none">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CircleDot className="h-2.5 w-2.5 animate-pulse" />
                  OPEN TO WORK
                </span>
                <span className="rounded border border-accent-primary/30 bg-accent-primary/10 px-2 py-0.5 text-accent-primary font-semibold">
                  ID // PA-01
                </span>
              </div>

              {/* Large Rounded Portrait with Gradient Overlay */}
              <div className="relative my-3 aspect-[4/4.6] overflow-hidden rounded-2xl border border-surface-border/70 bg-surface-muted/60 shadow-inner flex flex-col items-center justify-center">
                {!imgError ? (
                  <div className="relative h-full w-full overflow-hidden">
                    <img
                      src="/prabhakar-portrait.jpg"
                      alt="Prabhakar A — M.E. CSE Student, AI/ML Practitioner & Founder of VISWASHIBΛ LΛBS"
                      loading="lazy"
                      decoding="async"
                      width={340}
                      height={390}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-[center_16%] scale-[1.03] transition-transform duration-500 group-hover:scale-[1.07]"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent pointer-events-none" />

                    <div className="absolute bottom-3 inset-x-3 z-10 text-left">
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent-secondary/40 bg-background/80 px-2.5 py-0.5 font-mono text-[10px] text-accent-secondary backdrop-blur-sm">
                        <MapPin className="h-2.5 w-2.5" />
                        Chennai, Tamil Nadu
                      </span>
                      <h3 className="mt-1.5 font-heading text-lg font-extrabold tracking-tight text-text-primary drop-shadow-md">
                        {personal.name}
                      </h3>
                      <p className="font-mono text-[11px] font-semibold text-accent-secondary drop-shadow-sm">
                        M.E. CSE Student &bull; AI/ML Practitioner
                      </p>
                      <p className="font-mono text-[10px] text-text-secondary mt-0.5">
                        Founder — VISWASHIBΛ LΛBS
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-procedural-dots opacity-40" />
                    <div className="relative flex flex-col items-center text-center z-10 p-4">
                      <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-surface-border bg-surface shadow-2xl">
                        <span className="font-mono text-3xl font-extrabold tracking-tighter text-text-primary">
                          PA
                        </span>
                        <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-surface bg-accent-secondary" />
                      </div>
                      <p className="mt-4 font-mono text-xs font-bold uppercase tracking-wider text-text-primary">
                        {personal.name}
                      </p>
                      <p className="font-mono text-[11px] text-accent-secondary mt-0.5">
                        AI/ML Practitioner &amp; Founder
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Technical Identity & Focus Areas */}
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span className="rounded border border-surface-border bg-surface-muted/70 px-2 py-0.5 text-text-secondary">
                    React.js &amp; Full-Stack
                  </span>
                  <span className="rounded border border-surface-border bg-surface-muted/70 px-2 py-0.5 text-text-secondary">
                    NLP &amp; Deep Learning
                  </span>
                  <span className="rounded border border-surface-border bg-surface-muted/70 px-2 py-0.5 text-text-secondary">
                    MySQL
                  </span>
                </div>

                {/* Status Indicators */}
                <div className="flex items-center justify-between font-mono text-[10px] pt-2 border-t border-surface-border/50">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    M.E. CSE (2026–2028)
                  </span>
                  <span className="text-accent-primary font-semibold">B.Tech Awardee</span>
                </div>

                {/* Resume PDF Button */}
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-accent-secondary/50 bg-accent-secondary/10 px-4 py-2.5 font-mono text-xs font-semibold text-accent-secondary transition-all hover:bg-accent-secondary hover:text-background hover:shadow-glow-cyan"
                >
                  <FileDown className="h-4 w-4" />
                  <span>View Resume (PDF)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Editorial Story (Core Narrative) */}
          <div className="about-reveal-ltr lg:col-span-5 flex flex-col space-y-6">
            <div className="rounded-lg border border-surface-border bg-surface/40 p-6">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-secondary flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-accent-secondary" />
                Technical Evolution
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-text-primary font-medium">
                {about?.storyParagraphs[0]}
              </p>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-text-secondary">
              <p>{about?.storyParagraphs[1]}</p>
              <p>{about?.storyParagraphs[2]}</p>
            </div>

            {/* Core Capability Pillars */}
            <div className="pt-2">
              <p className="font-mono text-xs uppercase tracking-wider text-text-muted mb-3">
                Core Coverage Pillars
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2.5 rounded-md border border-surface-border bg-surface p-2.5">
                  <Globe className="h-4 w-4 text-accent-secondary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Web Platforms</p>
                    <p className="text-[10px] text-text-muted">Responsive React.js UI systems</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-md border border-surface-border bg-surface p-2.5">
                  <Cpu className="h-4 w-4 text-accent-primary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Deep Learning Systems</p>
                    <p className="text-[10px] text-text-muted">DNN &amp; Bi-LSTM classifiers</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-md border border-surface-border bg-surface p-2.5">
                  <Database className="h-4 w-4 text-accent-secondary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Relational Databases</p>
                    <p className="text-[10px] text-text-muted">MySQL integration &amp; schemas</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-md border border-surface-border bg-surface p-2.5">
                  <Code2 className="h-4 w-4 text-accent-primary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">NLP Frameworks</p>
                    <p className="text-[10px] text-text-muted">Preprocessing &amp; evaluation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Facts Rail */}
          <div className="about-reveal-ltr lg:col-span-3 space-y-6">
            {/* Location Fact */}
            <div className="rounded-lg border border-surface-border bg-surface p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                <MapPin className="h-3.5 w-3.5 text-accent-secondary" />
                <span>LOCATION</span>
              </div>
              <p className="mt-2.5 text-xs font-semibold text-text-primary">
                Maraimalai Nagar, 603209
              </p>
              <p className="text-[11px] text-text-secondary">Chennai, Tamil Nadu, India</p>
            </div>

            {/* Education Summary Fact */}
            <div className="rounded-lg border border-surface-border bg-surface p-4">
              <div className="flex items-center justify-between gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                <span className="flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5 text-accent-primary" />
                  <span>ACADEMIC PATH</span>
                </span>
                <span className="text-[10px] text-accent-secondary">5 Stages</span>
              </div>
              <div className="mt-3 space-y-3">
                {educationSummary.map((edu) => (
                  <div key={edu.id} className="relative pl-3.5 border-l border-surface-border">
                    <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-accent-secondary" />
                    <p className="text-xs font-bold text-text-primary">{edu.degree}</p>
                    <p className="text-[11px] text-accent-secondary mt-0.5">
                      {edu.institution ?? edu.status}
                    </p>
                    {(edu.period || edu.grade) && (
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-text-muted">
                        {edu.period && <span>{edu.period}</span>}
                        {edu.grade && (
                          <span className="text-emerald-400 font-semibold">{edu.grade}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <a
                href="#education"
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent-secondary hover:underline"
              >
                <span>Open Timeline &amp; Documents</span>
                <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Training / Certifications Fact */}
            {about?.training && about.training.length > 0 && (
              <div className="rounded-lg border border-surface-border bg-surface p-4">
                <div className="flex items-center gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                  <Award className="h-3.5 w-3.5 text-accent-secondary" />
                  <span>TRAINING &amp; COURSES</span>
                </div>
                <div className="mt-3 space-y-3">
                  {about.training.map((t, idx) => (
                    <div key={idx} className="relative pl-3.5 border-l border-surface-border">
                      <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-accent-primary" />
                      <p className="text-xs font-semibold text-text-primary">{t.title}</p>
                      <p className="text-[11px] text-accent-secondary">{t.issuer}</p>
                      <span className="font-mono text-[10px] text-text-muted">{t.period}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experience Fact */}
            <div className="rounded-lg border border-surface-border bg-surface p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                <Briefcase className="h-3.5 w-3.5 text-accent-secondary" />
                <span>APPLIED EXPERIENCE</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded border border-surface-border bg-surface-muted/50 p-2">
                  <p className="font-mono text-base font-bold text-text-primary">3</p>
                  <p className="font-mono text-[10px] text-text-muted">Internships</p>
                </div>
                <div className="rounded border border-surface-border bg-surface-muted/50 p-2">
                  <p className="font-mono text-base font-bold text-accent-secondary">1</p>
                  <p className="font-mono text-[10px] text-text-muted">ML Framework</p>
                </div>
              </div>
            </div>

            {/* Current Focus Fact */}
            <div className="rounded-lg border border-surface-border bg-surface p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                <Target className="h-3.5 w-3.5 text-accent-primary" />
                <span>CURRENT FOCUS</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                {about?.currentFocus}
              </p>
            </div>

            {/* Outside the Code */}
            <div className="rounded-lg border border-surface-border bg-surface p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-text-muted border-b border-surface-border/60 pb-2.5">
                <Layers className="h-3.5 w-3.5 text-accent-secondary" />
                <span>LANGUAGES &amp; FOCUS</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {about?.outsideTheCode.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded border border-surface-border bg-surface-muted px-2.5 py-1 font-mono text-xs text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary"
                  >
                    <span className="h-1 w-1 rounded-full bg-accent-secondary" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
