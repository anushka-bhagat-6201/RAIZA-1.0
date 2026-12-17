import { useEffect, useState } from 'react';
import { Activity, Cpu, SlidersHorizontal, Timer } from 'lucide-react';

const STAGES = [
  {
    id: 0,
    tab: 'Initialize',
    badge: 'MAX30100 SCANNING • STAGE 1 OF 3',
    windowLabel: '0.0s – 3.3s',
    title: 'Initializing Reading',
    lead: 'Stage 1 — Baseline lock.',
    description:
      'Establishes stable optical contact on the MAX30100 sensor and validates patient name, age, and demographic category before sampling begins.',
    pct: 33,
    signalNote: 'IR + Red LED baseline lock · 9600 baud stream active',
  },
  {
    id: 1,
    tab: 'IR Processing',
    badge: 'MAX30100 SCANNING • STAGE 2 OF 3',
    windowLabel: '3.3s – 6.6s',
    title: 'Processing IR Readings',
    lead: 'Stage 2 — Optical absorption.',
    description:
      'Tracks continuous photoplethysmographic contact time while accumulating dual-wavelength infrared absorption samples across the middle window.',
    pct: 66,
    signalNote: 'Dual-wavelength IR integration · contact timer running',
  },
  {
    id: 2,
    tab: 'Bias Shift',
    badge: 'MAX30100 SCANNING • STAGE 3 OF 3',
    windowLabel: '6.6s – 10.0s',
    title: 'Shifting the Mean Bias According to Melanin and Temperature',
    lead: 'Stage 3 — Calibrated output.',
    description:
      'Applies melanin and skin-temperature bias adjustment alongside demographic reference bounds to produce the final g/dL hemoglobin reading and °C value.',
    pct: 100,
    signalNote: 'Melanin & thermal compensation · ready for COMPLETE',
  },
];

const FEATURES = [
  {
    icon: Timer,
    lead: '10.0s active optical clock.',
    body: 'Progress advances strictly while the finger remains on the MAX30100 sensor—never counting air gaps.',
  },
  {
    icon: Cpu,
    lead: 'Direct Web Serial sync.',
    body: 'Receives FINGER_START, FINGER_REMOVED, FINGER_RESUMED, and COMPLETE events straight from hardware.',
  },
  {
    icon: SlidersHorizontal,
    lead: 'Three calibrated stages.',
    body: 'Transparent stage transitions communicate initialization, IR processing, and bias shifting in real time.',
  },
];

export function OpticalPipelineSection() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % STAGES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const current = STAGES[activeStage];

  return (
    <section id="pipeline" className="px-4 sm:px-8 scroll-mt-24">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-20 sm:py-28 px-5">
        <div className="max-w-[1120px] mx-auto">
          <header className="max-w-[760px] mx-auto text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1d4ed8]">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white grid place-items-center">
                <Activity className="w-3.5 h-3.5" />
              </span>
              10-Second Optical Pipeline
            </div>
            <h2 className="mt-6 text-[36px] sm:text-[52px] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111] text-balance">
              Place a finger. Get a calibrated Hb reading.
            </h2>
            <p className="mt-5 max-w-[600px] font-serif-editorial text-[18px] leading-[27px] font-light text-[#111111]/65 text-balance">
              Every screening runs through a deterministic{' '}
              <strong className="font-normal text-[#1d4ed8]">three-stage optical sequence</strong>{' '}
              over 10 seconds of verified sensor contact, outputting both hemoglobin and temperature.
            </p>
          </header>

          {/* Cap.so style Cobalt-washed Showcase Frame */}
          <div className="mt-14 rounded-[28px] p-6 sm:p-10 bg-gradient-to-b from-[#eaf2ff] via-[#f5f9ff] to-white border border-[#111111]/[0.06] shadow-[0_30px_60px_-40px_rgba(17,24,39,0.22)]">
            <div className="max-w-[820px] mx-auto rounded-[18px] bg-[#0f172a] border border-[#334155] p-6 sm:p-8 text-[#f8fafc] shadow-lg">
              <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-[#334155]">
                <span className="text-[12px] font-bold tracking-[0.04em] text-[#f59e0b]">
                  {current.badge}
                </span>
                <span className="font-mono-tech tabular-nums text-[13px] text-[#94a3b8]">
                  {current.windowLabel}
                </span>
              </div>

              <div className="py-7 text-center">
                <h3 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#f8fafc] min-h-[2.4em] flex items-center justify-center text-balance">
                  {current.title}
                </h3>
                <div className="mt-4 w-full h-3.5 bg-[#1e293b] rounded-full overflow-hidden border border-[#334155]">
                  <div
                    className="h-full bg-gradient-to-r from-[#0284c7] to-[#38bdf8] transition-all duration-500 ease-out"
                    style={{ width: `${current.pct}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[#94a3b8] font-mono-tech tabular-nums">
                  <span>{current.signalNote}</span>
                  <span>{current.pct}%</span>
                </div>
              </div>
            </div>

            {/* Interactive Segmented Stage Tabs */}
            <div className="mt-7 flex justify-center">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#111111]/10 shadow-sm">
                {STAGES.map((stage, idx) => (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeStage === idx
                        ? 'bg-[#e1effe] text-[#1d4ed8]'
                        : 'text-[#111111]/65 hover:text-[#111111]'
                    }`}
                  >
                    {stage.tab}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-5 max-w-[600px] mx-auto text-center text-[15px] leading-relaxed text-[#111111]/70">
              <strong className="font-semibold text-[#111111]">{current.lead}</strong>{' '}
              {current.description}
            </p>
          </div>

          <ul className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 list-none p-0">
            {FEATURES.map((feat) => {
              const IconComp = feat.icon;
              return (
                <li key={feat.lead} className="text-[15px] leading-[1.6] text-[#111111]/70">
                  <div className="w-9 h-9 rounded-[10px] bg-white border border-[#111111]/10 flex items-center justify-center text-[#1d4ed8] mb-3 shadow-xs">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <strong className="font-semibold text-[#111111]">{feat.lead}</strong> {feat.body}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
