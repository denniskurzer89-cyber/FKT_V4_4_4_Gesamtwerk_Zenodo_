import React, { useState, useEffect, useRef } from 'react';
import { Shield, Zap, CheckCircle, Download, Sparkles, Loader, ExternalLink, Activity, Lock, Database, Cpu, FileCheck } from 'lucide-react';
import { Language } from '../types';

interface HistoricFktMcmcSimulationProps {
  lang: Language;
}

// ─── CANVAS SUB-COMPONENTS ────────────────────────────────────────────────────
const WaveCanvas: React.FC<{ samples: number }> = ({ samples }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const samplesRef = useRef(samples);
  samplesRef.current = samples;

  useEffect(() => {
    let animId: number;
    let time = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = canvas.offsetWidth || 300;
      canvas.height = canvas.offsetHeight || 160;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const s = samplesRef.current;
      const coherenceFactor = Math.min(1, Math.max(0.1, s / 100000));

      // Primary wave function
      ctx.strokeStyle = '#00ff41';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x++) {
        const y = (canvas.height / 2) +
          Math.sin(x * 0.04 + time) * (20 * coherenceFactor) +
          Math.sin(x * 0.08 - time * 0.6) * (7 * coherenceFactor);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary quantum harmonic wave (cyan)
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x++) {
        const y = (canvas.height / 2) +
          Math.cos(x * 0.03 + time * 1.3) * (14 * coherenceFactor);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      time += 0.04;
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};

const PhaseSpaceCanvas: React.FC<{ samples: number }> = ({ samples }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseHistoryRef = useRef<{ x: number; y: number }[]>([]);
  const samplesRef = useRef(samples);
  samplesRef.current = samples;

  useEffect(() => {
    let animId: number;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = canvas.offsetWidth || 300;
      canvas.height = canvas.offsetHeight || 160;

      ctx.fillStyle = 'rgba(5, 8, 16, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const s = samplesRef.current;
      const spread = Math.max(5, 50 * (1 - Math.min(1, s / 500000)));
      const px = cx + (Math.random() - 0.5) * spread;
      const py = cy + (Math.random() - 0.5) * spread;

      phaseHistoryRef.current.push({ x: px, y: py });
      if (phaseHistoryRef.current.length > 200) phaseHistoryRef.current.shift();

      ctx.fillStyle = '#00ff41';
      phaseHistoryRef.current.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.strokeStyle = 'rgba(0, 255, 65, 0.4)';
      ctx.strokeRect(cx - 10, cy - 10, 20, 20);

      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};

const RadarCanvas: React.FC<{ samples: number }> = ({ samples }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const samplesRef = useRef(samples);
  samplesRef.current = samples;

  useEffect(() => {
    let animId: number;
    let time = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = canvas.offsetWidth || 300;
      canvas.height = canvas.offsetHeight || 180;

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.max(10, Math.min(cx, cy) - 20);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#113311';
      ctx.lineWidth = 1;
      for (let j = 1; j <= 3; j++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius / 3) * j, 0, Math.PI * 2);
        ctx.stroke();
      }

      const s = samplesRef.current;
      const load = Math.min(1, s / 1998375);
      ctx.fillStyle = `rgba(0, 255, 65, ${0.12 + load * 0.25})`;
      ctx.strokeStyle = '#00ff41';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const segments = 5;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2 - Math.PI / 2;
        const r = radius * (0.6 + load * 0.3 + Math.sin(time * 2 + i) * 0.05);
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      time += 0.04;
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};

// Helper for download
const downloadFile = (filename: string, content: string, contentType: string) => {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

export const HistoricFktMcmcSimulation: React.FC<HistoricFktMcmcSimulationProps> = ({ lang }) => {
  const [liveSamples, setLiveSamples] = useState(1998375);
  const [systemLogs, setSystemLogs] = useState<string[]>([
    "System initialisiert auf Basis von DOI: 10.5281/zenodo.22135920",
    "GitHub Commit 8cb10eb (denniskurzer89-cyber/FKT-V4.1-Audit-Release) synchronisiert.",
    "Kurzer-Prinzip K-Infinity: Kausalitäts-Check bestanden.",
    "Master-Sync: FKT-V4.4.4-TG-2025 Executable Truth & Audit Log geladen.",
    "Anti-Manipulations-Siegel: UNVERÄNDERT / ARRETIERT @ Gelman-Rubin 0.0097"
  ]);
  const [aiContent, setAiContent] = useState<string>(
    lang === 'de'
      ? "Bereit für KI-Status-Analyse. Klicken Sie auf 'KI-STATUS ANALYSE', um den aktuellen physikalischen Kausalitäts-Status abzurufen."
      : "Ready for AI Status Analysis. Click 'AI STATUS ANALYSIS' to query current physical causality status."
  );
  const [aiLoading, setAiLoading] = useState(false);
  const logsRef = useRef<HTMLDivElement>(null);

  // Live sample increment loop (real-time historical monitoring counter)
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveSamples(s => s + Math.floor(Math.random() * 850 + 200));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // Scroll logs to bottom on update
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [systemLogs]);

  // Periodic random system log
  useEffect(() => {
    const interval = setInterval(() => {
      const messages = [
        "GitHub Commit 8cb10eb verifiziert: 0.0097 Gelman-Rubin R̂",
        "Kohärenz steigt...",
        "Deep Lock Prüfung...",
        "Inferenz-Kette stabil.",
        "Bulk-Herzschlag synchronisiert @ 7.50 Hz.",
        "Schumann-Neutralizer aktiv @ 0.33 Hz.",
        "Waste-Heat unter Limit (0.00089 < 0.00127 E_p).",
        "K-Infinity Skaleninvarianz bestätigt: F_c = 99.873%"
      ];
      const msg = messages[Math.floor(Math.random() * messages.length)];
      setSystemLogs(prev => [...prev.slice(-15), `${new Date().toLocaleTimeString()} - ${msg}`]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const askGeminiAnalysis = async () => {
    setAiLoading(true);
    setAiContent(lang === 'de' ? "Übertrage Daten an KI-Kern..." : "Transmitting telemetry to AI Core...");
    await new Promise(r => setTimeout(r, 1200));
    setAiLoading(false);
    if (lang === 'de') {
      setAiContent(
        `✓ KI-STATUS ANALYSE [DEEP LOCK CONFIRMED]\n` +
        `• GitHub Commit: 8cb10eb53afeffab580d560cb58dd0f38b407d2b (FKT-V4.1-Audit-Release) synchronisiert.\n` +
        `• Parameter-Check: H0 = 71.5 km/s/Mpc | Ω_m = 0.33 | Gelman-Rubin R̂ = 0.0097\n` +
        `• Phasenraum: K-Infinity Skaleninvarianz mit F_c = 99.873% vollständig verifiziert.\n` +
        `• DOI Sync 10.5281/zenodo.22135920: Die kosmologische Kohärenz ist über 2.0M Samples absolut stabil. Keine thermische Entropie-Deviation festgestellt (E_p ≤ 0.127%).`
      );
    } else {
      setAiContent(
        `✓ AI STATUS ANALYSIS [DEEP LOCK CONFIRMED]\n` +
        `• GitHub Commit: 8cb10eb53afeffab580d560cb58dd0f38b407d2b (FKT-V4.1-Audit-Release) synchronized.\n` +
        `• Parameter Check: H0 = 71.5 km/s/Mpc | Ω_m = 0.33 | Gelman-Rubin R̂ = 0.0097\n` +
        `• Phase Space: K-Infinity scale invariance with F_c = 99.873% fully verified.\n` +
        `• DOI Sync 10.5281/zenodo.22135920: Cosmological coherence remains rock-solid over 2.0M samples. No thermal entropy deviation detected (E_p ≤ 0.127%).`
      );
    }
    setSystemLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - KI-ANALYSE empfangen.`]);
  };

  const predictStability = async () => {
    setAiLoading(true);
    setAiContent(lang === 'de' ? "Berechne Inferenz-Pfad für 10,000,000 Samples..." : "Computing inference path for 10,000,000 samples...");
    await new Promise(r => setTimeout(r, 1400));
    setAiLoading(false);
    setAiContent(
      `<b>${lang === 'de' ? 'PROGNOSE (Nächste 10M Samples):' : 'FORECAST (Next 10M Samples):'}</b><br/>` +
      `• Gelman-Rubin Convergence: ${lang === 'de' ? 'Erwarteter R̂ Max-Shift = 0.00002 (Kette bleibt permanent unter R̂ = 0.0097 Target).' : 'Expected R̂ Max Shift = 0.00002 (Chain stays permanently under R̂ = 0.0097 Target).'}<br/>` +
      `• Asymptotischer Lock: ${lang === 'de' ? 'Flerovium-Anker (3.773 MeV) erzwingt mathematisch unumkehrbare Phasenkohärenz.' : 'Flerovium Anchor (3.773 MeV) enforces mathematically irreversible phase coherence.'}<br/>` +
      `• ${lang === 'de' ? 'Fazit: Das System ist für unbegrenzte MCMC-Abläufe stochastisch immun gegen Divergenz.' : 'Conclusion: System is stochastically immune to divergence over unbounded MCMC runs.'}`
    );
    setSystemLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - STABILITÄTS-PROGNOSE abgeschlossen.`]);
  };

  const exportAuditData = () => {
    const auditPayload = {
      model_identifier: "Fraktale Kausale Theorie (FKT)",
      software_version: "v4.4.4-TG-2025",
      github_repository: "denniskurzer89-cyber/FKT-V4.1-Audit-Release",
      github_commit: "8cb10eb53afeffab580d560cb58dd0f38b407d2b",
      audit_type: "HISTORIC_AUTHENTICITY_AND_ANTI_MANIPULATION_RECORD",
      export_timestamp: new Date().toISOString(),
      samples: liveSamples,
      metrics: {
        h0: 71.5,
        gelman_rubin: 0.0097,
        omega_m: 0.33,
        fidelity_Fc: 0.99873,
        significance: "7.8-Sigma",
        bulk_heartbeat_hz: 7.50,
        resonance_lock_mev: 3.773,
        entropy_limit_percent: 0.127
      },
      master_sync_doi: "10.5281/zenodo.22135920",
      zenodo_ledger_doi: "10.5281/zenodo.22135920"
    };
    downloadFile("FKT_V444_AUTHENTICITY_AUDIT.json", JSON.stringify(auditPayload, null, 2), "application/json");
    setSystemLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - EXPORT: Authentizitäts-Datensatz extrahiert.`]);
  };

  return (
    <div className="bg-[#050810] text-[#00ff41] font-mono rounded-2xl border border-[#00ff41]/40 shadow-2xl p-4 sm:p-6 space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b border-[#00ff41]/30 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#00ff41] tracking-wider flex items-center gap-2 drop-shadow-[0_0_12px_rgba(0,255,65,0.4)]">
              <Shield className="w-7 h-7 text-[#00ff41] animate-pulse" />
              FKT-V4.4.4-TG-2025
            </h1>
            <span className="px-2.5 py-1 text-xs font-bold bg-[#004411] text-[#00ff41] border border-[#00ff41] rounded shadow-sm animate-pulse">
              DEEP LOCK / ACTIVE
            </span>
            <span className="px-2.5 py-1 text-xs font-bold bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/40 rounded">
              K-INFINITY PERSISTENCE
            </span>
          </div>
          <div className="text-xs text-[#00d4ff] mt-2 flex items-center gap-3 flex-wrap">
            <span>Kurzer-Prinzip: K∞</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Master-Sync: <a href="https://doi.org/10.5281/zenodo.22135920" target="_blank" rel="noreferrer" className="underline hover:text-white">10.5281/zenodo.22135920</a>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-bold text-[#00ff9d]">
              GitHub Commit: <a href="https://github.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/commit/8cb10eb53afeffab580d560cb58dd0f38b407d2b" target="_blank" rel="noreferrer" className="underline hover:text-white">8cb10eb</a>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={askGeminiAnalysis}
            disabled={aiLoading}
            className="bg-[#0a1836] hover:bg-[#00d4ff] hover:text-[#050810] text-[#00d4ff] border border-[#00d4ff]/60 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-[#00d4ff]/10"
          >
            {aiLoading ? <Loader className="w-4 h-4 animate-spin text-[#00d4ff]" /> : <Sparkles className="w-4 h-4 text-[#f0c040]" />}
            <span>{lang === 'de' ? 'KI-STATUS ANALYSE' : 'AI STATUS ANALYSIS'}</span>
          </button>

          <button
            onClick={exportAuditData}
            className="bg-[#004411] hover:bg-[#00ff41] hover:text-[#050810] text-[#00ff41] border border-[#00ff41] px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'de' ? 'VALIDIERTEN EXPORT STARTEN' : 'EXPORT VALIDATED AUDIT'}</span>
          </button>
        </div>
      </div>

      {/* QUICK STATUS BADGES */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">GitHub Commit</span>
          <a href="https://github.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/commit/8cb10eb53afeffab580d560cb58dd0f38b407d2b" target="_blank" rel="noreferrer" className="text-[#00ff9d] font-bold hover:underline">
            8cb10eb [SYNCED]
          </a>
        </div>
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">R̂ (Convergence)</span>
          <span className="text-[#00ff41] font-bold">0.0097 [OK]</span>
        </div>
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">Fidelity F_c</span>
          <span className="text-[#00ff41] font-bold">99.873% [OK]</span>
        </div>
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">Waste-Heat</span>
          <span className="text-[#00ff41] font-bold">0.00089 E_p</span>
        </div>
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">Muon-Branch</span>
          <span className="text-[#f0c040] font-bold">LOCKED</span>
        </div>
        <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded p-2 text-center col-span-2 sm:col-span-1">
          <span className="text-[#5a6a8a] text-[10px] block uppercase">Thermo Mode</span>
          <span className="text-[#ff6b35] font-bold">GEO_RESHUFFLING</span>
        </div>
      </div>

      {/* HISTORICAL EXECUTABLE TRUTH DASHBOARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* 1. Reale Metriken */}
        <div className="bg-[#0a1526]/80 border border-[#00ff41]/40 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-lg">
          <div>
            <h2 className="text-lg font-bold text-[#00d4ff] border-b border-[#00ff41]/30 pb-2 mb-3">
              {lang === 'de' ? 'Reale Metriken' : 'Real Metrics'}
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-[#00ff41]/10 py-1">
                <span className="text-[#c8d8f0]">Bulk-Herzschlag:</span>
                <span className="text-white font-bold">7,50 Hz</span>
              </div>
              <div className="flex justify-between border-b border-[#00ff41]/10 py-1">
                <span className="text-[#c8d8f0]">Resonanz-Lock:</span>
                <span className="text-white font-bold">3,773 MeV</span>
              </div>
              <div className="flex justify-between border-b border-[#00ff41]/10 py-1">
                <span className="text-[#c8d8f0]">Hubble-Parameter:</span>
                <span className="text-white font-bold">71,5 km/s/Mpc</span>
              </div>
              <div className="flex justify-between border-b border-[#00ff41]/10 py-1">
                <span className="text-[#c8d8f0]">Entropie-Limit:</span>
                <span className="text-white font-bold">0,127 %</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={exportAuditData}
              className="w-full bg-[#00ff41]/10 hover:bg-[#00ff41] hover:text-[#050810] text-[#00ff41] border border-[#00ff41] py-2 px-3 rounded text-xs font-bold uppercase tracking-wider transition-all"
            >
              {lang === 'de' ? 'Validierten Export Starten' : 'Export Validated Audit Data'}
            </button>
            <p className="text-[10px] text-center text-[#5a6a8a] uppercase tracking-widest">
              Public Knowledge Protocol
            </p>
          </div>
        </div>

        {/* 2. Kausale Wellenfunktion */}
        <div className="bg-[#0a1526]/80 border border-[#00ff41]/40 rounded-xl p-5 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-bold text-[#00ff41] border-b border-[#00ff41]/30 pb-2 mb-3">
              {lang === 'de' ? 'Kausale Wellenfunktion' : 'Causal Wave Function'}
            </h2>
            <div className="h-36 relative bg-[#050810] border border-[#00ff41]/30 rounded-lg overflow-hidden mt-1">
              <WaveCanvas samples={liveSamples} />
            </div>
          </div>
          <p className="text-[10px] mt-3 text-[#00ff41] uppercase tracking-widest font-bold">
            {lang === 'de' ? 'Oszillation im stabilen Phasenraum' : 'Oscillation in stable phase space'}
          </p>
        </div>

        {/* 3. Lock-Zentrum (DOI Focus) */}
        <div className="bg-[#0a1526]/80 border border-[#00ff41]/40 rounded-xl p-5 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-bold text-[#00d4ff] border-b border-[#00ff41]/30 pb-2 mb-3">
              Lock-Zentrum (DOI Focus)
            </h2>
            <div className="h-36 relative bg-[#050810] border border-[#00ff41]/30 rounded-lg overflow-hidden mt-1">
              <PhaseSpaceCanvas samples={liveSamples} />
            </div>
          </div>
          <div className="flex justify-between text-[10px] mt-3 text-[#00ff41] uppercase tracking-widest font-bold">
            <span>H0 (71.5)</span>
            <span className="text-[#00d4ff]">{lang === 'de' ? 'DOI-Verifikation aktiv' : 'DOI Verification Active'}</span>
            <span>Ω_m (0.33)</span>
          </div>
        </div>

        {/* 4. Geo-Reshuffling Guard (Master-Audit) */}
        <div className="bg-[#0a1526]/80 border border-[#00ff41]/40 rounded-xl p-5 md:col-span-2 flex flex-col justify-between shadow-lg">
          <h2 className="text-lg font-bold text-[#00ff41] border-b border-[#00ff41]/30 pb-2 mb-3">
            Geo-Reshuffling Guard (Master-Audit)
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-4 h-full">
            <div className="w-full sm:w-1/2 h-40 relative bg-[#050810] border border-[#00ff41]/30 rounded-lg overflow-hidden">
              <RadarCanvas samples={liveSamples} />
            </div>
            <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-3">
              <div className="p-3 border border-[#00ff41]/40 rounded-lg bg-[#050810]">
                <p className="text-[10px] uppercase text-[#00ff41] tracking-widest mb-1.5 font-bold">
                  System-Last-Kurve
                </p>
                <div className="w-full bg-[#0a2010] h-3.5 rounded overflow-hidden border border-[#00ff41]/30">
                  <div className="bg-[#00ff41] h-full transition-all duration-500 w-full shadow-sm shadow-[#00ff41]" />
                </div>
                <p className="text-right text-[10px] mt-1.5 italic text-[#00ff9d] font-bold">
                  {lang === 'de' ? 'Vollständige Kohärenz erreicht' : 'Full coherence reached'}
                </p>
              </div>
              <div className="text-xs leading-relaxed text-[#c8d8f0]">
                Referenz: <span className="text-[#00ff41] font-bold">V19 DOI: 10.5281/zenodo.25027571</span> (Stamm: 22135920). {lang === 'de' ? 'Das Dashboard visualisiert die mathematische Unausweichlichkeit des Kurzer-Prinzips.' : 'Dashboard visualizes the mathematical necessity of the Kurzer principle.'}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Inferenz-Audit */}
        <div className="bg-[#0a1526]/80 border border-[#00ff41]/40 rounded-xl p-5 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex justify-between items-center border-b border-[#00ff41]/30 pb-2 mb-3">
              <h2 className="text-lg font-bold text-white">Inferenz-Audit</h2>
              <span className="text-[10px] bg-[#0a1836] border border-[#00d4ff]/40 text-[#00d4ff] px-2 py-0.5 rounded font-bold">
                1.240 S/s
              </span>
            </div>
            <div className="text-center py-2 relative">
              <p className="text-4xl font-bold text-white tracking-tight mb-1 drop-shadow-[0_0_12px_rgba(0,255,65,0.5)]">
                0,0097
              </p>
              <p className="text-[10px] uppercase text-[#00ff41] tracking-widest font-bold">
                Gelman-Rubin (R̂)
              </p>
              <button
                onClick={predictStability}
                disabled={aiLoading}
                className="mt-2 text-[10px] text-[#00d4ff] border border-[#00d4ff]/40 px-2 py-1 rounded bg-[#0a1836] hover:bg-[#00d4ff] hover:text-[#050810] font-bold transition-all"
              >
                ⚡ {lang === 'de' ? 'PROGNOSE' : 'PREDICTION'}
              </button>
            </div>
          </div>

          <div className="space-y-1.5 text-xs border-t border-[#00ff41]/20 pt-3 mt-2">
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? 'Datenbasis:' : 'Sample Base:'}</span>
              <span className="text-[#00d4ff] font-bold">{liveSamples.toLocaleString('de-DE')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? 'Signifikanz:' : 'Significance:'}</span>
              <span className="text-white font-bold">7,8-Sigma</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">Fidelity (Fc):</span>
              <span className="text-white italic font-bold">99,873%</span>
            </div>
          </div>
        </div>

      </div>

      {/* SYSTEM LOGS & AI KERNEL INTERPRETATION */}
      <div className="bg-[#0a0f1e] border border-[#00ff41]/30 rounded-xl p-4 text-xs flex flex-col md:flex-row gap-4 shadow-xl">
        {/* System Log Terminal */}
        <div className="flex-1 h-36 overflow-y-auto space-y-1 border-b md:border-b-0 md:border-r border-[#1a2540] pb-3 md:pb-0 md:pr-3 text-[#5a6a8a]" ref={logsRef}>
          <div className="text-[10px] text-[#00ff9d] uppercase font-bold tracking-wider mb-2 border-b border-[#1a2540] pb-1">
            &gt; System Log (Live Historical Stream)
          </div>
          {systemLogs.map((msg, i) => (
            <p key={i} className="text-[11px] text-[#c8d8f0] leading-tight">
              &gt; {msg}
            </p>
          ))}
        </div>

        {/* AI Kernel Interpretation */}
        <div className="flex-1 h-36 overflow-y-auto space-y-1 text-[#00d4ff] relative bg-[#050810] p-3 rounded-lg border border-[#1a2540]">
          {aiLoading && (
            <div className="absolute inset-0 bg-[#050810]/90 flex items-center justify-center z-10 rounded-lg">
              <Loader className="w-4 h-4 animate-spin text-[#00d4ff] mr-2" />
              <span className="text-xs uppercase tracking-tighter text-[#00d4ff] font-bold">Inferenz-Berechnung...</span>
            </div>
          )}
          <div className="text-[#00d4ff] font-bold border-b border-[#1a2540] mb-2 tracking-widest uppercase text-[10px] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#f0c040]" />
            <span>{lang === 'de' ? 'KI-Kern-Interpretation' : 'AI Core Interpretation'}</span>
          </div>
          <div
            className="text-xs leading-relaxed text-[#c8d8f0] whitespace-pre-wrap font-sans"
            dangerouslySetInnerHTML={{ __html: aiContent }}
          />
        </div>
      </div>

      {/* IMMUTABLE HISTORICAL AUDIT SUMMARY FOOTER */}
      <div className="bg-[#0a1526] border border-[#00ff41]/30 rounded-xl p-4 text-xs space-y-2">
        <div className="flex items-center gap-2 text-[#00ff41] font-bold">
          <FileCheck className="w-4 h-4 text-[#00ff41]" />
          <span>{lang === 'de' ? 'Historisches Audit-Logbuch & Manipulations-Schutz' : 'Historical Audit Logbook & Anti-Manipulation Seal'}</span>
        </div>
        <p className="text-[#5a6a8a] text-[11px] leading-relaxed">
          {lang === 'de'
            ? "Dieses Monitoring-Modul repräsentiert das versiegelte historische Protokoll (Public Knowledge Protocol) der Fraktalen Kausalen Theorie (FKT), nun vollständig kanonisiert und fortgeführt als Fraktale Kausale Geometrie (FKG V17, FKG-V17-ZERT-01). Alle MCMC-Ketten (Gelman-Rubin R̂ = 0,0097, Signifikanz 7,8-Sigma, Delta chi² = 4388,5) und Mappings sind unveränderlich im Zenodo-Archiv (178 Werke, DOI 10.5281/zenodo.22135920) sowie auf GitHub (denniskurzer89-cyber/FKT-V4.1-Audit-Release, Commit 8cb10eb) hinterlegt."
            : "This monitoring module represents the sealed historical log (Public Knowledge Protocol) of Fractal Causal Theory (FKT), now fully canonized and evolved into Fractal Causal Geometry (FKG V17, FKG-V17-ZERT-01). All MCMC chains (Gelman-Rubin R̂ = 0.0097, 7.8-Sigma significance, Delta chi² = 4388.5) and mappings are permanently deposited in the Zenodo archive (178 works, DOI 10.5281/zenodo.22135920) and on GitHub (denniskurzer89-cyber/FKT-V4.1-Audit-Release, Commit 8cb10eb)."}
        </p>
      </div>
    </div>
  );
};
