import { useRef } from 'react';
import { ArrowDown, Play, Usb } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ScreeningConsole, ScreeningConsoleHandle } from './components/ScreeningConsole';
import { OpticalPipelineSection } from './components/OpticalPipelineSection';
import { CalibrationSection } from './components/CalibrationSection';
import { MidCtaSection } from './components/MidCtaSection';
import { ContactGuardSection } from './components/ContactGuardSection';
import { HardwareProtocolSection } from './components/HardwareProtocolSection';
import { WorkflowTiersSection } from './components/WorkflowTiersSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';

export default function App() {
  const consoleRef = useRef<ScreeningConsoleHandle>(null);

  const scrollToScreener = () => {
    const el = document.getElementById('screener');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConnect = () => {
    scrollToScreener();
    void consoleRef.current?.connectDevice();
  };

  const handleStartDemo = () => {
    scrollToScreener();
    window.setTimeout(() => {
      consoleRef.current?.startDemoScreening();
    }, 250);
  };

  const handleDownloadCSV = () => {
    consoleRef.current?.downloadCSV();
  };

  return (
    <div id="top" className="min-h-screen bg-[#fafbfc] text-[#111111]">
      <Navbar onOpenScreener={scrollToScreener} />

      <main className="pt-[76px]">
        {/* SECTION 1: HERO + INTEGRATED RAIZA SCREENING CONSOLE (Cap.so Sky Shell Aesthetic) */}
        <div className="px-4 sm:px-8 pb-6">
          <div className="relative rounded-t-[24px] rounded-b-[28px] overflow-hidden bg-[#edf1f6] border border-[#111111]/[0.05]">
            {/* Atmospheric sky backdrop */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none cap-sky-shell">
              <div className="cap-sun-glow absolute left-[84%] -top-[6%] w-[75%] aspect-square -translate-x-1/2 -translate-y-1/2" />
              <div
                className="absolute inset-0 opacity-50"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.11'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
                }}
              />
              <div className="absolute bottom-0 inset-x-0 h-[35%] bg-gradient-to-b from-transparent to-[#edf1f6]" />
            </div>

            {/* Hero Copy & CTAs */}
            <section className="relative z-10 max-w-[1020px] mx-auto text-center pt-12 sm:pt-16 pb-10 px-5">
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#161c2a]/70">
                <span>MAX30100 Optical Sensor</span>
                <span aria-hidden="true">·</span>
                <span>9600 Baud Web Serial</span>
                <span aria-hidden="true">·</span>
                <span>10s Screening</span>
              </div>

              <h1 className="mt-6 text-[42px] sm:text-[60px] font-normal leading-[0.98] tracking-[-0.03em] text-[#111111] text-balance">
                Non-invasive hemoglobin
                <span className="block font-serif-editorial italic text-[44px] sm:text-[63px] leading-[1.02] tracking-[-0.025em] mt-1">
                  screened in 10 seconds.
                </span>
              </h1>

              <p className="mt-7 max-w-[650px] mx-auto font-serif-editorial font-light text-[18px] sm:text-[19px] leading-[28.5px] text-[#3b3b3b] text-balance">
                RAIZA connects directly to your MAX30100 optical sensor in Chrome or Edge—running
                a 3-stage melanin and temperature bias scan with instant CSV record export.
              </p>

              <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={handleConnect}
                  className="cap-btn-primary h-12 px-6 rounded-[11px] text-[15.5px] font-medium inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
                >
                  <Usb className="w-4 h-4 text-[#0284c7]" />
                  Connect MAX30100
                </button>
                <button
                  type="button"
                  onClick={handleStartDemo}
                  className="cap-btn-secondary h-12 px-6 rounded-[11px] text-[15.5px] font-medium inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
                >
                  <span className="w-6 h-6 rounded-full bg-[#e8edf2] text-[#59616a] flex items-center justify-center">
                    <Play className="w-3 h-3 fill-current" />
                  </span>
                  Try Demo Screening
                </button>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-[13.5px] text-[#555555]">
                <button
                  type="button"
                  onClick={scrollToScreener}
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 decoration-[#999999] hover:text-[#168bff] cursor-pointer"
                >
                  Jump to live screening console
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>

            {/* Integrated RAIZA Optical Screening Dashboard inside Cap Workstation Frame */}
            <div className="relative z-10 px-4 sm:px-8 pb-12 sm:pb-16">
              <ScreeningConsole ref={consoleRef} />
            </div>
          </div>
        </div>

        {/* SECTION 2: 10-SECOND 3-STAGE OPTICAL PIPELINE */}
        <OpticalPipelineSection />

        {/* SECTION 3: DEMOGRAPHIC & BIAS CALIBRATION */}
        <CalibrationSection />

        {/* SECTION 4: MID-PAGE SCREENING CALL-TO-ACTION */}
        <MidCtaSection onStartDemo={handleStartDemo} onConnect={handleConnect} />

        {/* SECTION 5 & 6: CONTACT GUARD & 2.5-HOUR PROFILE CACHE */}
        <ContactGuardSection />

        {/* SECTION 7, 8 & 9: LOCAL PRIVACY, HARDWARE COMPATIBILITY & SERIAL TELEMETRY */}
        <HardwareProtocolSection />

        {/* SECTION 11: SCREENING WORKFLOW TIERS (OBSIDIAN DARK BAND) */}
        <WorkflowTiersSection
          onOpenScreener={scrollToScreener}
          onStartDemo={handleStartDemo}
          onDownloadCSV={handleDownloadCSV}
        />

        {/* SECTION 12: FREQUENTLY ASKED QUESTIONS */}
        <FaqSection />

        {/* SECTION 14 & 15: FINAL CTA & WATERMARK FOOTER */}
        <FooterSection onConnect={handleConnect} onOpenScreener={scrollToScreener} />
      </main>
    </div>
  );
}
