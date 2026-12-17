const FAQS = [
  [
    'Which browsers support connecting to the MAX30100 device?',
    'RAIZA uses the Web Serial API at 9600 baud, which is supported in Google Chrome and Microsoft Edge on desktop. Make sure any Arduino IDE or external Serial Monitor tab is closed before clicking Connect Device.',
  ],
  [
    'What happens if a patient lifts their finger mid-scan?',
    'When the hardware reports FINGER_REMOVED, the 10.0-second optical contact timer immediately pauses and displays a red warning banner. Once the finger returns (FINGER_RESUMED), the scan continues from where it paused.',
  ],
  [
    'Why do Male, Female, and Child categories change the calibration?',
    'Each category establishes its expected hemoglobin screening interval (Male: 13–15 g/dL, Female: 10–13 g/dL, Child: 14–16 g/dL) and pairs with Stage 3 melanin and temperature mean bias shifting.',
  ],
  [
    'How does Re-evaluate the Same Person work?',
    'Clicking Re-evaluate sends the "W" command to the MAX30100 controller and waits for the patient to lift and replace their finger. Because RAIZA caches each person profile for 2.5 hours, the re-evaluation returns consistent baseline readings while logging a separate Re-evaluation entry.',
  ],
  [
    'Where are patient screening records stored and how do I export them?',
    'All screening entries are stored locally in your browser (raiza_records) with zero external server uploads. Click Download Excel Sheet (.csv) in the console footer at any time to export RAIZA_Screening_Records.csv.',
  ],
];

export function FaqSection() {
  return (
    <section id="faq" className="px-4 sm:px-8 mt-6 scroll-mt-24">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-20 sm:py-28 px-5">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-12 lg:gap-20">
          <div className="lg:sticky lg:top-28 self-start">
            <h2 className="text-[34px] sm:text-[46px] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111] text-balance">
              Questions? We&apos;ve got answers.
            </h2>
            <p className="mt-5 max-w-[320px] font-serif-editorial text-[16px] font-light leading-relaxed text-[#111111]/72">
              Everything you need to know about MAX30100 pairing, 10-second optical scans, and
              local CSV logging.
            </p>
          </div>

          <div className="divide-y divide-[#111111]/10 border-t border-b border-[#111111]/10">
            {FAQS.map(([question, answer]) => (
              <details key={question} className="group py-6">
                <summary className="list-none flex items-center justify-between gap-4 cursor-pointer text-[17px] sm:text-[18px] font-medium text-[#111111] select-none">
                  <span>{question}</span>
                  <span
                    aria-hidden="true"
                    className="relative w-5 h-5 shrink-0 flex items-center justify-center text-[#111111]/60"
                  >
                    <span className="block w-3.5 h-[1.5px] bg-current" />
                    <span className="absolute w-[1.5px] h-3.5 bg-current transition-transform duration-200 group-open:rotate-90 group-open:opacity-0" />
                  </span>
                </summary>
                <p className="mt-3 pr-8 font-serif-editorial text-[16px] font-light leading-[1.6] text-[#111111]/72">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
