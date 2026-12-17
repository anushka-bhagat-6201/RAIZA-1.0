import { useState } from 'react';
import { Clock, ShieldAlert } from 'lucide-react';

export function ContactGuardSection() {
  const [simulatedContact, setSimulatedContact] = useState<'CONTACT' | 'REMOVED'>('CONTACT');

  return (
    <section className="px-4 sm:px-8 mt-6">
      <div className="cap-noise-surface rounded-[24px] shadow-[0_0_0_1px_rgba(17,17,17,0.045)] py-20 sm:py-24 px-5">
        <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card 1: Contact Guard (Cap Screenshot-Mode inspired card) */}
          <div className="bg-white rounded-[24px] p-7 sm:p-9 border border-[#111111]/[0.07] flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#dc2626]">
                <span className="w-6 h-6 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] grid place-items-center">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </span>
                Optical Contact Guard
              </div>
              <h3 className="mt-4 text-[28px] sm:text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#111111]">
                Lift your finger, and the timer locks instantly.
              </h3>
              <p className="mt-3 font-serif-editorial text-[16.5px] font-light leading-[1.6] text-[#111111]/70">
                When the sensor emits <code className="font-mono-tech text-xs">FINGER_REMOVED</code>
                , the 10-second clock freezes, the bar turns red, and the warning banner holds until{' '}
                <code className="font-mono-tech text-xs">FINGER_RESUMED</code> restores contact.
              </p>
            </div>

            <div className="mt-7 rounded-2xl bg-[#0f172a] border border-[#334155] p-5 text-[#f8fafc]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-xs font-bold text-[#f59e0b]">
                  {simulatedContact === 'CONTACT'
                    ? 'MAX30100 SCANNING • STAGE 2 OF 3'
                    : 'PAUSED • FINGER MISSING'}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSimulatedContact('CONTACT')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      simulatedContact === 'CONTACT'
                        ? 'bg-[#38bdf8] text-[#0f172a]'
                        : 'bg-[#1e293b] text-[#94a3b8]'
                    }`}
                  >
                    Finger On
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimulatedContact('REMOVED')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      simulatedContact === 'REMOVED'
                        ? 'bg-[#ef4444] text-white'
                        : 'bg-[#1e293b] text-[#94a3b8]'
                    }`}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="w-full h-3 bg-[#1e293b] rounded-full overflow-hidden border border-[#334155]">
                <div
                  className={`h-full transition-colors ${
                    simulatedContact === 'REMOVED' ? 'bg-[#ef4444]' : 'bg-[#38bdf8]'
                  }`}
                  style={{ width: '54%' }}
                />
              </div>
              <div className="mt-2 font-mono-tech tabular-nums text-xs text-[#94a3b8]">
                Optical Contact Time: 5.4s / 10.0s
              </div>

              {simulatedContact === 'REMOVED' && (
                <div className="mt-3 p-3 rounded-lg bg-[#ef4444]/15 border border-[#ef4444] text-[#fecaca] text-xs font-semibold">
                  ⚠️ Finger removed from MAX30100 sensor! Please place your finger back onto the
                  sensor to continue.
                </div>
              )}
            </div>
          </div>

          {/* Card 2: 2.5-Hour Profile Cache (Cap AI warm amber inspired card) */}
          <div className="bg-white rounded-[24px] p-7 sm:p-9 border border-[#111111]/[0.07] flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#b45309]">
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#f59e0b] to-[#b45309] text-white grid place-items-center">
                  <Clock className="w-3.5 h-3.5" />
                </span>
                2.5-Hour Profile Consistency
              </div>
              <h3 className="mt-4 text-[28px] sm:text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#111111]">
                Re-evaluations stay anchored to the patient baseline.
              </h3>
              <p className="mt-3 font-serif-editorial text-[16.5px] font-light leading-[1.6] text-[#111111]/70">
                RAIZA caches each screened profile locally for 2.5 hours using name, age, and
                category. Arming <strong className="font-normal text-[#111111]">Re-evaluate</strong>{' '}
                sends command <code className="font-mono-tech text-xs">W</code> and logs a tagged
                follow-up entry without drift.
              </p>
            </div>

            <div className="mt-7 rounded-2xl bg-[#f8fafc] border border-[#111111]/[0.08] p-5">
              <div className="text-xs font-mono-tech text-[#111111]/55 mb-3">
                localStorage[&quot;raiza_person_profiles_v1&quot;]
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white border border-[#111111]/[0.06]">
                  <span className="font-medium text-[#111111]">Profile Key</span>
                  <span className="font-mono-tech text-xs text-[#b45309]">
                    name | age | category
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white border border-[#111111]/[0.06]">
                  <span className="font-medium text-[#111111]">Cache TTL</span>
                  <span className="font-mono-tech tabular-nums text-xs text-[#111111]">
                    150 min (9,000,000 ms)
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white border border-[#111111]/[0.06]">
                  <span className="font-medium text-[#111111]">Audit Trail</span>
                  <span className="font-mono-tech text-xs text-[#16a34a]">
                    Initial + Re-evaluation rows
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
