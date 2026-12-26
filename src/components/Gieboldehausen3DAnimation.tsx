import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Eye, Layers, Sparkles, Activity, ShieldCheck, Box, Maximize2 } from 'lucide-react';
import { Language } from '../types';

interface Gieboldehausen3DAnimationProps {
  depthMeters: number;
  goldGradePpm: number;
  matrixAreaHa: number;
  calculatedVolumeM3: number;
  totalRockMassTons: number;
  estimatedGoldKg: number;
  telluricStabilityIndex: number;
  lang: Language;
}

export const Gieboldehausen3DAnimation: React.FC<Gieboldehausen3DAnimationProps> = ({
  depthMeters,
  goldGradePpm,
  matrixAreaHa,
  calculatedVolumeM3,
  totalRockMassTons,
  estimatedGoldKg,
  telluricStabilityIndex,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation Controls
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [wireframeOnly, setWireframeOnly] = useState<boolean>(false);
  const [showStrataLayers, setShowStrataLayers] = useState<boolean>(true);
  const [showGoldParticles, setShowGoldParticles] = useState<boolean>(true);
  const [rotX, setRotX] = useState<number>(0.4); // Rotation around X-axis
  const [rotY, setRotY] = useState<number>(0.6); // Rotation around Y-axis
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // Mouse Interaction for 3D Drag Rotation
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    setRotY((prev) => prev + deltaX * 0.008);
    setRotX((prev) => Math.max(-1.2, Math.min(1.2, prev + deltaY * 0.008)));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Reset View
  const handleResetView = () => {
    setRotX(0.4);
    setRotY(0.6);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Generate gold particle positions inside the matrix cube
    const numParticles = Math.min(80, Math.max(15, Math.floor(goldGradePpm * 3)));
    const goldParticles = Array.from({ length: numParticles }, (_, i) => ({
      x: (Math.random() - 0.5) * 160,
      y: (Math.random() - 0.5) * 160,
      z: (Math.random() - 0.5) * 160,
      radius: 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.5,
    }));

    const render = () => {
      time += 0.02;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2 + 10;

      // Clear Canvas
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, width, height);

      // Auto rotation update
      let currentRotY = rotY;
      if (autoRotate && isPlaying && !isDragging) {
        currentRotY += 0.005;
      }

      // 3D Projection Functions
      const project3D = (x: number, y: number, z: number) => {
        // Rotate Y
        const cosY = Math.cos(currentRotY);
        const sinY = Math.sin(currentRotY);
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;

        // Rotate X
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        // Perspective
        const scale = 320 / (320 + z2);
        const projX = cx + x1 * scale;
        const projY = cy + y2 * scale;

        return { x: projX, y: projY, z: z2, scale };
      };

      // Background Grid Pattern (Radar floor)
      ctx.strokeStyle = '#1a2540';
      ctx.lineWidth = 1;
      for (let r = 50; r <= 220; r += 50) {
        ctx.beginPath();
        ctx.arc(cx, cy + 90, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3D Matrix Cube Vertices (-100 to +100 box)
      const halfSize = 90;
      const vertices = [
        { x: -halfSize, y: -halfSize, z: -halfSize },
        { x: halfSize, y: -halfSize, z: -halfSize },
        { x: halfSize, y: halfSize, z: -halfSize },
        { x: -halfSize, y: halfSize, z: -halfSize },
        { x: -halfSize, y: -halfSize, z: halfSize },
        { x: halfSize, y: -halfSize, z: halfSize },
        { x: halfSize, y: halfSize, z: halfSize },
        { x: -halfSize, y: halfSize, z: halfSize },
      ];

      const projVerts = vertices.map((v) => project3D(v.x, v.y, v.z));

      // Edges of the matrix cube
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // Back face
        [4, 5], [5, 6], [6, 7], [7, 4], // Front face
        [0, 4], [1, 5], [2, 6], [3, 7]  // Connecting edges
      ];

      // Draw Strata Layers (3D Horizontal planes dividing the cube)
      if (showStrataLayers) {
        // Strata Heights: Layer 1 (Topsoil/Alluvial), Layer 2 (Zechstein Gold Permian), Layer 3 (Basement Rock)
        const strataHeights = [-90, -30, 30, 90];
        const strataColors = [
          'rgba(240, 192, 64, 0.12)',  // Alluvial / Gold Sand
          'rgba(0, 212, 255, 0.12)',  // Zechstein Permian Salt
          'rgba(255, 107, 53, 0.12)',  // Variscian Basement
        ];
        const strataStrokeColors = ['#f0c040', '#00d4ff', '#ff6b35'];

        for (let i = 0; i < strataHeights.length - 1; i++) {
          const topY = strataHeights[i];
          const botY = strataHeights[i + 1];

          // Face points for top plane
          const p1 = project3D(-halfSize, topY, -halfSize);
          const p2 = project3D(halfSize, topY, -halfSize);
          const p3 = project3D(halfSize, topY, halfSize);
          const p4 = project3D(-halfSize, topY, halfSize);

          ctx.fillStyle = strataColors[i];
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          if (!wireframeOnly) ctx.fill();

          ctx.strokeStyle = strataStrokeColors[i];
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 2]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Draw 3D Cube Wireframe Box
      ctx.lineWidth = wireframeOnly ? 2 : 1.5;
      edges.forEach(([i, j]) => {
        const v1 = projVerts[i];
        const v2 = projVerts[j];
        ctx.strokeStyle = '#00d4ff';
        ctx.beginPath();
        ctx.moveTo(v1.x, v1.y);
        ctx.lineTo(v2.x, v2.y);
        ctx.stroke();
      });

      // Draw Depth Marker Slice Plane (Dynamic based on depthMeters slider)
      // Map depthMeters (10m - 5000m) to Y range (-90 to +90)
      const mappedY = -90 + (Math.min(5000, Math.max(10, depthMeters)) / 5000) * 180;
      const dP1 = project3D(-halfSize - 10, mappedY, -halfSize - 10);
      const dP2 = project3D(halfSize + 10, mappedY, -halfSize - 10);
      const dP3 = project3D(halfSize + 10, mappedY, halfSize + 10);
      const dP4 = project3D(-halfSize - 10, mappedY, halfSize + 10);

      // Pulse highlight for Depth Sensor Target
      const pulseOpacity = 0.2 + 0.15 * Math.sin(time * 5);
      ctx.fillStyle = `rgba(0, 255, 157, ${pulseOpacity})`;
      ctx.beginPath();
      ctx.moveTo(dP1.x, dP1.y);
      ctx.lineTo(dP2.x, dP2.y);
      ctx.lineTo(dP3.x, dP3.y);
      ctx.lineTo(dP4.x, dP4.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Depth Tag Label in 3D
      const labelPos = project3D(halfSize + 15, mappedY, 0);
      ctx.fillStyle = '#00ff9d';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`◄ ${depthMeters}m DEUFE (SENSOR TARGET)`, labelPos.x + 5, labelPos.y + 3);

      // Draw 7.50 Hz Bulk Resonant Field Waves (Vertical Sine Field)
      ctx.lineWidth = 1;
      for (let offset = -70; offset <= 70; offset += 35) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
        for (let y = -90; y <= 90; y += 5) {
          const waveX = Math.sin((y * 0.05) - time * 4) * 12;
          const proj = project3D(offset + waveX, y, 0);
          if (y === -90) ctx.moveTo(proj.x, proj.y);
          else ctx.lineTo(proj.x, proj.y);
        }
        ctx.stroke();
      }

      // Draw Au-197 Gold Nuclide Particles
      if (showGoldParticles) {
        goldParticles.forEach((p) => {
          // Floating oscillation
          const animY = p.y + Math.sin(time * p.speed + p.phase) * 4;
          const proj = project3D(p.x, animY, p.z);

          // Glowing gold halo
          const glow = ctx.createRadialGradient(proj.x, proj.y, 0, proj.x, proj.y, p.radius * 3.5);
          glow.addColorStop(0, '#ffe066');
          glow.addColorStop(0.5, 'rgba(240, 192, 64, 0.4)');
          glow.addColorStop(1, 'rgba(240, 192, 64, 0)');

          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.radius * 3.5, 0, Math.PI * 2);
          ctx.fill();

          // Particle Core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.radius * 0.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Surface Sensor Probe Node (At top center of cube)
      const topProbe = project3D(0, -100, 0);
      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(topProbe.x, topProbe.y, 8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#00ff9d';
      ctx.beginPath();
      ctx.arc(topProbe.x, topProbe.y, 3, 0, Math.PI * 2);
      ctx.fill();

      // Pinging sensor line from probe to target depth
      const targetProbe = project3D(0, mappedY, 0);
      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(topProbe.x, topProbe.y);
      ctx.lineTo(targetProbe.x, targetProbe.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Oscilloscope Trace HUD at bottom right of canvas
      const oscWidth = 140;
      const oscHeight = 35;
      const oscX = width - oscWidth - 15;
      const oscY = height - oscHeight - 15;

      ctx.fillStyle = 'rgba(5, 8, 16, 0.85)';
      ctx.strokeStyle = '#1a2540';
      ctx.lineWidth = 1;
      ctx.fillRect(oscX, oscY, oscWidth, oscHeight);
      ctx.strokeRect(oscX, oscY, oscWidth, oscHeight);

      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px < oscWidth; px++) {
        const val = Math.sin((px * 0.15) - time * 6) * 12;
        if (px === 0) ctx.moveTo(oscX + px, oscY + oscHeight / 2 + val);
        else ctx.lineTo(oscX + px, oscY + oscHeight / 2 + val);
      }
      ctx.stroke();

      ctx.fillStyle = '#00ff9d';
      ctx.font = '9px monospace';
      ctx.fillText('7.50 Hz BULK LOCK', oscX + 5, oscY + 11);

      if (isPlaying) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [
    isPlaying,
    wireframeOnly,
    showStrataLayers,
    showGoldParticles,
    rotX,
    rotY,
    autoRotate,
    depthMeters,
    goldGradePpm,
  ]);

  return (
    <div className="bg-[#050810] border border-[#f0c040]/40 rounded-xl p-4 shadow-2xl relative overflow-hidden space-y-4">
      {/* Animation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#1a2540] pb-3">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-[#f0c040] animate-pulse" />
          <div>
            <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
              <span>{lang === 'de' ? "Gieboldehausen 3D-Matrix & Substrat-Simulation" : "Gieboldehausen 3D Matrix & Substrate Simulation"}</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30">
                LIVE 3D
              </span>
            </h3>
            <p className="text-[11px] font-mono text-[#5a6a8a]">
              {lang === 'de'
                ? "Interaktives 3D-Volumenmodell (Zechstein-Perm-Schichten & Au-197 Schweremineral-Partikel)"
                : "Interactive 3D volumetric model (Zechstein Permian strata & Au-197 heavy mineral particles)"}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-all border ${
              isPlaying
                ? 'bg-[#1a2540] text-[#00d4ff] border-[#00d4ff]/40 hover:bg-[#2a3a5a]'
                : 'bg-[#00ff9d]/20 text-[#00ff9d] border-[#00ff9d]/40 hover:bg-[#00ff9d]/30'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (lang === 'de' ? "Pause" : "Pause") : (lang === 'de' ? "Start" : "Play")}</span>
          </button>

          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-all border ${
              autoRotate
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/40'
                : 'bg-[#1a2540] text-[#5a6a8a] border-[#1a2540] hover:text-[#c8d8f0]'
            }`}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate && isPlaying ? 'animate-spin' : ''}`} />
            <span>{lang === 'de' ? "3D-Spin" : "3D Spin"}</span>
          </button>

          <button
            onClick={handleResetView}
            className="p-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#c8d8f0] rounded-lg transition-all"
            title={lang === 'de' ? "Ansicht zurücksetzen" : "Reset View"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D Canvas Area */}
      <div className="relative w-full h-[360px] bg-[#03050a] border border-[#1a2540] rounded-xl overflow-hidden cursor-grab active:cursor-grabbing">
        <canvas
          ref={canvasRef}
          width={700}
          height={360}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="w-full h-full block"
        />

        {/* Canvas HUD Overlay Top Left */}
        <div className="absolute top-3 left-3 bg-[#050810]/90 border border-[#1a2540] p-3 rounded-lg font-mono text-[11px] text-[#c8d8f0] space-y-1 backdrop-blur-md pointer-events-none">
          <div className="flex items-center gap-1.5 text-[#f0c040] font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "GIEBOLDEHAUSEN 3D BEMESSUNG" : "GIEBOLDEHAUSEN 3D RATING"}</span>
          </div>
          <div className="text-[10px] text-[#5a6a8a]">51.5606° N, 10.2186° E</div>
          <div className="pt-1 border-t border-[#1a2540] space-y-0.5">
            <div><span className="text-[#5a6a8a]">Masse:</span> <span className="text-white font-bold">{totalRockMassTons.toLocaleString('de-DE', { maximumFractionDigits: 0 })} t</span></div>
            <div><span className="text-[#5a6a8a]">Volumen:</span> <span className="text-[#00d4ff] font-bold">{calculatedVolumeM3.toLocaleString('de-DE', { maximumFractionDigits: 0 })} m³</span></div>
            <div><span className="text-[#5a6a8a]">Au-Gehalt:</span> <span className="text-[#f0c040] font-bold">{goldGradePpm.toFixed(1)} g/t ({estimatedGoldKg >= 1000 ? (estimatedGoldKg/1000).toFixed(2) + ' t' : estimatedGoldKg.toFixed(1) + ' kg'})</span></div>
            <div><span className="text-[#5a6a8a]">mSdR Index:</span> <span className="text-[#00ff9d] font-bold">{telluricStabilityIndex.toFixed(3)} %</span></div>
          </div>
        </div>

        {/* Interactive Layer Toggles HUD Top Right */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            onClick={() => setShowStrataLayers(!showStrataLayers)}
            className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition-all border ${
              showStrataLayers
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/40'
                : 'bg-[#050810]/80 text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>{lang === 'de' ? "Schichten" : "Strata"}</span>
          </button>

          <button
            onClick={() => setShowGoldParticles(!showGoldParticles)}
            className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition-all border ${
              showGoldParticles
                ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]/40'
                : 'bg-[#050810]/80 text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{lang === 'de' ? "Au-Partikel" : "Au Particles"}</span>
          </button>

          <button
            onClick={() => setWireframeOnly(!wireframeOnly)}
            className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition-all border ${
              wireframeOnly
                ? 'bg-[#00ff9d]/20 text-[#00ff9d] border-[#00ff9d]/40'
                : 'bg-[#050810]/80 text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{lang === 'de' ? "Gittermodell" : "Wireframe"}</span>
          </button>
        </div>

        {/* Drag Hint Footer */}
        <div className="absolute bottom-3 left-3 text-[10px] font-mono text-[#5a6a8a] flex items-center gap-1 bg-[#050810]/80 px-2 py-1 rounded border border-[#1a2540] pointer-events-none">
          <span>💡 {lang === 'de' ? "Gedrückt halten & ziehen, um 3D-Matrix frei im Raum zu drehen" : "Click & drag to rotate 3D matrix in space"}</span>
        </div>
      </div>

      {/* Strata Legend & Measurement Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div className="p-2.5 rounded-lg bg-[#050810] border border-[#f0c040]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#f0c040] inline-block"></span>
            <div>
              <span className="text-white font-bold block text-[11px]">{lang === 'de' ? "Schicht 1: Alluvialsande" : "Layer 1: Alluvial Sands"}</span>
              <span className="text-[10px] text-[#5a6a8a]">0 - 30m Teufe (Goldflitter)</span>
            </div>
          </div>
          <span className="text-[10px] text-[#f0c040] font-bold">7,50 Hz</span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#050810] border border-[#00d4ff]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#00d4ff] inline-block"></span>
            <div>
              <span className="text-white font-bold block text-[11px]">{lang === 'de' ? "Schicht 2: Zechstein Perm" : "Layer 2: Zechstein Permian"}</span>
              <span className="text-[10px] text-[#5a6a8a]">30 - 500m (Gyp-Salz Matrix)</span>
            </div>
          </div>
          <span className="text-[10px] text-[#00d4ff] font-bold">99,78%</span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#050810] border border-[#ff6b35]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ff6b35] inline-block"></span>
            <div>
              <span className="text-white font-bold block text-[11px]">{lang === 'de' ? "Schicht 3: Grundgebirge" : "Layer 3: Basement Rock"}</span>
              <span className="text-[10px] text-[#5a6a8a]">500 - 5000m (Variszisch)</span>
            </div>
          </div>
          <span className="text-[10px] text-[#ff6b35] font-bold">Bulk-Fix</span>
        </div>
      </div>
    </div>
  );
};
