import { useState } from 'react';
import { Check, Copy, Cpu, FileSpreadsheet, HardDrive, Terminal } from 'lucide-react';

const STORAGE_MODES = [
  {
    id: 'local',
    label: 'Browser Storage',
    title: 'Zero cloud dependency.',
    path: 'localStorage://raiza_records',
    body: 'Patient entries and 2.5-hour consistency profiles stay strictly on the clinic workstation.',
  },
  {
    id: 'csv',
    label: 'Excel Sheet (.csv)',
    title: 'One-click clinical export.',
    path: 'RAIZA_Screening_Records.csv',
    body: 'Exports Timestamp, Name, Age, Category, Evaluation Type, Hb Reading (g/dL), and Temperature (C).',
  },
  {
    id: 'serial',
    label: 'Web Serial 9600',
    title: 'Direct USB microcontroller link.',
    path: 'navigator.serial · 9600 baud',
    body: 'Streams hardware state messages without drivers, middleware servers, or external desktop installs.',
  },
];

const SERIAL_LOG_LINES = [
  { dir: 'RX', msg: 'READY', note: 'MAX30100 optical front-end initialized' },
  { dir: 'RX', msg: 'FINGER_START', note: 'Optical threshold crossed — timer armed' },
  { dir: 'RX', msg: 'FINGER_REMOVED', note: 'Pause lock triggered — warning shown' },
  { dir: 'RX', msg: 'FINGER_RESUMED', note: 'Contact restored — scan continues' },
  { dir: 'RX', msg: 'COMPLETE', note: '10.0s optical window complete' },
  { dir: 'TX', msg: 'W', note: 'Host arms re-evaluation on same profile' },
  { dir: 'TX', msg: 'R', note: 'Host resets device for next patient' },
];

export function HardwareProtocolSection() {
  const [selectedStorage, setSelectedStorage] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const activeStorage = STORAGE_MODES[selectedStorage];

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(
        'await port.open({ baudRate: 9600 }); // FINGER_START -> COMPLETE'
      );
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <section id="hardware" className="px-4 sm:px-8 mt-6 scroll-mt-24">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-20 sm:py-28 px-5">
        <div className="max-w-[1120px] mx-auto">
          <header className="max-w-[760px] mx-auto text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0369a1]">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] text-white grid place-items-center">
                <Cpu className="w-3.5 h-3.5" />
              </span>
              Hardware &amp; Data Ownership
            </div>
            <h2 className="mt-6 text-[36px] sm:text-[52px] font-normal leading-[1.02] tracking-[-0.03em] text-[#111111] text-balance">
              Direct Web Serial. Local records you own.
            </h2>
            <p className="mt-5 max-w-[600px] font-serif-editorial text-[18px] leading-[27px] font-light text-[#111111]/65 text-balance">
              Connect the MAX30100 microcontroller over USB at{' '}
              <strong className="font-normal text-[#0369a1]">9600 baud</strong> in Chrome or Edge,
              and keep every patient screening record safely stored for instant Excel CSV export.
            </p>
          </header>

          {/* Ownership / Storage Interactive Strip (Cap recording-ownership-and inspired) */}
          <div className="mt-14 bg-white rounded-[24px] border border-[#111111]/[0.08] p-6 sm:p-8 shadow-[0_1px_2px_rgba(17,17,17,0.03)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-2.5">
                {STORAGE_MODES.map((m, i) => {
                  const active = selectedStorage === i;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedStorage(i)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#f0f7ff] border-[#69a6ef]'
                          : 'bg-[#f8fafc] border-[#111111]/[0.06] hover:bg-[#edf1f6]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#111111]">{m.label}</div>
                      <div className="mt-1 text-xs text-[#111111]/60">{m.path}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-[#f8fafc] border border-[#111111]/[0.07] p-6 sm:p-8">
                <div className="flex items-center gap-3 text-[#0369a1]">
                  {selectedStorage === 0 && <HardDrive className="w-5 h-5" />}
                  {selectedStorage === 1 && <FileSpreadsheet className="w-5 h-5" />}
                  {selectedStorage === 2 && <Terminal className="w-5 h-5" />}
                  <span className="font-mono-tech text-xs">{activeStorage.path}</span>
                </div>
                <h3 className="mt-4 text-2xl font-normal tracking-[-0.02em] text-[#111111]">
                  {activeStorage.title}
                </h3>
                <p className="mt-2.5 font-serif-editorial text-[16.5px] font-light leading-relaxed text-[#111111]/70">
                  {activeStorage.body}
                </p>
              </div>
            </div>
          </div>

          {/* Browser Requirements + Serial Protocol Terminal (Cap platforms + cap-for-agents inspired) */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white rounded-[20px] border border-[#111111]/[0.08] p-6 flex-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#111111]/50">
                  Supported Desktop Browsers
                </div>
                <h3 className="mt-2 text-xl font-medium text-[#111111]">
                  Google Chrome &amp; Microsoft Edge
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#111111]/65">
                  Uses the native <code className="font-mono-tech text-xs">navigator.serial</code>{' '}
                  API at 9600 baud. Close any open Arduino Serial Monitor tabs before clicking{' '}
                  <strong className="font-medium text-[#111111]">Connect Device</strong>.
                </p>
              </div>

              <div className="bg-white rounded-[20px] border border-[#111111]/[0.08] p-6 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#111111]/50">
                    Quick Handshake
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369a1] hover:underline cursor-pointer"
                  >
                    {copiedCmd ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 p-3.5 rounded-xl bg-[#0f172a] text-[#38bdf8] font-mono-tech text-xs overflow-x-auto">
                  {`await port.open({ baudRate: 9600 });\n// RX: READY | FINGER_START | COMPLETE\n// TX: 'W' (Re-eval) | 'R' (Reset)`}
                </pre>
              </div>
            </div>

            {/* Dark Serial Telemetry Stream Inspector */}
            <div className="lg:col-span-7 rounded-[20px] bg-[#0f172a] border border-[#334155] p-6 sm:p-7 text-[#f8fafc]">
              <div className="flex items-center justify-between pb-4 border-b border-[#334155]">
                <div className="text-sm font-semibold text-[#f8fafc]">
                  MAX30100 Serial Protocol Frame
                </div>
                <span className="font-mono-tech text-xs text-[#94a3b8]">9600 baud · 8N1</span>
              </div>
              <div className="mt-4 space-y-2.5 font-mono-tech text-xs">
                {SERIAL_LOG_LINES.map((item) => (
                  <div
                    key={item.msg}
                    className="flex items-center justify-between gap-4 py-2 px-3 rounded-lg bg-[#1e293b]/75 border border-[#334155]/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          item.dir === 'RX'
                            ? 'bg-[#38bdf8]/15 text-[#38bdf8]'
                            : 'bg-[#f59e0b]/15 text-[#f59e0b]'
                        }`}
                      >
                        {item.dir}
                      </span>
                      <span className="text-[#f8fafc] font-semibold truncate">{item.msg}</span>
                    </div>
                    <span className="text-[#94a3b8] text-right hidden sm:block">{item.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
