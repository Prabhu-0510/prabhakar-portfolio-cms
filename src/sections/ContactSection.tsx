import React, { useRef, useState } from 'react';
import {
  Mail,
  ArrowRight,
  MapPin,
  CheckCircle,
  Copy,
  Check,
  Send,
  Terminal,
  AlertCircle,
  Linkedin,
  Phone,
  FileDown,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { gsap, prefersReducedMotion, useGSAP } from '@/utils/scrollAnimations';

export const ContactSection: React.FC = () => {
  const { personal } = portfolioData;
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [formStatus, setFormStatus] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '.contact-scale-reveal',
        { scale: 0.94, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setFormStatus('Please provide your name and a brief message.');
      return;
    }

    // Direct client mailto dispatch without claiming fake server submission
    const mailtoUrl = `mailto:${personal.email}?subject=${encodeURIComponent(
      subject || `Engineering Inquiry from ${name}`
    )}&body=${encodeURIComponent(`Hello Prabhakar,\n\n${message}\n\nBest regards,\n${name}`)}`;

    window.location.href = mailtoUrl;
    setFormStatus('Redirecting to your default email client with your prefilled message...');
  };

  return (
    <section id="contact" ref={sectionRef} className="relative border-b border-surface-border/40">
      {/* Background ambient glow wrapper - clipped */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 right-1/4 h-96 w-[550px] rounded-full bg-accent-secondary/5 blur-[140px]" />
      </div>

      <div className="section-container relative z-10">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-badge">
            <Mail className="h-3.5 w-3.5 text-accent-secondary" />
            <span>09 // Direct Communication Channel</span>
          </div>
          <h2 className="section-title">Let's Build Something Useful.</h2>
          <p className="section-description">
            Connect with Prabhakar A for software engineering opportunities, AI/ML research collaborations,
            and discussions around the practical engineering initiatives under VISWASHIBΛ LΛBS.
          </p>
        </div>

        <div className="contact-scale-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Contact Hub & Profile Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-surface-border/80 bg-surface-card p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-surface-border/60 pb-4 font-mono text-xs">
                <span className="text-text-muted">DIRECT ROUTE // VERIFIED</span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  AVAILABLE FOR COLLABORATION
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <h3 className="font-heading text-xl font-bold text-text-primary">
                    Prabhakar A
                  </h3>
                  <p className="font-mono text-xs text-accent-secondary mt-0.5">
                    M.E. CSE Student, AI/ML Practitioner &amp; Technology Founder
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
                  I am interested in developing useful software, exploring applied AI/ML classification
                  frameworks, and researching practical engineering solutions through disciplined development
                  and VISWASHIBΛ LΛBS.
                </p>

                {/* Direct Action Channels */}
                <div className="pt-2 space-y-2.5">
                  <a
                    href={`mailto:${personal.email}`}
                    className="btn-talk w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-2"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Send Email ({personal.email})</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href="https://www.linkedin.com/in/prabhakar0510"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary py-2 px-3 text-xs inline-flex items-center justify-center gap-1.5 font-mono hover:border-accent-secondary/60 hover:text-accent-secondary"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-accent-secondary" />
                      <span>LinkedIn Profile</span>
                    </a>

                    <a
                      href="tel:+916385604103"
                      className="btn-secondary py-2 px-3 text-xs inline-flex items-center justify-center gap-1.5 font-mono hover:border-accent-secondary/60 hover:text-accent-secondary"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      <span>+91 6385604103</span>
                    </a>
                  </div>

                  <a
                    href="/prabhakar-resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 py-2.5 px-4 font-mono text-xs font-semibold text-accent-secondary hover:bg-accent-secondary/20 hover:border-accent-secondary"
                  >
                    <FileDown className="h-4 w-4" />
                    <span>Download Official Resume (PDF)</span>
                  </a>

                  <button
                    onClick={handleCopyEmail}
                    className="btn-secondary w-full py-2 px-4 text-xs inline-flex items-center justify-center gap-2 font-mono cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Email Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-text-muted" />
                        <span>Copy Email Address</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Verified Location & Metadata */}
              <div className="mt-8 border-t border-surface-border/60 pt-6 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">LOCATION:</span>
                  <span className="flex items-center gap-1.5 text-text-primary">
                    <MapPin className="h-3.5 w-3.5 text-accent-secondary" />
                    {personal.location}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">ACADEMICS:</span>
                  <span className="text-text-primary">M.E. CSE (2026–2028)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">VENTURE VISION:</span>
                  <span className="text-accent-primary font-bold">VISWASHIBΛ LΛBS</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">VERIFIED STATUS:</span>
                  <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle className="h-3 w-3" />
                    OPEN TO WORK
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Pre-formatted Email Dispatch Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-surface-border/80 bg-surface-card p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-surface-border/60 pb-3 font-mono text-xs text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-accent-secondary" />
                  PRE-FORMATTED CLIENT ROUTING
                </span>
                <span className="rounded bg-surface-muted px-2 py-0.5 text-[10px] text-accent-secondary">
                  Direct Mailto Protocol
                </span>
              </div>

              <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name or organization"
                    className="w-full rounded-lg border border-surface-border bg-surface-muted/60 px-3.5 py-2.5 font-mono text-base sm:text-xs text-text-primary placeholder:text-text-muted/60 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5"
                  >
                    Topic / Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Software Opportunity / VISWASHIBΛ LΛBS Discussion"
                    className="w-full rounded-lg border border-surface-border bg-surface-muted/60 px-3.5 py-2.5 font-mono text-base sm:text-xs text-text-primary placeholder:text-text-muted/60 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5"
                  >
                    Message Details *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your inquiry, project scope, or technical topic..."
                    className="w-full rounded-lg border border-surface-border bg-surface-muted/60 px-3.5 py-2.5 font-mono text-base sm:text-xs text-text-primary placeholder:text-text-muted/60 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary resize-none"
                  />
                </div>

                {formStatus && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 rounded-lg border border-accent-secondary/30 bg-accent-secondary/10 p-3 font-mono text-xs text-accent-secondary"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formStatus}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <button
                    type="submit"
                    className="btn-primary py-2.5 px-6 text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Open Email Client</span>
                  </button>

                  <span className="font-mono text-[11px] text-text-muted">
                    Direct routing to <strong className="text-text-primary">{personal.email}</strong>
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
