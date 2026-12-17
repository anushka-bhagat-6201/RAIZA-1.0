import { Check } from 'lucide-react';

interface WorkflowTiersSectionProps {
  onOpenScreener: () => void;
  onStartDemo: () => void;
  onDownloadCSV: () => void;
}

const WORKFLOWS = [
  {
    name: 'Initial Screening',
    tag: '10.0s optical scan',
    description:
      'Collect patient name, age, and Male / Female / Child category before optical sensor placement.',
    actionLabel: 'Start Screening',
    actionKey: 'demo' as const,
    highlighted: false,
    items: [
      'Validates Name, Age & Category prior to scan',
      '3-stage progress across 10.0s contact window',
      'Outputs calibrated Hb (g/dL) and Temp (°C)',
      'Auto-saves Initial entry to local records',
    ],
  },
  {
    name: 'Re-evaluation Mode',
    tag: '2.5h baseline lock',
    description:
      'Re-check the same individual without leaving the results screen while preserving baseline consistency.',
    actionLabel: 'Open Screener',
    actionKey: 'screener' as const,
    highlighted: true,
    items: [
      'Sends command "W" to arm MAX30100 wait state',
      'Reads 2.5-hour local profile cache automatically',
      'Logs distinct "Re-evaluation" audit record',
      'Supports instant finger-removed pause recovery',
    ],
  },
  {
    name: 'Clinic CSV Export',
    tag: 'Excel ready',
    description:
      'Aggregate screening camps or daily clinic checkups locally and export structured spreadsheets anytime.',
    actionLabel: 'Download .csv Sheet',
    actionKey: 'csv' as const,
    highlighted: false,
    items: [
      'Persists entries across browser refreshes',
      'One-click RAIZA_Screening_Records.csv download',
      'Includes Timestamp, Category, Eval Type, Hb & Temp',
      'Reset command "R" prepares for the next patient',
    ],
  },
];

export function WorkflowTiersSection({
  onOpenScreener,
  onStartDemo,
  onDownloadCSV,
}: WorkflowTiersSectionProps) {
  const handleAction = (key: 'demo' | 'screener' | 'csv') => {
    if (key === 'demo') onStartDemo();
    else if (key === 'screener') onOpenScreener();
    else onDownloadCSV();
  };

  return (
    <section className="mt-6 bg-[#08090a] text-[#f7f8f8] py-24 sm:py-28 px-5">
      <div className="max-w-[1120px] mx-auto">
        <header className="max-w-[680px] mx-auto text-center">
          <h2 className="text-[36px] sm:text-[50px] font-normal leading-[1.04] tracking-[-0.03em] text-[#f7f8f8] text-balance">
            Built for every step of field screening
          </h2>
          <p className="mt-4 font-serif-editorial text-[18px] font-light leading-relaxed text-[#9ca3af] text-balance">
            From first patient intake to same-person re-evaluation and spreadsheet export, the entire
            workflow runs in a single unified console.
          </p>
        </header>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {WORKFLOWS.map((wf) => (
            <article
              key={wf.name}
              className={`rounded-[20px] p-7 sm:p-8 flex flex-col justify-between border transition-colors ${
                wf.highlighted
                  ? 'bg-[#111318] border-[#38bdf8]/50 shadow-[0_20px_50px_-24px_rgba(56,189,248,0.25)]'
                  : 'bg-[#0d0e11] border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-medium text-[#f7f8f8]">{wf.name}</span>
                  <span className="font-mono-tech text-xs text-[#38bdf8]">{wf.tag}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#9ca3af]">{wf.description}</p>

                <ul className="mt-6 pt-6 border-t border-white/10 space-y-3 list-none p-0">
                  {wf.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14px] leading-snug text-[#d1d5db]"
                    >
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-[#22c55e]/15 text-[#22c55e] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleAction(wf.actionKey)}
                className={`mt-8 w-full h-11 rounded-[10px] text-sm font-semibold transition-all cursor-pointer ${
                  wf.highlighted
                    ? 'bg-[#38bdf8] text-[#0f172a] hover:bg-[#7dd3fc]'
                    : 'bg-white/10 text-[#f7f8f8] border border-white/10 hover:bg-white/15'
                }`}
              >
                {wf.actionLabel}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
