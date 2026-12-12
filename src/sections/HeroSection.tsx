import React, { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';
import { DeveloperCore } from '@/three/DeveloperCore';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';
import {
  ArrowRight,
  Terminal,
  MapPin,
  CircleDot,
  GraduationCap,
  Layers,
  Sparkles,
  BookOpen,
  FileDown,
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const heroContainerRef = useRef<HTMLElement>(null);
  const { resumeDocument } = usePortfolioDocuments();
  const resumeHref = resumeDocument?.blob_url || '/prabhakar-resume.pdf';

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.hero-stagger',
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: heroContainerRef }
  );

  return (
    <section
      id="hero"
      ref={heroContainerRef}
      aria-label="Hero Introduction"
      className="relative border-b border-surface-border/40 flex items-center"
    >
      <div className="section-container w-full py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Real Content Profile */}
          <div className="lg:col-span-7 flex flex-col items-start z-10">
            {/* Status / Location / Availability Header Badge */}
            <div className="hero-stagger flex flex-wrap items-center gap-2 mb-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface px-3 py-1 font-mono text-[11px] text-text-secondary shadow-card">
                <MapPin className="h-3 w-3 text-accent-secondary" />
                <span>Chennai, Tamil Nadu, India</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-400">
                <CircleDot className="h-2.5 w-2.5 animate-pulse" />
                <span className="font-medium">Open to Software &amp; ML Roles</span>
              </div>
            </div>

            {/* Eyebrow */}
            <p className="hero-stagger font-mono text-xs font-semibold uppercase tracking-wider text-accent-secondary sm:text-sm">
              M.E. Computer Science &amp; Engineering Student &bull; AI/ML Practitioner
            </p>

            {/* Heading */}
            <h1 className="hero-stagger mt-2.5 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl xl:text-6xl">
              PRABHAKAR A
            </h1>

            {/* Founder Identity */}
            <div className="hero-stagger mt-3 inline-flex items-center gap-2 rounded-md border border-accent-primary/35 bg-accent-primary/10 px-3 py-1.5 font-mono text-xs text-text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" />
              <span>
                Technology Founder —{' '}
                <a
                  href="#viswashiba-labs"
                  className="font-semibold text-accent-secondary hover:underline"
                >
                  VISWASHIBΛ LΛBS
                </a>
              </span>
            </div>

            {/* Supporting Copy */}
            <p className="hero-stagger mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-text-secondary">
              Building practical, responsive web applications and automated machine learning
              classification frameworks using NLP and Deep Learning.
            </p>

            {/* Action Buttons */}
            <div className="hero-stagger mt-6 flex flex-wrap items-center gap-3">
              <a href="#work" className="btn-primary py-2.5 px-5 text-xs">
                <span>View Selected Work</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary py-2.5 px-5 text-xs inline-flex items-center gap-2 hover:border-accent-secondary/60 hover:text-accent-secondary"
              >
                <FileDown className="h-3.5 w-3.5 text-accent-secondary" />
                <span>Resume (PDF)</span>
              </a>
              <a href="#contact" className="btn-secondary py-2.5 px-5 text-xs">
                <Terminal className="h-3.5 w-3.5 text-accent-secondary" />
                <span>Contact Me</span>
              </a>
            </div>

            {/* Compact Verified Metrics Row */}
            <div className="hero-stagger mt-8 grid w-full grid-cols-2 gap-3 sm:grid-cols-4 max-w-2xl">
              <div className="rounded-lg border border-surface-border bg-surface/80 p-3 shadow-card transition-colors hover:border-accent-secondary/40">
                <div className="flex items-center justify-between text-text-muted">
                  <span className="font-mono text-[10px] uppercase">Experience</span>
                  <Layers className="h-3.5 w-3.5 text-accent-secondary" />
                </div>
                <p className="mt-1 font-mono text-xl font-extrabold text-text-primary sm:text-2xl">
                  3
                </p>
                <p className="font-mono text-[11px] text-text-muted">Internships</p>
              </div>

              <div className="rounded-lg border border-surface-border bg-surface/80 p-3 shadow-card transition-colors hover:border-accent-primary/40">
                <div className="flex items-center justify-between text-text-muted">
                  <span className="font-mono text-[10px] uppercase">Award</span>
                  <Sparkles className="h-3.5 w-3.5 text-accent-primary" />
                </div>
                <p className="mt-1 font-mono text-lg font-extrabold text-text-primary sm:text-xl">
                  NEWSCAT
                </p>
                <p className="font-mono text-[11px] text-text-muted">Best Project Award</p>
              </div>

              <div className="rounded-lg border border-surface-border bg-surface/80 p-3 shadow-card transition-colors hover:border-accent-secondary/40">
                <div className="flex items-center justify-between text-text-muted">
                  <span className="font-mono text-[10px] uppercase">B.Tech IT</span>
                  <GraduationCap className="h-3.5 w-3.5 text-accent-secondary" />
                </div>
                <p className="mt-1 font-mono text-xl font-extrabold text-text-primary sm:text-2xl">
                  8.12
                </p>
                <p className="font-mono text-[11px] text-text-muted">CGPA (ARM College)</p>
              </div>

              <div className="rounded-lg border border-surface-border bg-surface/80 p-3 shadow-card transition-colors hover:border-accent-primary/40">
                <div className="flex items-center justify-between text-text-muted">
                  <span className="font-mono text-[10px] uppercase">Postgrad</span>
                  <BookOpen className="h-3.5 w-3.5 text-accent-primary" />
                </div>
                <p className="mt-1 font-mono text-lg font-extrabold text-text-primary sm:text-xl">
                  M.E. CSE
                </p>
                <p className="font-mono text-[11px] text-text-muted">2026–2028 (Pursuing)</p>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Procedural Developer Core */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div className="relative w-full max-w-[460px] lg:max-w-none">
              <div
                className="absolute inset-0 -z-10 m-auto h-64 w-64 rounded-full bg-accent-primary/15 blur-3xl"
                aria-hidden="true"
              />

              <DeveloperCore className="h-[340px] sm:h-[400px] lg:h-[450px] w-full" />

              <div className="mt-2 flex items-center justify-between px-2 font-mono text-[10px] text-text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary animate-pulse" />
                  Procedural R3F Engine
                </span>
                <span>Interactive 3D Core</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
