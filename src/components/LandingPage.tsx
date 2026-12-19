import React, { useState } from 'react';
import { ArrowUpRight, ArrowDown, Sparkles, ChevronRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface LandingPageProps {
  onEnterStudio: () => void;
  onOpenNewProject: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterStudio,
  onOpenNewProject,
  onOpenAuth
}) => {
  const { user, loginDemo } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleStartIdea = () => {
    if (user) {
      onOpenNewProject();
    } else {
      onOpenAuth();
    }
  };

  const handleDemoLaunch = async () => {
    if (!user) {
      await loginDemo();
    }
    onEnterStudio();
  };

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-[#171817] font-sans selection:bg-[#d9fa75] selection:text-[#171817]">
      {/* Top Announcement Bar */}
      <div className="min-h-[34px] bg-[#171817] text-[#f7f7f4] flex items-center justify-between px-4 sm:px-8 text-[10px] font-mono tracking-wider">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-1.5 bg-[#d9fa75] rounded-full inline-block animate-pulse" />
          <span>Independent by design. Intentional in every detail.</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[#c1c4bd]">
          <span>FORM STUDIO MVP ACTIVE</span>
          <span className="text-[#d9fa75]">↗</span>
        </div>
      </div>

      {/* Site Header */}
      <header className="sticky top-0 z-30 h-20 px-4 sm:px-8 flex items-center justify-between border-b border-[#d9dbd5] bg-[#f7f7f4]/90 backdrop-blur-md">
        <button
          onClick={onEnterStudio}
          className="flex items-center gap-2.5 text-left focus:outline-none group"
        >
          {/* Form Orbital Logo Mark */}
          <span className="w-6 h-6 border border-[#171817] rounded-full flex items-center justify-center gap-[2px] -rotate-35 group-hover:rotate-0 transition-transform">
            <i className="block w-[3px] h-[7px] bg-[#171817] rounded-full" />
            <i className="block w-[3px] h-[13px] bg-[#171817] rounded-full" />
            <i className="block w-[3px] h-[9px] bg-[#171817] rounded-full" />
          </span>
          <span className="text-xs font-extrabold tracking-wider text-[#171817]">
            FORM<span className="text-[9px] font-medium text-[#858780] tracking-normal"> / IDEA STUDIO</span>
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#525650]">
          <a href="#approach" className="hover:text-[#899e4a] transition-colors">Methodology</a>
          <a href="#services" className="hover:text-[#899e4a] transition-colors">Studio Pillars</a>
          <a href="#work" className="hover:text-[#899e4a] transition-colors">Selected Concepts</a>
          
          <button
            onClick={handleStartIdea}
            className="flex items-center gap-3 px-4 py-2 border border-[#171817] rounded-full text-[#171817] hover:bg-[#171817] hover:text-white transition-all text-xs font-semibold"
          >
            <span>Start an Idea</span>
            <span>↗</span>
          </button>

          <button
            onClick={handleDemoLaunch}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#171817] rounded-full text-xs font-bold transition-all shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{user ? 'Open Studio' : 'Explore Demo'}</span>
          </button>
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#171817]"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#d9dbd5] bg-[#f7f7f4] px-6 py-4 space-y-3">
          <a
            href="#approach"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm text-[#525650] py-1"
          >
            Methodology
          </a>
          <a
            href="#services"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm text-[#525650] py-1"
          >
            Studio Pillars
          </a>
          <a
            href="#work"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm text-[#525650] py-1"
          >
            Selected Concepts
          </a>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleStartIdea();
              }}
              className="w-full py-2.5 border border-[#171817] rounded-full text-xs font-bold text-center"
            >
              Start with an Idea ↗
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleDemoLaunch();
              }}
              className="w-full py-2.5 bg-[#d9fa75] rounded-full text-xs font-bold text-center"
            >
              Launch Studio Workspace ↗
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-widest text-[#646961]">
              <span className="w-6 h-[1px] bg-[#171817]" />
              <span>UNDERSTAND · EXAMINE · BUILD</span>
            </div>

            <h1 className="text-5xl sm:text-7xl font-semibold tracking-tighter leading-[0.98] text-[#171817]">
              Make your next<br />
              <em className="font-serif font-normal italic">move</em> mean more<span className="text-[#899e4a]">.</span>
            </h1>

            <p className="max-w-md text-base leading-relaxed text-[#626660]">
              Form is an idea development studio designed to help adults transform early-stage ideas, aspirations, and initiatives into thoughtful, well-examined, validated, and actionable outcomes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={handleStartIdea}
                className="inline-flex items-center gap-6 px-6 py-3.5 rounded-full bg-[#171817] hover:bg-[#343934] text-white text-xs font-bold transition-all shadow-sm"
              >
                <span>Start with an idea</span>
                <span className="text-base leading-none">↗</span>
              </button>

              <button
                onClick={handleDemoLaunch}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#171817] hover:bg-[#e9ebe5] text-[#171817] text-xs font-bold transition-all"
              >
                <span>Explore the studio</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-[#81857c] pt-8">
              <span className="text-[#899e4a] text-sm">✳</span>
              <span>A disciplined development environment powered by Gemini AI.</span>
            </div>
          </div>

          {/* Right Column: Hero Visual Artwork */}
          <div className="lg:col-span-5 relative">
            <div className="flex justify-between font-mono text-[9px] tracking-wider text-[#888b84] pb-2">
              <span>FIG. 01 / ORIENTATION</span>
              <span>36° 12' N</span>
            </div>

            <div className="relative h-[380px] sm:h-[430px] rounded-lg overflow-hidden border border-[#e1e3dc] bg-[#eceee8] shadow-xs">
              <img
                src="/assets/01_hero_orbit.svg"
                alt="Abstract orbital artwork with luminous intersecting rings"
                className="w-full h-full object-cover"
              />

              <div className="absolute top-[20%] left-[8%] bg-[#f7f7f4]/95 backdrop-blur-xs px-3 py-2 rounded font-mono text-[9px] tracking-wider shadow-sm flex items-center gap-2 border border-[#d9dbd5]">
                <span className="w-1.5 h-1.5 bg-[#899e4a] rounded-full" />
                <span>FIND THE SIGNAL</span>
              </div>

              <div className="absolute bottom-[16%] right-[8%] bg-[#f7f7f4]/95 backdrop-blur-xs px-3 py-2 rounded font-mono text-[9px] tracking-wider shadow-sm border border-[#d9dbd5]">
                IDEAS IN MOTION <span className="text-[#899e4a]">↗</span>
              </div>
            </div>

            <div className="flex justify-between font-mono text-[9px] text-[#888b84] pt-2">
              <span>Curiosity, made tangible.</span>
              <span>01 — 06</span>
            </div>
          </div>
        </div>
      </section>

      {/* Intro Band: The Point of View */}
      <section className="bg-[#eceee8] py-20 border-y border-[#d9dbd5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-3">
              <span className="font-mono text-[10px] tracking-widest text-[#646961] block">
                THE POINT OF VIEW <span>01 / 04</span>
              </span>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-snug">
                Good work doesn’t start with more noise.<br />
                <span className="font-serif italic font-normal text-[#777b70]">
                  It starts with a clearer point of view.
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-[#696d65] max-w-lg">
                There’s a better way to build: get close to the real problem, separate unverified assumptions from verified evidence, and create something useful enough to last. That’s the work Form is built to do.
              </p>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <div className="rounded border border-[#d0d3cb] overflow-hidden bg-[#e4e7e0]">
                <img
                  src="/assets/02_signal_field.svg"
                  alt="Abstract lines converging into a focused signal"
                  className="w-full h-28 object-cover"
                />
              </div>
              <span className="font-mono text-[8px] tracking-wider text-[#888c82] block">
                LESS FRICTION. MORE DIRECTION.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Approach Section: The Six-Stage Methodology */}
      <section id="approach" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-[#646961]">
              HOW FORM WORKS <span>02 / 04</span>
            </span>
            <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight mt-3">
              Clarity first.<br />
              <em className="font-serif italic font-normal text-[#777b70]">Momentum follows.</em>
            </h2>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-[#777b73]">
            A considered process from first question to finished execution — built around your goals, not a one-size-fits-all business plan template.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#d9dbd5]">
          <article className="p-8 border-b md:border-b-0 md:border-r border-[#d9dbd5] space-y-4">
            <span className="font-mono text-[10px] text-[#858980]">01 / 06</span>
            <div className="text-3xl text-[#899e4a]">◎</div>
            <h3 className="text-lg font-bold tracking-tight">Get aligned</h3>
            <p className="text-xs leading-relaxed text-[#777b73]">
              Understand what matters, why it matters to you, who it serves, and what meaningful success looks like.
            </p>
            <span className="font-mono text-[8px] tracking-wider text-[#858980] block pt-4">
              STAGE 1 & 2: DISCOVER / CLARIFY
            </span>
          </article>

          <article className="p-8 border-b md:border-b-0 md:border-r border-[#d9dbd5] space-y-4">
            <span className="font-mono text-[10px] text-[#858980]">02 / 06</span>
            <div className="text-3xl text-[#899e4a]">⌁</div>
            <h3 className="text-lg font-bold tracking-tight">Challenge constructively</h3>
            <p className="text-xs leading-relaxed text-[#777b73]">
              Stress-test the idea against practical failure points, surface unverified assumptions, and design small tests.
            </p>
            <span className="font-mono text-[8px] tracking-wider text-[#858980] block pt-4">
              STAGE 3 & 4: EXAMINE / DEVELOP
            </span>
          </article>

          <article className="p-8 space-y-4">
            <span className="font-mono text-[10px] text-[#858980]">03 / 06</span>
            <div className="text-3xl text-[#899e4a]">↗</div>
            <h3 className="text-lg font-bold tracking-tight">Make it real</h3>
            <p className="text-xs leading-relaxed text-[#777b73]">
              Validate with evidence, confirm non-negotiable decisions, and sequence a realistic execution roadmap.
            </p>
            <span className="font-mono text-[8px] tracking-wider text-[#858980] block pt-4">
              STAGE 5 & 6: VALIDATE / BUILD
            </span>
          </article>
        </div>
      </section>

      {/* Services / Studio Pillars Section (Dark Palette) */}
      <section id="services" className="bg-[#171a19] text-[#f6f7f1] py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="font-mono text-[10px] tracking-widest text-[#c2c6bd]">
                STUDIO PILLARS <span>03 / 04</span>
              </span>
              <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
                From the first<br />
                sketch to the<br />
                <em className="font-serif italic font-normal text-[#d9fa75]">finished picture.</em>
              </h2>
              <p className="text-xs leading-relaxed text-[#b6bbb2] max-w-sm">
                Bring a challenge, a half-formed aspiration, or a clear initiative that needs rigorous development. We will examine, test, and structure it together.
              </p>
              <button
                onClick={handleStartIdea}
                className="inline-flex items-center gap-4 px-6 py-3 rounded-full bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#1b1d19] text-xs font-bold transition-all"
              >
                <span>Develop your idea</span>
                <span>↗</span>
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#3b403a]">
              <div
                onClick={handleDemoLaunch}
                className="group py-6 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <span className="font-mono text-xs text-[#9ea59a]">01</span>
                  <div>
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d9fa75] transition-colors">
                      Intent & Boundary Discovery
                    </h4>
                    <p className="text-xs text-[#a8aea4] mt-0.5">
                      Preserve your voice. Clarify core beneficiaries and explicit non-goals.
                    </p>
                  </div>
                </div>
                <span className="text-[#d9fa75] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                  ↗
                </span>
              </div>

              <div
                onClick={handleDemoLaunch}
                className="group py-6 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <span className="font-mono text-xs text-[#9ea59a]">02</span>
                  <div>
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d9fa75] transition-colors">
                      Assumption & Evidence Rigor
                    </h4>
                    <p className="text-xs text-[#a8aea4] mt-0.5">
                      Separate hypotheses from verified facts. Avoid premature commitment.
                    </p>
                  </div>
                </div>
                <span className="text-[#d9fa75] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                  ↗
                </span>
              </div>

              <div
                onClick={handleDemoLaunch}
                className="group py-6 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <span className="font-mono text-xs text-[#9ea59a]">03</span>
                  <div>
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d9fa75] transition-colors">
                      Decision Governance & Integrity
                    </h4>
                    <p className="text-xs text-[#a8aea4] mt-0.5">
                      AI proposes; you confirm. Clear audit trails for every key milestone.
                    </p>
                  </div>
                </div>
                <span className="text-[#d9fa75] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                  ↗
                </span>
              </div>

              <div
                onClick={handleDemoLaunch}
                className="group py-6 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <span className="font-mono text-xs text-[#9ea59a]">04</span>
                  <div>
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d9fa75] transition-colors">
                      Readiness Diagnostics & Roadmap
                    </h4>
                    <p className="text-xs text-[#a8aea4] mt-0.5">
                      10-dimension maturity evaluation and sequenced action priorities.
                    </p>
                  </div>
                </div>
                <span className="text-[#d9fa75] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                  ↗
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selected Work & Visual Concepts */}
      <section id="work" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-[#646961]">
              A FEW WAYS IDEAS TAKE SHAPE <span>04 / 04</span>
            </span>
            <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight mt-3">
              Different challenges.<br />
              <em className="font-serif italic font-normal text-[#777b70]">One thoughtful approach.</em>
            </h2>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-[#777b73]">
            Form adapts whether you are launching a community collective, a creative enterprise, a physical tool exchange, or an educational program.
          </p>
        </div>

        {/* Visual Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="space-y-3">
            <div className="relative rounded-lg overflow-hidden border border-[#e0e2db] bg-[#e9ebe5] h-72">
              <img
                src="/assets/03_modular_cards.svg"
                alt="Abstract modular panels and geometric design forms"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 bg-[#f7f7f0]/90 px-2.5 py-1 font-mono text-[9px] tracking-wider rounded">
                CASE STUDY / 01
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <h3 className="text-sm font-bold text-[#171817]">Solaris Community Tool & Workshop Exchange</h3>
                <p className="text-xs text-[#858980]">Cooperative Lending · Safety Protocols · Legal Waivers</p>
              </div>
              <button
                onClick={handleDemoLaunch}
                className="w-8 h-8 rounded-full border border-[#d9dbd5] flex items-center justify-center hover:bg-[#171817] hover:text-white transition-colors"
                title="Explore Solaris Case Study in Studio"
              >
                ↗
              </button>
            </div>
          </article>

          <article className="space-y-3">
            <div className="relative rounded-lg overflow-hidden border border-[#e0e2db] bg-[#e9ebe5] h-72">
              <img
                src="/assets/04_abstract_portal.svg"
                alt="A luminous abstract portal with layered curves"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 bg-[#f7f7f0]/90 px-2.5 py-1 font-mono text-[9px] tracking-wider rounded">
                CASE STUDY / 02
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <h3 className="text-sm font-bold text-[#171817]">Atelier Clay & Craft Foundry</h3>
                <p className="text-xs text-[#858980]">Studio Co-op · Kiln Scheduling · Membership Tiers</p>
              </div>
              <button
                onClick={handleStartIdea}
                className="w-8 h-8 rounded-full border border-[#d9dbd5] flex items-center justify-center hover:bg-[#171817] hover:text-white transition-colors"
              >
                ↗
              </button>
            </div>
          </article>
        </div>

        {/* Color Study Note */}
        <div className="mt-16 pt-8 border-t border-[#d9dbd5] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-3">
            <img
              src="/assets/06_color_study.svg"
              alt="Abstract color and form study"
              className="w-full h-24 object-cover rounded border border-[#d5d8cf]"
            />
          </div>
          <div className="md:col-span-9 text-xs leading-relaxed text-[#73776f]">
            <span className="font-mono text-[9px] tracking-wider uppercase text-[#171817] block mb-1 font-bold">
              A Note on the Form Environment
            </span>
            Form unites creative agency with logical rigor. You retain ownership of every goal, value, and non-negotiable, while Gemini acts as your persistent, challenging development partner.
          </div>
        </div>
      </section>

      {/* Big Lime Call to Action */}
      <section className="bg-[#d9fa75] py-24 relative overflow-hidden border-t border-[#879b49]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex justify-between items-center font-mono text-[10px] text-[#505c2d]">
            <span>THE NEXT STEP</span>
            <span>OPEN TO YOUR IDEAS</span>
          </div>

          <h2 className="text-5xl sm:text-7xl font-semibold tracking-tighter text-[#171817] my-10 max-w-2xl leading-[0.98]">
            Have something<br />
            worth <em className="font-serif italic font-normal text-[#52642c]">building?</em>
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 pt-4">
            <p className="max-w-md text-sm text-[#4f5a32] leading-relaxed">
              Tell Form what you are working on, what feels ambiguous, or where you want to go. We will start there — one clear question at a time.
            </p>

            <button
              onClick={handleStartIdea}
              className="inline-flex items-center gap-6 px-8 py-4 rounded-full bg-[#171817] hover:bg-[#353b2a] text-white text-xs font-bold transition-all shadow-md self-start sm:self-auto"
            >
              <span>Launch Form Studio</span>
              <span className="text-lg">↗</span>
            </button>
          </div>
        </div>

        {/* Decorative Orbital SVG watermark */}
        <div className="absolute -right-24 -bottom-24 w-96 h-96 border border-[#879b49] rounded-full opacity-40 pointer-events-none" />
      </section>

      {/* Footer */}
      <footer className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#858980]">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-[#171817]">FORM STUDIO</span>
          <span>•</span>
          <span>Independent thinking. Intentional work.</span>
        </div>
        <div className="flex items-center gap-6 font-mono text-[10px]">
          <a href="#top" className="hover:text-[#171817]">BACK TO TOP ↑</a>
          <span>© {new Date().getFullYear()} FORM STUDIO</span>
        </div>
      </footer>
    </div>
  );
};
