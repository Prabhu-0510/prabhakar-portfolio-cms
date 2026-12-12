import React, { useState, useEffect } from 'react';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useActiveSection } from '@/hooks/useActiveSection';
import { NAV_ITEMS } from '@/types/navigation';
import { Menu, X, ArrowUpRight, Terminal, FileDown } from 'lucide-react';
import { usePortfolioDocuments } from '@/hooks/usePortfolioDocuments';

export const Navbar: React.FC = () => {
  const { resumeDocument } = usePortfolioDocuments();
  const resumeHref = resumeDocument?.blob_url || '/prabhakar-resume.pdf';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollProgress = useScrollProgress();
  const sectionIds = NAV_ITEMS.map((item) => item.id);
  const activeSection = useActiveSection(sectionIds);

  // Close mobile menu on window resize to desktop or Escape key
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetElement = document.querySelector(href);
    if (targetElement) {
      const navHeight = 72;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-200">
      {/* Translucent Backdrop */}
      <div className="relative border-b border-surface-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Monogram PA / Identity */}
          <a
            href="#"
            onClick={(e) => handleLinkClick(e, '#')}
            className="group flex items-center gap-2.5 outline-none focus-visible:ring-1 focus-visible:ring-accent-secondary"
            aria-label="PRABHAKAR A - Return to top"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-surface-border bg-surface font-mono text-xs font-bold tracking-wider text-text-primary transition-all duration-200 group-hover:border-accent-primary/60 group-hover:text-accent-secondary group-hover:shadow-glow-primary">
              PA
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-mono text-xs font-semibold text-text-primary group-hover:text-accent-secondary transition-colors">
                PRABHAKAR A
              </span>
              <span className="font-mono text-[10px] text-text-muted flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                M.E. CSE &bull; AI/ML &bull; Founder
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`relative px-1.5 xl:px-2.5 py-1.5 font-mono text-[11px] xl:text-xs font-medium transition-all duration-150 rounded-md whitespace-nowrap ${
                    isActive
                      ? 'text-accent-secondary bg-surface/80 border border-surface-border'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface/50'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-accent-secondary" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-surface px-3 py-1.5 font-mono text-xs font-medium text-text-secondary transition-all hover:border-accent-secondary/60 hover:text-accent-secondary hover:bg-surface-muted"
              aria-label="Download Resume PDF"
            >
              <FileDown className="h-3.5 w-3.5 text-accent-secondary" />
              <span>Resume</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="btn-talk"
            >
              <Terminal className="h-3 w-3" />
              <span>Let's Talk</span>
              <ArrowUpRight className="h-3 w-3 opacity-70" />
            </a>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-surface-border bg-surface px-2.5 py-1.5 font-mono text-xs text-text-secondary hover:text-accent-secondary"
            >
              <FileDown className="h-3.5 w-3.5 text-accent-secondary" />
              <span>Resume</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="btn-talk min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1"
            >
              <span>Talk</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-surface-border bg-surface text-text-secondary transition-colors hover:text-text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-accent-secondary cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Slim Scroll Progress Indicator (Bottom of Nav Bar) */}
        <div
          className="absolute bottom-0 left-0 h-[2px] w-full bg-surface-border/40"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-accent-primary via-accent-primary-light to-accent-secondary transition-all duration-75 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>

      {/* Mobile Navigation Drawer / Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col bg-background/95 backdrop-blur-xl border-b border-surface-border px-6 py-6 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted mb-2 px-3">
              Navigation Menu
            </p>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`flex items-center justify-between rounded-md px-3 py-2.5 font-mono text-sm transition-colors ${
                    isActive
                      ? 'bg-surface border border-surface-border text-accent-secondary font-semibold'
                      : 'text-text-secondary hover:bg-surface/50 hover:text-text-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary" />
                  ) : (
                    <span className="font-mono text-xs text-text-muted opacity-50">↗</span>
                  )}
                </a>
              );
            })}

            <div className="mt-6 pt-6 border-t border-surface-border space-y-3">
              <a
                href="/prabhakar-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 py-3 font-mono text-xs font-semibold text-accent-secondary hover:bg-accent-secondary/20"
              >
                <FileDown className="h-4 w-4" />
                <span>Download Resume (PDF)</span>
              </a>
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, '#contact')}
                className="btn-talk w-full py-3 justify-center text-xs"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Let's Talk — Direct Channel</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
