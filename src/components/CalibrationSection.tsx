import { useState } from 'react';
import { Sliders } from 'lucide-react';
import { CATEGORIES, CategoryName } from '../types/raiza';

const DEMOGRAPHIC_DETAILS: Record<
  CategoryName,
  {
    midpoint: string;
    curveOffset: number;
    summary: string;
  }
> = {
  Male: {
    midpoint: '14.0 g/dL',
    curveOffset: 0,
    summary:
      'Calibrated for adult male screening reference intervals (13.0–15.0 g/dL) with skin-tone optical offset compensation.',
  },
  Female: {
    midpoint: '11.5 g/dL',
    curveOffset: 16,
    summary:
      'Calibrated for adult female screening intervals (10.0–13.0 g/dL) for early non-invasive anemia screening.',
  },
  Child: {
    midpoint: '15.0 g/dL',
    curveOffset: -10,
    summary:
      'Calibrated for pediatric optical screening bounds (14.0–16.0 g/dL) with gentle contact pressure tolerance.',
  },
};

export function CalibrationSection() {
  const [selectedCat, setSelectedCat] = useState<CategoryName>('Male');
  const [tempC, setTempC] = useState(36.7);
  const [melaninIndex, setMelaninIndex] = useState(42);

  const activeCategory = CATEGORIES.find((c) => c.cat === selectedCat) ?? CATEGORIES[0];
  const detail = DEMOGRAPHIC_DETAILS[selectedCat];

  const tempBias = ((tempC - 36.6) * 0.18).toFixed(2);
  const melaninBias = ((melaninIndex - 40) * 0.015).toFixed(2);

  return (
    <section id="calibration" className="px-4 sm:px-8 mt-6 scroll-mt-24">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-20 sm:py-28 px-5">
        <div className="max-w-[1120px] mx-auto">
          <header className="max-w-[760px] mx-auto text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0369a1]">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] text-white grid place-items-center">
                <Sliders className="w-3.5 h-3.5" />
              </span>
              Demographic &amp; Bias Calibration
            </div>
            <h2 className="mt-6 text-[36px] sm:text-[52px] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111] text-balance">
              Adjusted for melanin, temperature, and category.
            </h2>
            <p className="mt-5 max-w-[600px] font-serif-editorial text-[18px] leading-[27px] font-light text-[#111111]/65 text-balance">
              Optical hemoglobin estimation depends on patient context. Select{' '}
              <strong className="font-normal text-[#0369a1]">Male, Female, or Child</strong> to
              apply targeted reference bands and Stage 3 mean bias shifting.
            </p>
          </header>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Interactive Demographic & Bias Controls */}
            <div className="lg:col-span-5 bg-white rounded-[20px] border border-[#111111]/[0.08] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#111111]/50">
                  Patient Category Bounds
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {CATEGORIES.map((c) => {
                    const active = c.cat === selectedCat;
                    return (
                      <button
                        key={c.cat}
                        type="button"
                        onClick={() => setSelectedCat(c.cat)}
                        className={`py-3 px-2 rounded-[10px] border text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#e1effe] border-[#69a6ef] text-[#1d4ed8]'
                            : 'bg-[#f8fafc] border-[#111111]/10 text-[#111111]/75 hover:bg-[#edf1f6]'
                        }`}
                      >
                        {c.cat}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5 border-t border-[#111111]/[0.07]">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#111111]/70">Expected Hb Band</span>
                    <span className="font-mono-tech tabular-nums font-semibold text-[#111111]">
                      {activeCategory.note}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#111111]/65">
                    {detail.summary}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#111111]/[0.07] space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-[#111111]/75 mb-1.5">
                    <span>Skin Temperature Compensation</span>
                    <span className="font-mono-tech tabular-nums">{tempC.toFixed(1)} °C</span>
                  </div>
                  <input
                    type="range"
                    min={36.0}
                    max={37.5}
                    step={0.1}
                    value={tempC}
                    onChange={(e) => setTempC(parseFloat(e.target.value))}
                    className="w-full accent-[#0284c7] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-[#111111]/75 mb-1.5">
                    <span>Melanin Attenuation Index</span>
                    <span className="font-mono-tech tabular-nums">{melaninIndex} AU</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={85}
                    step={1}
                    value={melaninIndex}
                    onChange={(e) => setMelaninIndex(parseInt(e.target.value, 10))}
                    className="w-full accent-[#0284c7] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right Optical Waveform & Bias Shift Visualizer */}
            <div className="lg:col-span-7 rounded-[20px] bg-[#0f172a] border border-[#334155] p-6 sm:p-8 text-[#f8fafc] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="text-xs font-mono-tech text-[#38bdf8] uppercase tracking-wider">
                    Stage 3 Mean Bias Shift Preview
                  </div>
                  <div className="mt-1 text-lg font-semibold text-[#f8fafc]">
                    {selectedCat} Optical Calibration Curve
                  </div>
                </div>
                <div className="text-right font-mono-tech tabular-nums">
                  <div className="text-xs text-[#94a3b8]">Target Midpoint</div>
                  <div className="text-xl font-bold text-[#22c55e]">{detail.midpoint}</div>
                </div>
              </div>

              <div className="my-6 rounded-xl bg-[#1e293b]/70 border border-[#334155] p-4">
                <svg
                  viewBox="0 0 600 180"
                  className="w-full h-[170px]"
                  role="img"
                  aria-label="Optical PPG absorption and bias-shifted waveform"
                >
                  {/* Grid lines */}
                  {[30, 70, 110, 150].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="600"
                      y2={y}
                      stroke="#334155"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                  ))}
                  {/* Raw IR trace */}
                  <path
                    d={`M0,${110 + detail.curveOffset * 0.4} Q60,55 120,${105 + detail.curveOffset * 0.3} T240,${102 + detail.curveOffset * 0.3} T360,${108 + detail.curveOffset * 0.3} T480,${104 + detail.curveOffset * 0.3} T600,${106 + detail.curveOffset * 0.3}`}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  {/* Bias-shifted compensated trace */}
                  <path
                    d={`M0,${92 - (melaninIndex - 40) * 0.3 + detail.curveOffset * 0.3} C55,32 95,126 150,${88 - (tempC - 36.6) * 14} C205,40 245,122 300,${86 - (melaninIndex - 40) * 0.3} C355,38 395,120 450,${88 - (tempC - 36.6) * 14} C505,42 545,116 600,${88 - (melaninIndex - 40) * 0.3}`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3"
                  />
                </svg>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tech text-[#94a3b8]">
                  <span>Dashed: Raw IR Photodiode</span>
                  <span className="text-[#38bdf8]">Solid: Melanin + Temp Compensated</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-left">
                <div className="rounded-xl bg-[#1e293b] border border-[#334155] p-3.5">
                  <div className="text-[11px] text-[#94a3b8] uppercase">Temp Offset</div>
                  <div className="mt-1 font-mono-tech tabular-nums text-base font-bold text-[#f8fafc]">
                    {Number(tempBias) >= 0 ? `+${tempBias}` : tempBias} g/dL
                  </div>
                </div>
                <div className="rounded-xl bg-[#1e293b] border border-[#334155] p-3.5">
                  <div className="text-[11px] text-[#94a3b8] uppercase">Melanin Offset</div>
                  <div className="mt-1 font-mono-tech tabular-nums text-base font-bold text-[#f8fafc]">
                    {Number(melaninBias) >= 0 ? `+${melaninBias}` : melaninBias} g/dL
                  </div>
                </div>
                <div className="rounded-xl bg-[#1e293b] border border-[#334155] p-3.5">
                  <div className="text-[11px] text-[#94a3b8] uppercase">Temp Band</div>
                  <div className="mt-1 font-mono-tech tabular-nums text-base font-bold text-[#22c55e]">
                    36.4–37.1 °C
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
