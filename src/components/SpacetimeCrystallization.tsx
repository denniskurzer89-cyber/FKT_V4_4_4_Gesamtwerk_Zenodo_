import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Zap, Radio, RefreshCw, Sparkles, Layers } from 'lucide-react';
import { Language } from '../types';

interface SpacetimeCrystallizationProps {
  lang: Language;
}

export const SpacetimeCrystallization: React.FC<SpacetimeCrystallizationProps> = ({ lang }) => {
  const [metricVal, setMetricVal] = useState<number>(1.1273);
  const [fleroviumLock, setFleroviumLock] = useState<boolean>(true);
  const [h0Value, setH0Value] = useState<number>(71.5);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // ERYQ Spacetime Visualizer Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.02;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, width, height);

      // Draw concentric spacetime crystallization grid
      const rings = 12;
      for (let r = 1; r <= rings; r++) {
        const radius = r * 16 * (metricVal / 1.1273);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r % 3 === 0 ? '#00d4ff33' : '#1a254066';
        ctx.lineWidth = r % 3 === 0 ? 1.5 : 1;
        ctx.stroke();
      }

      // Draw metric valve field lines
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2 + time * 0.2;
        const x2 = cx + Math.cos(angle) * (180 * metricVal / 1.1273);
        const y2 = cy + Math.sin(angle) * (180 * metricVal / 1.1273);

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#00d4ff15';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw Flerovium 3.773 MeV Core Lock
      if (fleroviumLock) {
        const pulse = Math.sin(time * 7.5) * 6 + 28;
        ctx.beginPath();
        ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#f0c04022';
        ctx.fill();
        ctx.strokeStyle = '#f0c040';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#00ff9d';
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [metricVal, fleroviumLock]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Cpu className="w-6 h-6 text-[#00d4ff]" />
          <h2 className="text-xl font-mono font-bold text-white">
            {lang === 'de' ? "Einstein-Kurzer Gleichung (ERYQ) Raumzeit-Simulator" : "Einstein-Kurzer Equation (ERYQ) Spacetime Simulator"}
          </h2>
        </div>
        <p className="text-xs text-[#c8d8f0]/80 max-w-4xl">
          {lang === 'de'
            ? "Die ERYQ-Feldgleichung bettet den Bulk-Tensor T_bulk direkt in das metrische Feld ein: G_μν + Λ g_μν + T_bulk · g_μν = (8πG / c⁴) T_μν. Dies eliminiert Dunkle Materie Anomalien und löst die Hubble-Spannung (H₀ = 71,5 km/s/Mpc)."
            : "The ERYQ field equation incorporates the Bulk Tensor T_bulk directly into the metric field: G_μν + Λ g_μν + T_bulk · g_μν = (8πG / c⁴) T_μν. This eliminates dark matter anomalies and resolves the Hubble tension (H₀ = 71.5 km/s/Mpc)."}
        </p>
      </div>

      {/* Grid: Canvas & Interactive Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visualizer Canvas */}
        <div className="lg:col-span-2 bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#f0c040]" />
              <h3 className="font-mono text-sm font-bold text-white">
                {lang === 'de' ? "Metrische Feldkristallisations-Visualisierung" : "Metric Field Crystallization Visualizer"}
              </h3>
            </div>
            <span className="text-xs font-mono text-[#00ff9d]">
              Skala: {metricVal.toFixed(4)} mSdR
            </span>
          </div>

          <div className="relative rounded-lg overflow-hidden border border-[#1a2540] bg-[#050810] flex items-center justify-center">
            <canvas ref={canvasRef} width={600} height={320} className="w-full h-80 block" />
            <div className="absolute bottom-3 left-3 bg-[#050810]/90 border border-[#1a2540] p-2 rounded text-[11px] font-mono text-[#c8d8f0]">
              {lang === 'de' ? "Kern: Flerovium 3,773 MeV Lock • Herzschlag: 7,50 Hz" : "Core: Flerovium 3.773 MeV Lock • Heartbeat: 7.50 Hz"}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#00d4ff]" />
            <h3 className="font-mono text-sm font-bold text-white">
              {lang === 'de' ? "ERYQ Parameter-Kalibrierung" : "ERYQ Parameter Calibration"}
            </h3>
          </div>

          {/* Metric Curvature */}
          <div>
            <div className="flex justify-between text-xs font-mono mb-2">
              <span className="text-[#c8d8f0]">{lang === 'de' ? "Metrische Einheit (mSdR)" : "Metric Unit (mSdR)"}</span>
              <span className="text-[#00d4ff] font-bold">{metricVal.toFixed(4)}</span>
            </div>
            <input
              type="range"
              min="0.8000"
              max="1.5000"
              step="0.0001"
              value={metricVal}
              onChange={(e) => setMetricVal(parseFloat(e.target.value))}
              className="w-full accent-[#00d4ff] bg-[#050810] h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* H0 Value Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono mb-2">
              <span className="text-[#c8d8f0]">{lang === 'de' ? "Hubble Parameter H_0" : "Hubble Parameter H_0"}</span>
              <span className="text-[#f0c040] font-bold">{h0Value.toFixed(1)} km/s/Mpc</span>
            </div>
            <input
              type="range"
              min="65.0"
              max="78.0"
              step="0.1"
              value={h0Value}
              onChange={(e) => setH0Value(parseFloat(e.target.value))}
              className="w-full accent-[#f0c040] bg-[#050810] h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* Flerovium Lock Toggle */}
          <div className="pt-2 border-t border-[#1a2540]">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-mono text-[#c8d8f0]">{lang === 'de' ? "3,773 MeV Flerovium Kern-Lock" : "3.773 MeV Flerovium Core Lock"}</span>
              <input
                type="checkbox"
                checked={fleroviumLock}
                onChange={(e) => setFleroviumLock(e.target.checked)}
                className="w-4 h-4 accent-[#00ff9d] rounded cursor-pointer"
              />
            </label>
          </div>

          <button
            onClick={() => {
              setMetricVal(1.1273);
              setH0Value(71.5);
              setFleroviumLock(true);
            }}
            className="w-full py-2 bg-[#1a2540] hover:bg-[#3a4a6a] text-[#c8d8f0] rounded-lg font-mono text-xs flex items-center justify-center gap-2 transition-all"
          >
            <RefreshCw className="w-3 h-3" /> {lang === 'de' ? "ERYQ Basiswerte zurücksetzen" : "Reset ERYQ Baseline"}
          </button>
        </div>
      </div>
    </div>
  );
};
