import { useEffect, useState } from 'react';

interface NavbarProps {
  onOpenScreener: () => void;
}

export function Navbar({ onOpenScreener }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed z-50 flex items-center justify-between gap-8 transition-all duration-300 ${
        scrolled
          ? 'top-4 left-6 right-6 max-w-[1200px] mx-auto h-16 px-5 rounded-[20px] bg-[#fafbfc]/92 backdrop-blur-lg border border-[#d7d9dd] shadow-[0_6px_20px_rgba(24,35,49,0.06)]'
          : 'top-0 left-0 right-0 h-[76px] px-6 lg:px-8 bg-transparent'
      }`}
    >
      {/* Zone 1: Single text element wordmark + Cap-style optical lens mark */}
      <a
        href="#top"
        className="inline-flex items-center gap-2 text-[22px] font-semibold tracking-[-0.03em] text-[#161c2a] whitespace-nowrap shrink-0"
      >
        <span
          aria-hidden="true"
          className="relative block w-7 h-7 rounded-[7px] border border-[#c7d9ff] bg-white shadow-[0_0_1px_#94b9ff]"
        >
          <span className="absolute inset-[3px] rounded-full border-2 border-[#508cff] shadow-[0_0_0_2px_#d0e2ff,inset_0_0_0_2px_#c7d7ff]" />
        </span>
        RAIZA
      </a>

      {/* Zone 2: 5 concise single-line nav links */}
      <nav className="hidden md:flex items-center gap-6 text-[15px] font-medium text-[#111111]/75">
        <a
          href="#screener"
          className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Screener
        </a>
        <a
          href="#pipeline"
          className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Pipeline
        </a>
        <a
          href="#calibration"
          className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Calibration
        </a>
        <a
          href="#hardware"
          className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          Hardware
        </a>
        <a
          href="#faq"
          className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
        >
          FAQ
        </a>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenScreener}
          className="px-4 py-2.5 rounded-[11px] bg-[#222222] text-white text-[14px] font-medium hover:brightness-90 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Screener
        </button>
      </div>
    </header>
  );
}
