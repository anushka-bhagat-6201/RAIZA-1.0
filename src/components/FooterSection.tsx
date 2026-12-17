interface FooterSectionProps {
  onConnect: () => void;
  onOpenScreener: () => void;
}

export function FooterSection({ onConnect, onOpenScreener }: FooterSectionProps) {
  return (
    <>
      {/* Final Upgrade CTA (Cap final-upgrade-call-to-action inspired) */}
      <section className="px-4 sm:px-8 pb-4 bg-white mt-6">
        <div className="cap-noise-surface rounded-b-[24px] rounded-t-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-28 sm:py-36 px-5 text-center">
          <div className="max-w-[700px] mx-auto">
            <h2 className="text-[36px] sm:text-[52px] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111] text-balance">
              Ready to screen with optical precision?
            </h2>
            <p className="mt-5 font-serif-editorial text-[18px] font-light leading-relaxed text-[#111111]/70 text-balance">
              Every stage of MAX30100 hemoglobin screening—patient intake, pause-guarded optical
              timing, bias compensation, and Excel CSV export—handled in one place.
            </p>
            <div className="mt-9 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={onConnect}
                className="cap-btn-primary h-12 px-6 rounded-[12px] text-[15px] font-medium cursor-pointer whitespace-nowrap"
              >
                Connect MAX30100
              </button>
              <button
                type="button"
                onClick={onOpenScreener}
                className="cap-btn-secondary h-12 px-6 rounded-[12px] text-[15px] font-medium cursor-pointer whitespace-nowrap"
              >
                Open Live Screener
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cap.so Light Footer with large subtle watermark */}
      <footer className="relative overflow-hidden bg-[#f2f2f2] border-t border-[#e8e8e8] text-[#202020]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/3 text-[160px] sm:text-[240px] font-extrabold tracking-[0.12em] text-[#111111]/[0.04] leading-none whitespace-nowrap"
        >
          RAIZA
        </div>

        <div className="relative z-10 w-[92%] max-w-[1400px] mx-auto pt-16 pb-10">
          <div className="flex flex-col lg:flex-row justify-between gap-12 pb-14 border-b border-[#111111]/10">
            <div className="max-w-[360px]">
              <div className="inline-flex items-center gap-2 text-[22px] font-semibold tracking-[-0.03em] text-[#161c2a]">
                <span
                  aria-hidden="true"
                  className="relative block w-7 h-7 rounded-[7px] border border-[#c7d9ff] bg-white shadow-[0_0_1px_#94b9ff]"
                >
                  <span className="absolute inset-[3px] rounded-full border-2 border-[#508cff] shadow-[0_0_0_2px_#d0e2ff,inset_0_0_0_2px_#c7d7ff]" />
                </span>
                RAIZA
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#111111]/65">
                MAX30100 Optical Hemoglobin Screening System. Non-invasive 10-second screening with
                melanin and temperature bias compensation right in your browser.
              </p>
            </div>

            <nav className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <h3 className="font-semibold text-[#111111] mb-3">Interface</h3>
                <ul className="space-y-2 list-none p-0 text-[#111111]/70">
                  <li>
                    <a href="#screener" className="hover:text-[#111111]">
                      Live Screener
                    </a>
                  </li>
                  <li>
                    <a href="#pipeline" className="hover:text-[#111111]">
                      10s Optical Pipeline
                    </a>
                  </li>
                  <li>
                    <a href="#calibration" className="hover:text-[#111111]">
                      Category Calibration
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#111111] mb-3">Hardware</h3>
                <ul className="space-y-2 list-none p-0 text-[#111111]/70">
                  <li>
                    <a href="#hardware" className="hover:text-[#111111]">
                      Web Serial 9600
                    </a>
                  </li>
                  <li>
                    <a href="#hardware" className="hover:text-[#111111]">
                      Serial Commands
                    </a>
                  </li>
                  <li>
                    <a href="#hardware" className="hover:text-[#111111]">
                      CSV Export Format
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#111111] mb-3">Reference</h3>
                <ul className="space-y-2 list-none p-0 text-[#111111]/70">
                  <li>
                    <a href="#faq" className="hover:text-[#111111]">
                      Frequently Asked Questions
                    </a>
                  </li>
                  <li>
                    <a href="#top" className="hover:text-[#111111]">
                      Back to Top
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#111111]/60">
            <span>© {new Date().getFullYear()} RAIZA Optical Screening System</span>
            <div className="flex items-center gap-4 font-mono-tech">
              <span>9600 BAUD</span>
              <span>·</span>
              <span>WEB SERIAL</span>
              <span>·</span>
              <span>CSV EXPORT</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
