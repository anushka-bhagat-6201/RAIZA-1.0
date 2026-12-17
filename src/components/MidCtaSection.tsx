import { Play } from 'lucide-react';

interface MidCtaSectionProps {
  onStartDemo: () => void;
  onConnect: () => void;
}

export function MidCtaSection({ onStartDemo, onConnect }: MidCtaSectionProps) {
  return (
    <section className="px-4 sm:px-8 mt-6">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-10 px-5">
        <div className="max-w-[1060px] mx-auto bg-white rounded-[24px] p-8 sm:p-10 shadow-[0_0_0_1px_rgba(17,17,17,0.06),0_1px_2px_rgba(17,17,17,0.03)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-[26px] sm:text-[34px] font-normal leading-[1.04] tracking-[-0.03em] text-[#111111] m-0">
              Try a screening right in your browser
            </h2>
            <p className="mt-3 max-w-[540px] font-serif-editorial text-[16.5px] font-light leading-[1.5] text-[#111111]/72">
              Pair your MAX30100 USB device at 9600 baud or launch the built-in 10-second simulator
              above—results stay local and export to Excel CSV in one click.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={onConnect}
              className="cap-btn-primary h-12 px-6 rounded-[12px] text-[15px] font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              Connect MAX30100
            </button>
            <button
              type="button"
              onClick={onStartDemo}
              className="cap-btn-secondary h-12 px-5 rounded-[12px] text-[15px] font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 text-[#1d4ed8]" />
              Simulate Scan
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
