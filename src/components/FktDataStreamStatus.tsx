import React, { useState, useEffect } from 'react';
import { Signal, Activity, CheckCircle2, Lock, AlertCircle, Zap } from 'lucide-react';
import { Language } from '../types';
import { computeUntLcSnapshot, ORDER_633 } from '../core/order633';

interface FktDataStreamStatusProps {
  lang: Language;
}

export const FktDataStreamStatus: React.FC<FktDataStreamStatusProps> = ({ lang }) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const snap = computeUntLcSnapshot(nowMs, 'NUCLEAR_EP');
  const [latency, setLatency] = useState<number>(11);
  const [jitter, setJitter] = useState<number>(0.2);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [lastSync, setLastSync] = useState<string>('');

  useEffect(() => {
    const updateSync = () => {
      const now = new Date();
      setLastSync(now.toLocaleTimeString(lang === 'de' ? 'de-DE' : 'en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateSync();

    const interval = setInterval(() => {
      setLatency(Math.floor(9 + Math.random() * 5)); // 9ms - 13ms
      setJitter(parseFloat((0.1 + Math.random() * 0.3).toFixed(2)));
      setNowMs(Date.now());
      updateSync();
    }, 200);

    return () => clearInterval(interval);
  }, [lang]);

  return (
    <div className="relative inline-block font-mono">
      {/* Compact Header Badge */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/40 text-[#00ff9d] text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 group"
        title={lang === 'de' ? "FKT-Datenstrom Echtzeit-Status (Klicken für Details)" : "FKT Data Stream Realtime Status (Click for details)"}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff9d] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00ff9d]"></span>
        </span>
        <Signal className="w-3.5 h-3.5 text-[#00ff9d] shrink-0" />
        <span className="font-bold hidden sm:inline whitespace-nowrap">
          LIVE
        </span>
        <span className="text-[10px] text-[#f0c040] font-bold border-l border-[#00ff9d]/30 pl-1.5 hidden lg:inline tabular-nums whitespace-nowrap">
          {snap.compensatedDriftFormatted}
        </span>
      </button>

      {/* Expanded Realtime Popover */}
      {isOpen && (
        <>
          {/* Backdrop overlay for quick dismissal */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 top-full mt-2 z-50 w-80 bg-[#0a0f1e] border-2 border-[#00ff9d]/60 rounded-xl p-4 shadow-2xl text-xs space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#1a2540] pb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00ff9d] animate-pulse" />
                <span className="font-bold text-white">
                  {lang === 'de' ? 'FKG V20 · Order 633 Monitor' : 'FKG V20 · Order 633 Monitor'}
                </span>
              </div>
              <span className="text-[10px] bg-[#00ff9d]/15 text-[#00ff9d] px-1.5 py-0.5 rounded border border-[#00ff9d]/30 font-bold">
                {lang === 'de' ? 'SYNCHRON' : 'SYNCHRONIZED'}
              </span>
            </div>

            {/* Metrology Summary Header */}
            <div className="bg-[#050810] p-2 rounded border border-[#1a2540] text-[10px] space-y-0.5">
              <div className="text-[#00d4ff] font-bold flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#00d4ff]" />
                {lang === 'de' ? 'Nukleare Ebene (Operativer Standard)' : 'Nuclear Plane (Operational Standard)'}
              </div>
              <div className="text-[#7e92b2] tabular-nums">
                {lang === 'de'
                  ? `Faktor 0,99872889 · E_p = 0,127111 % · +109,823904 s/Tag`
                  : `Factor 0.99872889 · E_p = 0.127111 % · +109.823904 s/day`}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-[#050810] p-2 rounded border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[9px] uppercase">
                  {lang === 'de' ? 'T_Nenn (UNT-LC)' : 'T_Nenn (UNT-LC)'}
                </span>
                <span className="text-[#00ff9d] font-bold text-xs tabular-nums">{snap.tNennTimeFormatted}</span>
              </div>

              <div className="bg-[#050810] p-2 rounded border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[9px] uppercase">
                  {lang === 'de' ? 'Kompensierte Drift' : 'Compensated Drift'}
                </span>
                <span className="text-[#f0c040] font-bold text-xs tabular-nums">{snap.compensatedDriftFormatted}</span>
              </div>

              <div className="bg-[#050810] p-2 rounded border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[9px] uppercase">
                  {lang === 'de' ? 'Bulk-Herzschlag' : 'Bulk Heartbeat'}
                </span>
                <span className="text-white font-bold tabular-nums">7,500000 Hz</span>
              </div>

              <div className="bg-[#050810] p-2 rounded border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[9px] uppercase">
                  {lang === 'de' ? 'm S d R-Grenze' : 'm S d R Limit'}
                </span>
                <span className="text-[#00d4ff] font-bold tabular-nums">{ORDER_633.M_SDR_RAD.toFixed(6).replace('.', ',')} rad</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[10px] text-[#5a6a8a] border-t border-[#1a2540] pt-2">
              <div className="bg-[#050810] p-2.5 rounded border border-[#1a2540] text-left space-y-1">
                <div>
                  <span className="text-[#5a6a8a] block font-bold text-[9px] uppercase">
                    {lang === 'de' ? 'Aktueller Stand (T_Nenn):' : 'Current State (T_Nenn):'}
                  </span>
                  <span className="text-[#00ff9d] font-bold text-xs block tabular-nums">
                    {snap.tNennFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block font-bold text-[9px] uppercase">
                    {lang === 'de' ? 'Tageswechsel in:' : 'Day rollover in:'}
                  </span>
                  <span className="text-white font-mono text-[10px] block tabular-nums">
                    {snap.rolloverCountdownFormatted}
                  </span>
                </div>
                <div className="text-[9px] text-[#5a6a8a] pt-1 border-t border-[#1a2540] tabular-nums">
                  UTC: <span className="text-[#c8d8f0] font-mono">{new Date(nowMs).toISOString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span>{lang === 'de' ? 'Referenz Anchor T=0:' : 'Reference Anchor T=0:'}</span>
                <span className="text-[#c8d8f0] font-mono text-[9px]">06.08.2026 19:24:30 UTC</span>
              </div>
              <div className="flex justify-between items-center">
                <span>{lang === 'de' ? 'Letzter Datenstrom-Pulse:' : 'Last Stream Pulse:'}</span>
                <span className="text-white">{lastSync}</span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[10px] text-[#00ff9d]/80">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#00ff9d]" />
                {lang === 'de' ? 'Causal Fidelity: 99,873%' : 'Causal Fidelity: 99.873%'}
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[#5a6a8a] hover:text-white underline cursor-pointer"
              >
                {lang === 'de' ? 'Schließen' : 'Close'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

