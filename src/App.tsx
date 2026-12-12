import React, { Suspense, lazy, useEffect, useState } from 'react';
import { usePortfolioData } from '@/hooks/usePortfolioData';
import { Navbar } from '@/components/Navbar';
import { ShellFooter } from '@/components/ShellFooter';
import { HeroSection } from '@/sections/HeroSection';
import { AboutSection } from '@/sections/AboutSection';
import { EducationSection } from '@/sections/EducationSection';
import { ExperienceSection } from '@/sections/ExperienceSection';
import { WorkSection } from '@/sections/WorkSection';
import { AcademicAchievementsSection } from '@/sections/AcademicAchievementsSection';
import { SkillsSection } from '@/sections/SkillsSection';
import { ProcessSection } from '@/sections/ProcessSection';
import { ViswashibaLabsSection } from '@/sections/ViswashibaLabsSection';
import { InsightsSection } from '@/sections/InsightsSection';
import { ContactSection } from '@/sections/ContactSection';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PublishedDocumentsProvider } from '@/context/PublishedDocumentsContext';

const AdminDashboard = lazy(() => import('@/pages/AdminDashboard'));

export const App: React.FC = () => {
  const { data } = usePortfolioData();
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (pathname.startsWith('/admin')) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-screen bg-background text-text-primary flex items-center justify-center font-mono text-xs">
              Loading Document Manager...
            </div>
          }
        >
          <AdminDashboard />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <PublishedDocumentsProvider>
      <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-background text-text-primary antialiased bg-procedural-grid selection:bg-accent-primary/30 selection:text-text-primary">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-md focus:border focus:border-accent-secondary focus:bg-surface focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-accent-secondary focus:shadow-glow-secondary"
      >
        Skip to main content
      </a>

      {/* CSS-Only Procedural Grain Overlay */}
      <div className="bg-noise-overlay" aria-hidden="true" />

      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="ambient-glow-primary top-12 -right-40" />
        <div className="ambient-glow-secondary top-[1200px] -left-40" />
        <div className="ambient-glow-primary top-[2600px] -right-20" />
        <div className="ambient-glow-secondary top-[4000px] -left-32" />
        <div className="ambient-glow-primary bottom-[600px] -right-20" />
      </div>

      {/* Fixed Translucent Navigation Bar */}
      <Navbar />

      {/* Main Content Area */}
      <main id="main-content" className="relative z-10 pt-16">
        <ErrorBoundary>
          <HeroSection />
          <AboutSection />
          <EducationSection />
          <ExperienceSection />
          <WorkSection />
          <AcademicAchievementsSection />
          <SkillsSection />
          <ProcessSection />
          <ViswashibaLabsSection />
          <InsightsSection />
          <ContactSection />
        </ErrorBoundary>
      </main>

      {/* Semantic Minimal Shell Footer */}
      <ShellFooter metadata={data?.metadata} />
    </div>
    </PublishedDocumentsProvider>
  );
};

export default App;
