import React from 'react';
import { ArrowUp, Terminal, ShieldCheck } from 'lucide-react';
import { PortfolioData } from '@/types/portfolio';

interface ShellFooterProps {
  metadata?: PortfolioData['metadata'];
}

export const ShellFooter: React.FC<ShellFooterProps> = ({ metadata }) => {
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-surface-border bg-surface/90 py-8 text-xs text-text-muted">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        {/* Left: Identity & Monogram */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-7 w-7 items-center justify-center rounded border border-surface-border bg-surface font-mono text-[11px] font-bold text-accent-secondary">
            PA
          </div>
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-text-primary">
              <Terminal className="h-3.5 w-3.5 text-accent-primary" />
              <span>Prabhakar A</span>
              <span className="text-text-muted">•</span>
              <span className="text-accent-secondary">VISWASHIBΛ LΛBS</span>
            </div>
            <p className="font-mono text-[11px] text-text-muted mt-0.5">
              Maraimalai Nagar, Tamil Nadu, India
            </p>
          </div>
        </div>

        {/* Center: Low-Cost Rotating CSS Wireframe Ring Motif */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-8 w-8 items-center justify-center" aria-hidden="true">
            {/* Outer slowly rotating CSS ellipse ring */}
            <div className="absolute inset-0 rounded-full border border-accent-secondary/50 border-dashed animate-spin [animation-duration:12s]" />
            {/* Inner counter-rotating ring */}
            <div className="h-4 w-4 rounded-full border border-accent-primary/70 animate-spin [animation-duration:8s] [animation-direction:reverse]" />
            {/* Central glowing core dot */}
            <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary animate-pulse" />
          </div>
          <span className="font-mono text-[11px] text-text-muted hidden md:inline-block">
            &copy; {currentYear} Prabhakar A &bull; All Rights Reserved
          </span>
        </div>

        {/* Right: Security & Functional Back to Top Button */}
        <div className="flex items-center gap-4 font-mono text-xs">
          <span className="hidden sm:flex items-center gap-1.5 text-text-muted text-[11px]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Engine v{metadata?.version ?? '2.0.0'}</span>
          </span>

          <button
            onClick={handleBackToTop}
            aria-label="Back to top of portfolio"
            className="group flex items-center gap-2 rounded-lg border border-surface-border bg-surface-card px-3 py-1.5 text-xs text-text-secondary transition-all hover:border-accent-secondary/60 hover:text-text-primary hover:shadow-glow-cyan cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 text-accent-secondary" />
          </button>
        </div>
      </div>
    </footer>
  );
};
