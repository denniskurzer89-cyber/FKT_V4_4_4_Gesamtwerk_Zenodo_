import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Cpu,
  Layers,
  Zap,
  RefreshCw,
  Sliders,
  ShieldCheck,
  Flame,
  Globe,
  Database,
  Crosshair,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
  Maximize2,
  ExternalLink,
  MapPin,
  Compass
} from 'lucide-react';
import { Language } from '../types';
import { D3LohbergGeoVis } from './D3LohbergGeoVis';

interface KFemLohbergModuleProps {
  lang: Language;
}

export const KFemLohbergModule: React.FC<KFemLohbergModuleProps> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Simulation State
  const [mode, setMode] = useState<'lohberg' | 'quantum'>('lohberg');
  const [zone, setZone] = useState<'lohberg' | 'hellberge'>('lohberg');
  const [gridResolution, setGridResolution] = useState<number>(36);
  const [tBulk, setTBulk] = useState<number>(1.1273);
  const [pufferActive, setPufferActive] = useState<boolean>(true);
  const [isentropicLocked, setIsentropicLocked] = useState<boolean>(true);

  // Diagnostics
  const [localizedVolume, setLocalizedVolume] = useState<string>('42,8');
  const [maxShearMPa, setMaxShearMPa] = useState<number>(0.042);
  const [wignerVal, setWignerVal] = useState<number>(-0.873);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Physics Nodes & Elements Refs
  const nodesRef = useRef<any[]>([]);
  const elementsRef = useRef<any[]>([]);
  const isDraggingRef = useRef<boolean>(false);
  const selectedNodeRef = useRef<any | null>(null);

  // Active Tab for Audit Documentation
  const [auditTab, setAuditTab] = useState<'kfem' | 'axioms' | 'planet' | 'subatomic' | 'geodynamo'>('kfem');

  // View Mode: 2D Topo Map vs D3 Geodata Topology vs Embedded Google Maps vs Mesh Canvas
  const [viewMode, setViewMode] = useState<'map' | 'd3' | 'google' | 'mesh'>('map');
  const [googleMapType, setGoogleMapType] = useState<'k' | 'h' | 'p'>('h'); // k = Satellite, h = Hybrid, p = Terrain

  // Map Overlay Toggles
  const [showTopography, setShowTopography] = useState<boolean>(true);
  const [showKFemOverlay, setShowKFemOverlay] = useState<boolean>(true);
  const [showGoldHeatmap, setShowGoldHeatmap] = useState<boolean>(true);
  const [showWaypoints, setShowWaypoints] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);

  // Map Zoom & Pan
  const [mapZoom, setMapZoom] = useState<number>(1.0);
  const [mapPan, setMapPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Selected Map POI Inspector
  const [selectedPoi, setSelectedPoi] = useState<any | null>({
    id: 'lohberg',
    nameDe: 'Loh-Berg Haupt-Hotspot (37434 Gieboldehausen)',
    nameEn: 'Loh-Berg Main Hotspot (37434 Gieboldehausen)',
    coords: '51.600000° N, 10.233333° E',
    elevation: '228 m ü. NHN',
    goldDensity: '1.62 (Maximal)',
    stressLimit: '1,1273 m S d R (Sättigung)',
    layerInfoDe: '0-10m: Quartärer Kies (Puffer) | >10m: Buntsandstein-Kern mit Gold-Eigenmode (Loh-Berg, 37434 Gieboldehausen)',
    layerInfoEn: '0-10m: Quaternary Gravel (Buffer) | >10m: Buntsandstein Core with Gold Eigenmode (Loh-Berg, 37434 Gieboldehausen)'
  });

  // Initialize and rebuild grid
  const rebuildGrid = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 60;
    const w = width - padding * 2;
    const h = height - padding * 2;
    const dx = w / (gridResolution - 1);
    const dy = h / (gridResolution - 1);

    const newNodes: any[] = [];
    const newElements: any[] = [];

    for (let i = 0; i < gridResolution; i++) {
      for (let j = 0; j < gridResolution; j++) {
        const bx = padding + i * dx;
        const by = padding + j * dy;

        const cx = (i - gridResolution / 2) / (gridResolution / 2);
        const cy = (j - gridResolution / 2) / (gridResolution / 2);
        const distFromCenter = Math.sqrt(cx * cx + cy * cy);

        const isPufferLayer = pufferActive && j < gridResolution * 0.25;

        let density = 0;
        if (mode === 'lohberg') {
          if (!isPufferLayer) {
            if (zone === 'lohberg') {
              const dist = Math.sqrt((cx - 0.15) * (cx - 0.15) + (cy - 0.1) * (cy - 0.1));
              density = Math.exp(-dist * 3.8) * 1.6;
            } else {
              const dist1 = Math.sqrt((cx + 0.3) * (cx + 0.3) + cy * cy);
              const dist2 = Math.sqrt((cx - 0.3) * (cx - 0.3) + cy * cy);
              density = (Math.exp(-dist1 * 4.5) + Math.exp(-dist2 * 4.5)) * 1.3;
            }
          }
        } else {
          density = Math.cos(distFromCenter * Math.PI * 3.0) * Math.exp(-distFromCenter * 2.0);
        }

        newNodes.push({
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          isPuffer: isPufferLayer,
          density: density,
          i,
          j
        });
      }
    }

    for (let i = 0; i < gridResolution - 1; i++) {
      for (let j = 0; j < gridResolution - 1; j++) {
        const idx = i * gridResolution + j;
        newElements.push([
          idx,
          idx + 1,
          idx + gridResolution + 1,
          idx + gridResolution
        ]);
      }
    }

    nodesRef.current = newNodes;
    elementsRef.current = newElements;
  };

  // Canvas Resize Listener
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        rebuildGrid();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [gridResolution, mode, zone, pufferActive]);

  // Update volume prediction when T_Bulk changes
  useEffect(() => {
    const deviation = Math.abs(tBulk - 1.1273);
    const estVol = Math.max(12.5, 42.8 * (1.0 - deviation * 15)).toFixed(1).replace('.', ',');
    setLocalizedVolume(estVol);
  }, [tBulk]);

  // Animation Frame Loop
  useEffect(() => {
    let animId: number;

    const animate = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const nodes = nodesRef.current;
      const elements = elementsRef.current;

      const kSpring = 0.085 * (tBulk / 1.1273);
      const damping = isentropicLocked ? 0.88 : 0.98;

      let currentMaxShear = 0;
      let minWigner = 0;

      for (let n of nodes) {
        if (n === selectedNodeRef.current && isDraggingRef.current) continue;

        const fx = (n.baseX - n.x) * kSpring;
        const fy = (n.baseY - n.y) * kSpring;

        n.vx = (n.vx + fx) * damping;
        n.vy = (n.vy + fy) * damping;

        n.x += n.vx;
        n.y += n.vy;

        const shear = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
        if (shear > currentMaxShear) currentMaxShear = shear;

        if (n.density < minWigner) minWigner = n.density;
      }

      setMaxShearMPa(parseFloat((currentMaxShear * 0.015).toFixed(3)));
      setWignerVal(parseFloat((minWigner - currentMaxShear * 0.04).toFixed(3)));

      // Render
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (viewMode === 'mesh') {
        // --- 1. MESH CANVAS MODE ---
        for (let el of elements) {
          const n1 = nodes[el[0]];
          const n2 = nodes[el[1]];
          const n3 = nodes[el[2]];
          const n4 = nodes[el[3]];

          if (!n1 || !n2 || !n3 || !n4) continue;

          const avgDensity = (n1.density + n2.density + n3.density + n4.density) / 4;
          const isPufferElement = n1.isPuffer || n2.isPuffer || n3.isPuffer || n4.isPuffer;

          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.lineTo(n3.x, n3.y);
          ctx.lineTo(n4.x, n4.y);
          ctx.closePath();

          if (mode === 'lohberg') {
            if (isPufferElement) {
              ctx.fillStyle = 'rgba(30, 58, 138, 0.4)';
              ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
            } else if (avgDensity > 0.6) {
              ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(0.85, avgDensity * 0.6)})`;
              ctx.strokeStyle = '#f59e0b';
            } else {
              ctx.fillStyle = `rgba(15, 23, 42, ${Math.max(0.1, avgDensity * 0.3)})`;
              ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
            }
          } else {
            if (avgDensity < 0) {
              ctx.fillStyle = `rgba(244, 63, 94, ${Math.min(0.8, Math.abs(avgDensity))})`;
              ctx.strokeStyle = 'rgba(244, 63, 94, 0.3)';
            } else {
              ctx.fillStyle = `rgba(16, 185, 129, ${Math.min(0.8, avgDensity * 0.5)})`;
              ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
            }
          }

          ctx.fill();
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        // Draw Grid Nodes
        for (let n of nodes) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
          if (n.isPuffer) {
            ctx.fillStyle = '#3b82f6';
          } else if (n.density > 0.8) {
            ctx.fillStyle = '#f59e0b';
          } else {
            ctx.fillStyle = 'rgba(100, 116, 139, 0.5)';
          }
          ctx.fill();
        }

        // Highlight Dragged Node
        if (selectedNodeRef.current) {
          ctx.beginPath();
          ctx.arc(selectedNodeRef.current.x, selectedNodeRef.current.y, 7, 0, Math.PI * 2);
          ctx.strokeStyle = '#00d4ff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        // --- 2. 2D TOPOGRAPHIC MAP VIEW MODE ---
        ctx.save();
        // Apply Zoom & Pan
        ctx.translate(canvas.width / 2 + mapPan.x, canvas.height / 2 + mapPan.y);
        ctx.scale(mapZoom, mapZoom);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);

        const mapW = canvas.width;
        const mapH = canvas.height;

        // Map Base Background
        ctx.fillStyle = '#050a18';
        ctx.fillRect(0, 0, mapW, mapH);

        // Latitude & Longitude Geographic Grid Lines
        ctx.strokeStyle = 'rgba(26, 37, 64, 0.6)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        for (let x = 60; x < mapW; x += 80) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, mapH);
          ctx.stroke();
          ctx.fillStyle = 'rgba(90, 106, 138, 0.6)';
          ctx.font = '9px monospace';
          ctx.fillText(`10.${(233 + (x / mapW) * 20).toFixed(1)}° E`, x + 3, 14);
        }

        for (let y = 50; y < mapH; y += 70) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(mapW, y);
          ctx.stroke();
          ctx.fillStyle = 'rgba(90, 106, 138, 0.6)';
          ctx.font = '9px monospace';
          ctx.fillText(`51.${(600 + ((mapH - y) / mapH) * 20).toFixed(1)}° N`, 6, y - 4);
        }
        ctx.setLineDash([]);

        // Sector 37434 Boundary Box
        const secX = mapW * 0.15;
        const secY = mapH * 0.12;
        const secW = mapW * 0.72;
        const secH = mapH * 0.76;

        ctx.strokeStyle = '#f0c040';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(secX, secY, secW, secH);
        ctx.setLineDash([]);

        ctx.fillStyle = '#f0c040';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('SEKTOR 37434 (GIEBOLDEHAUSEN)', secX + 8, secY + 16);

        // Topographic Contours (Isolines)
        if (showTopography) {
          const centerLohberg = { x: mapW * 0.52, y: mapH * 0.42 };
          const centerHellberge = { x: mapW * 0.28, y: mapH * 0.25 };

          const drawContour = (cx: number, cy: number, rx: number, ry: number, label: string, color: string) => {
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, -0.2, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.fillStyle = color;
            ctx.font = '9px monospace';
            ctx.fillText(label, cx + rx * 0.7, cy - ry * 0.4);
          };

          // Lohberg Hill 228m Contours
          drawContour(centerLohberg.x, centerLohberg.y, 180, 120, '160m', 'rgba(56, 189, 248, 0.25)');
          drawContour(centerLohberg.x, centerLohberg.y, 140, 90, '180m', 'rgba(56, 189, 248, 0.4)');
          drawContour(centerLohberg.x, centerLohberg.y, 95, 60, '200m', 'rgba(240, 192, 64, 0.5)');
          drawContour(centerLohberg.x, centerLohberg.y, 50, 32, '220m', 'rgba(240, 192, 64, 0.7)');
          drawContour(centerLohberg.x, centerLohberg.y, 22, 14, '228m (Lohberg Peak)', '#f0c040');

          // Hellberge Nord Contours
          drawContour(centerHellberge.x, centerHellberge.y, 110, 70, '180m', 'rgba(56, 189, 248, 0.3)');
          drawContour(centerHellberge.x, centerHellberge.y, 65, 40, '210m (Hellberge Nord)', 'rgba(240, 192, 64, 0.6)');
        }

        // Gold Density Heatmap Overlay
        if (showGoldHeatmap) {
          const lohbergX = mapW * 0.52;
          const lohbergY = mapH * 0.42;
          const grad1 = ctx.createRadialGradient(lohbergX, lohbergY, 5, lohbergX, lohbergY, 130);
          grad1.addColorStop(0, 'rgba(245, 158, 11, 0.75)');
          grad1.addColorStop(0.4, 'rgba(245, 158, 11, 0.35)');
          grad1.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

          ctx.fillStyle = grad1;
          ctx.beginPath();
          ctx.arc(lohbergX, lohbergY, 130, 0, Math.PI * 2);
          ctx.fill();

          const hellX = mapW * 0.28;
          const hellY = mapH * 0.25;
          const grad2 = ctx.createRadialGradient(hellX, hellY, 5, hellX, hellY, 90);
          grad2.addColorStop(0, 'rgba(245, 158, 11, 0.6)');
          grad2.addColorStop(0.5, 'rgba(245, 158, 11, 0.2)');
          grad2.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

          ctx.fillStyle = grad2;
          ctx.beginPath();
          ctx.arc(hellX, hellY, 90, 0, Math.PI * 2);
          ctx.fill();
        }

        // K-FEM Elastic Deformation Mesh Overlay
        if (showKFemOverlay && nodes.length > 0) {
          ctx.strokeStyle = 'rgba(0, 212, 255, 0.15)';
          ctx.lineWidth = 0.6;
          for (let el of elements) {
            const n1 = nodes[el[0]];
            const n2 = nodes[el[1]];
            const n3 = nodes[el[2]];
            const n4 = nodes[el[3]];
            if (n1 && n2 && n3 && n4) {
              ctx.beginPath();
              ctx.moveTo(n1.x, n1.y);
              ctx.lineTo(n2.x, n2.y);
              ctx.lineTo(n3.x, n3.y);
              ctx.lineTo(n4.x, n4.y);
              ctx.closePath();
              ctx.stroke();
            }
          }
        }

        // Transverse Bulk-Tensor Shear Vectors
        if (showVectors) {
          const time = Date.now() * 0.002;
          ctx.strokeStyle = '#00ff9d';
          ctx.fillStyle = '#00ff9d';
          ctx.lineWidth = 1.2;

          for (let vx = secX + 40; vx < secX + secW; vx += 70) {
            for (let vy = secY + 40; vy < secY + secH; vy += 60) {
              const dx = Math.cos(time + vx * 0.01) * 16;
              const dy = Math.sin(time + vy * 0.01) * 16;

              ctx.beginPath();
              ctx.moveTo(vx, vy);
              ctx.lineTo(vx + dx, vy + dy);
              ctx.stroke();

              // Arrow head
              ctx.beginPath();
              ctx.arc(vx + dx, vy + dy, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Interactive Map Waypoints & Markers
        if (showWaypoints) {
          const waypoints = [
            {
              id: 'lohberg',
              nameDe: 'Loh-Berg, 37434 Gieboldehausen (Max Gold-Dichte)',
              nameEn: 'Loh-Berg, 37434 Gieboldehausen (Max Gold Density)',
              coords: '51.600000° N, 10.233333° E',
              elevation: '228 m ü. NHN',
              goldDensity: '1.62 (Maximal)',
              stressLimit: '1,1273 m S d R (Sättigung)',
              layerInfoDe: 'Loh-Berg 37434 Gieboldehausen. 0-10m: Quartärer Kies | >10m: Buntsandstein-Kern mit Gold-Eigenmode',
              layerInfoEn: 'Loh-Berg 37434 Gieboldehausen. 0-10m: Quaternary Gravel | >10m: Buntsandstein Core with Gold Eigenmode',
              x: mapW * 0.52,
              y: mapH * 0.42,
              color: '#f0c040'
            },
            {
              id: 'g3',
              nameDe: 'Bohrung Gieboldehausen 3 (G3)',
              nameEn: 'Drilling Gieboldehausen 3 (G3)',
              coords: '51.598500° N, 10.231000° E',
              elevation: '174 m ü. NHN',
              goldDensity: '1.45 (Buntsandstein)',
              stressLimit: '1,1273 m S d R',
              layerInfoDe: 'Historische Kernbohrung G3: 0-10m Kies, 10-45m Buntsandstein-Vererzung.',
              layerInfoEn: 'Historical Core Drilling G3: 0-10m gravel, 10-45m Buntsandstein mineralization.',
              x: mapW * 0.42,
              y: mapH * 0.50,
              color: '#00d4ff'
            },
            {
              id: 'hellberge',
              nameDe: 'Hellberge Nord Störungszone',
              nameEn: 'Hellberge North Fault Zone',
              coords: '51.605000° N, 10.228000° E',
              elevation: '210 m ü. NHN',
              goldDensity: '1.28 (Sekundärknoten)',
              stressLimit: '1,1268 m S d R',
              layerInfoDe: 'Tektonische Scherung im Buntsandstein. Piezo-seismischer Resonator.',
              layerInfoEn: 'Tectonic shear in Buntsandstein. Piezo-seismic resonator.',
              x: mapW * 0.28,
              y: mapH * 0.25,
              color: '#ff6b35'
            },
            {
              id: 'amt',
              nameDe: 'AMT Messprofil 01 (Trasse)',
              nameEn: 'AMT Profile Line 01',
              coords: '51.5605° N, 10.2250° E',
              elevation: '168 m ü. NHN',
              goldDensity: '0.92 (Magnetotellurik)',
              stressLimit: '1,1270 m S d R',
              layerInfoDe: 'Audiofrequenz-Magnetotellurik Trasse. ELF-Band Empfänger < 1 Hz.',
              layerInfoEn: 'Audio-frequency Magnetotelluric profile line. ELF-band receiver < 1 Hz.',
              x: mapW * 0.62,
              y: mapH * 0.65,
              color: '#00ff9d'
            },
            {
              id: 'inkel',
              nameDe: 'Inkel Resonanz-Transduktor',
              nameEn: 'Inkel Resonance Transducer',
              coords: '51.5580° N, 10.2120° E',
              elevation: '158 m ü. NHN',
              goldDensity: '1.15 (Eichpunkt)',
              stressLimit: '1,1273 m S d R (Locked)',
              layerInfoDe: 'Dezentraler Transduktor im Eichsfelder Becken mit GMA-Beschichtung.',
              layerInfoEn: 'Decentralized transducer in Eichsfeld basin with GMA coating.',
              x: mapW * 0.35,
              y: mapH * 0.72,
              color: '#a855f7'
            }
          ];

          for (let wp of waypoints) {
            const isSelected = selectedPoi?.id === wp.id;

            // Pulsing Outer Ring
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, isSelected ? 14 : 9, 0, Math.PI * 2);
            ctx.strokeStyle = wp.color;
            ctx.lineWidth = isSelected ? 2.5 : 1.2;
            ctx.stroke();

            // Inner Pin Dot
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, isSelected ? 5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = wp.color;
            ctx.fill();

            // Waypoint Text Label
            ctx.fillStyle = '#ffffff';
            ctx.font = isSelected ? 'bold 11px monospace' : '10px monospace';
            const title = lang === 'de' ? wp.nameDe : wp.nameEn;
            ctx.fillText(title, wp.x + 12, wp.y + 3);
          }
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [tBulk, isentropicLocked, mode]);

  // Mouse & Touch Interactions
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    if (viewMode === 'map') {
      const mapW = canvas.width;
      const mapH = canvas.height;
      const waypoints = [
        {
          id: 'lohberg',
          nameDe: 'Loh-Berg, 37434 Gieboldehausen (Max Gold-Dichte)',
          nameEn: 'Loh-Berg, 37434 Gieboldehausen (Max Gold Density)',
          coords: '51.600000° N, 10.233333° E',
          elevation: '228 m ü. NHN',
          goldDensity: '1.62 (Maximal)',
          stressLimit: '1,1273 m S d R (Sättigung)',
          layerInfoDe: '0-10m: Quartärer Kies (Puffer) | >10m: Buntsandstein-Kern mit Gold-Eigenmode (Loh-Berg 37434)',
          layerInfoEn: '0-10m: Quaternary Gravel (Buffer) | >10m: Buntsandstein Core with Gold Eigenmode (Loh-Berg 37434)',
          x: mapW * 0.52,
          y: mapH * 0.42
        },
        {
          id: 'g3',
          nameDe: 'Bohrung Gieboldehausen 3 (G3)',
          nameEn: 'Drilling Gieboldehausen 3 (G3)',
          coords: '51.598500° N, 10.231000° E',
          elevation: '174 m ü. NHN',
          goldDensity: '1.45 (Buntsandstein)',
          stressLimit: '1,1273 m S d R',
          layerInfoDe: 'Historische Kernbohrung G3: 0-10m Kies, 10-45m Buntsandstein-Vererzung.',
          layerInfoEn: 'Historical Core Drilling G3: 0-10m gravel, 10-45m Buntsandstein mineralization.',
          x: mapW * 0.42,
          y: mapH * 0.50
        },
        {
          id: 'hellberge',
          nameDe: 'Hellberge Nord Störungszone',
          nameEn: 'Hellberge North Fault Zone',
          coords: '51.605000° N, 10.228000° E',
          elevation: '210 m ü. NHN',
          goldDensity: '1.28 (Sekundärknoten)',
          stressLimit: '1,1268 m S d R',
          layerInfoDe: 'Tektonische Scherung im Buntsandstein. Piezo-seismischer Resonator.',
          layerInfoEn: 'Tectonic shear in Buntsandstein. Piezo-seismic resonator.',
          x: mapW * 0.28,
          y: mapH * 0.25
        },
        {
          id: 'amt',
          nameDe: 'AMT Messprofil 01 (Trasse)',
          nameEn: 'AMT Profile Line 01',
          coords: '51.5605° N, 10.2250° E',
          elevation: '168 m ü. NHN',
          goldDensity: '0.92 (Magnetotellurik)',
          stressLimit: '1,1270 m S d R',
          layerInfoDe: 'Audiofrequenz-Magnetotellurik Trasse. ELF-Band Empfänger < 1 Hz.',
          layerInfoEn: 'Audio-frequency Magnetotelluric profile line. ELF-band receiver < 1 Hz.',
          x: mapW * 0.62,
          y: mapH * 0.65
        },
        {
          id: 'inkel',
          nameDe: 'Inkel Resonanz-Transduktor',
          nameEn: 'Inkel Resonance Transducer',
          coords: '51.5580° N, 10.2120° E',
          elevation: '158 m ü. NHN',
          goldDensity: '1.15 (Eichpunkt)',
          stressLimit: '1,1273 m S d R (Locked)',
          layerInfoDe: 'Dezentraler Transduktor im Eichsfelder Becken mit GMA-Beschichtung.',
          layerInfoEn: 'Decentralized transducer in Eichsfeld basin with GMA coating.',
          x: mapW * 0.35,
          y: mapH * 0.72
        }
      ];

      for (let wp of waypoints) {
        const dx = wp.x - x;
        const dy = wp.y - y;
        if (Math.sqrt(dx * dx + dy * dy) < 35) {
          setSelectedPoi(wp);
          return;
        }
      }
    } else {
      isDraggingRef.current = true;
      findNearestNode(x, y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    if (isDraggingRef.current && selectedNodeRef.current) {
      selectedNodeRef.current.x = x;
      selectedNodeRef.current.y = y;
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    selectedNodeRef.current = null;
  };

  const findNearestNode = (x: number, y: number) => {
    let minDist = 35;
    selectedNodeRef.current = null;
    for (let n of nodesRef.current) {
      const dx = n.x - x;
      const dy = n.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        selectedNodeRef.current = n;
      }
    }
  };

  const triggerAmtScan = () => {
    for (let n of nodesRef.current) {
      if (!n.isPuffer && n.density > 0.4) {
        n.vx += (Math.random() - 0.5) * 9.0;
        n.vy += (Math.random() - 0.5) * 9.0;
      }
    }
  };

  const applyShearPulse = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    for (let n of nodesRef.current) {
      const dx = n.baseX - cx;
      const dy = n.baseY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) + 0.1;
      n.vx += (dy / dist) * 14.0;
      n.vy += (-dx / dist) * 14.0;
    }
  };

  const resetGrid = () => {
    for (let n of nodesRef.current) {
      n.x = n.baseX;
      n.y = n.baseY;
      n.vx = 0;
      n.vy = 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Interactive HUD */}
      <div className="bg-[#0a0f1e] border border-[#f0c040]/30 rounded-xl p-5 shadow-xl shadow-black/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#f0c040]/10 border border-[#f0c040]/30 rounded-xl text-[#f0c040]">
            <Crosshair className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-mono font-bold text-white flex items-center gap-2">
              <span>{lang === 'de' ? "2D K-FEM Matrix & Lohberg Auditor" : "2D K-FEM Matrix & Lohberg Auditor"}</span>
              <span className="px-2 py-0.5 text-[10px] bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 rounded font-normal">
                V4.4.4 SEALED
              </span>
            </h2>
            <p className="text-xs font-mono text-[#5a6a8a]">
              {lang === 'de'
                ? "Sektor 37434 Gieboldehausen • Buntsandstein Gold-Eigenmoden & Transverse Bulk-Scherwellen"
                : "Sector 37434 Gieboldehausen • Buntsandstein Gold Eigenmodes & Transverse Bulk Shear Waves"}
            </p>
          </div>
        </div>

        {/* Global Key Metrics Badges */}
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
          <div className="bg-[#050810] border border-[#1a2540] px-3 py-1.5 rounded-lg">
            <span className="text-[#5a6a8a] block text-[10px]">m S d R Limit:</span>
            <span className="text-[#f0c040] font-bold">1,1273</span>
          </div>
          <div className="bg-[#050810] border border-[#1a2540] px-3 py-1.5 rounded-lg">
            <span className="text-[#5a6a8a] block text-[10px]">Causal Fidelity:</span>
            <span className="text-[#00ff9d] font-bold">99.873%</span>
          </div>
          <div className="bg-[#050810] border border-[#1a2540] px-3 py-1.5 rounded-lg">
            <span className="text-[#5a6a8a] block text-[10px]">²⁹⁸Fl-Anker:</span>
            <span className="text-[#00d4ff] font-bold">3,773 MeV</span>
          </div>
          <div className="bg-[#050810] border border-[#1a2540] px-3 py-1.5 rounded-lg">
            <span className="text-[#5a6a8a] block text-[10px]">Gelman-Rubin R̂:</span>
            <span className="text-[#00ff9d] font-bold">0,0097</span>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout: Controls + Interactive Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Column (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-xl space-y-5">
            {/* Mode & Zone Selection */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-[#f0c040] uppercase tracking-wider block">
                1. {lang === 'de' ? "Modus & Lithosphärische Zone" : "1. Mode & Lithospheric Zone"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMode('lohberg');
                    rebuildGrid();
                  }}
                  className={`py-2 px-3 text-xs font-mono font-bold rounded-xl transition-all border ${
                    mode === 'lohberg'
                      ? 'bg-[#f0c040] text-[#050810] border-[#f0c040]'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-white'
                  }`}
                >
                  Sektor Lohberg (2D)
                </button>
                <button
                  onClick={() => {
                    setMode('quantum');
                    rebuildGrid();
                  }}
                  className={`py-2 px-3 text-xs font-mono font-bold rounded-xl transition-all border ${
                    mode === 'quantum'
                      ? 'bg-[#00d4ff] text-[#050810] border-[#00d4ff]'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-white'
                  }`}
                >
                  Sr-88 Quanten-Ion
                </button>
              </div>

              {mode === 'lohberg' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      setZone('lohberg');
                      rebuildGrid();
                    }}
                    className={`py-1.5 px-2 text-[11px] font-mono rounded-lg transition-all border ${
                      zone === 'lohberg'
                        ? 'bg-[#1a2540] text-[#f0c040] border-[#f0c040]/40'
                        : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                    }`}
                  >
                    Lohberg (228m)
                  </button>
                  <button
                    onClick={() => {
                      setZone('hellberge');
                      rebuildGrid();
                    }}
                    className={`py-1.5 px-2 text-[11px] font-mono rounded-lg transition-all border ${
                      zone === 'hellberge'
                        ? 'bg-[#1a2540] text-[#f0c040] border-[#f0c040]/40'
                        : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                    }`}
                  >
                    Hellberge Nord
                  </button>
                </div>
              )}
            </div>

            {/* Sliders & Parameters */}
            <div className="space-y-4 border-t border-[#1a2540] pt-4 font-mono text-xs">
              <label className="text-xs font-mono font-bold text-[#f0c040] uppercase tracking-wider block">
                2. {lang === 'de' ? "Kontinuums-Parameter" : "2. Continuum Parameters"}
              </label>

              {/* Bulk Druck Slider */}
              <div>
                <div className="flex justify-between text-[#5a6a8a] mb-1">
                  <span>Bulk-Druck (T_Bulk):</span>
                  <span className="text-[#f0c040] font-bold">{tBulk.toFixed(4)}</span>
                </div>
                <input
                  type="range"
                  min="0.9"
                  max="1.3"
                  step="0.0001"
                  value={tBulk}
                  onChange={(e) => setTBulk(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#050810] rounded-lg appearance-none accent-[#f0c040]"
                />
              </div>

              {/* Grid Resolution Slider */}
              <div>
                <div className="flex justify-between text-[#5a6a8a] mb-1">
                  <span>{lang === 'de' ? "Gitterauflösung (K-FEM):" : "Grid Resolution (K-FEM):"}</span>
                  <span className="text-[#00d4ff] font-bold">{gridResolution}x{gridResolution}</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="64"
                  step="4"
                  value={gridResolution}
                  onChange={(e) => setGridResolution(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-[#050810] rounded-lg appearance-none accent-[#00d4ff]"
                />
              </div>

              {/* Puffer Layer Toggle */}
              {mode === 'lohberg' && (
                <div className="flex items-center justify-between bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                  <div>
                    <span className="text-white block font-bold text-xs">{lang === 'de' ? "Dielektrischer Puffer" : "Dielectric Buffer"}</span>
                    <span className="text-[10px] text-[#5a6a8a]">0-10m Quartäre Kiese (Bohrung G3)</span>
                  </div>
                  <button
                    onClick={() => setPufferActive(!pufferActive)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      pufferActive
                        ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40'
                        : 'bg-[#ff6b35]/20 text-[#ff6b35] border border-[#ff6b35]/40'
                    }`}
                  >
                    {pufferActive ? (lang === 'de' ? "Aktiv (10m)" : "Active (10m)") : (lang === 'de' ? "Inaktiv" : "Inactive")}
                  </button>
                </div>
              )}

              {/* Isentropic Damping Toggle */}
              <div className="flex items-center justify-between bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <div>
                  <span className="text-white block font-bold text-xs">{lang === 'de' ? "Isentropischer Ausgleich" : "Isentropic Balance"}</span>
                  <span className="text-[10px] text-[#5a6a8a]">Phase-Locking (ΔS ≡ 0)</span>
                </div>
                <button
                  onClick={() => setIsentropicLocked(!isentropicLocked)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    isentropicLocked
                      ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40'
                      : 'bg-[#ff6b35]/20 text-[#ff6b35] border border-[#ff6b35]/40'
                  }`}
                >
                  {isentropicLocked ? (lang === 'de' ? "Gesperrt" : "Locked") : (lang === 'de' ? "Inaktiv" : "Inactive")}
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 border-t border-[#1a2540] pt-4">
              <button
                onClick={triggerAmtScan}
                className="w-full py-2.5 bg-[#f0c040] hover:bg-[#e0b030] text-[#050810] font-mono text-xs font-bold rounded-xl transition-all shadow-md shadow-[#f0c040]/20 flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>{lang === 'de' ? "AMT-Magnetotellurik Scan Ausführen" : "Execute AMT Magnetotelluric Scan"}</span>
              </button>

              <button
                onClick={applyShearPulse}
                className="w-full py-2.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#00d4ff] font-mono text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4" />
                <span>{lang === 'de' ? "Scherwellen-Impuls Einleiten" : "Trigger Shear Wave Shock"}</span>
              </button>

              <button
                onClick={resetGrid}
                className="w-full py-2 bg-[#050810] hover:bg-[#101525] text-[#5a6a8a] hover:text-white font-mono text-xs rounded-xl transition-all border border-[#1a2540] flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? "Gitter-Metrik Zurücksetzen" : "Reset Lattice Geometry"}</span>
              </button>
            </div>
          </div>

          {/* Telemetry Diagnostics Box */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-white border-b border-[#1a2540] pb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#00ff9d]" />
              <span>{lang === 'de' ? "Kausale Telemetrie & Inferenz" : "Causal Diagnostics & Inference"}</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="bg-[#050810] p-2.5 rounded-lg border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "Lokalisiertes Gold:" : "Localized Gold:"}</span>
                <span className="text-[#f0c040] font-bold text-xs">~{localizedVolume} {lang === 'de' ? "Tonnen" : "Tons"}</span>
              </div>

              <div className="bg-[#050810] p-2.5 rounded-lg border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "Max. Scherspannung:" : "Max Shear Stress:"}</span>
                <span className="text-[#00d4ff] font-bold text-xs">{maxShearMPa} MPa</span>
              </div>

              <div className="bg-[#050810] p-2.5 rounded-lg border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "AMT ELF-Signal:" : "AMT ELF Signal:"}</span>
                <span className="text-[#00ff9d] font-bold text-xs">&lt; 1 Hz (7.50 Hz Sync)</span>
              </div>

              <div className="bg-[#050810] p-2.5 rounded-lg border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px]">Wigner-Negativität:</span>
                <span className="text-[#ff6b35] font-bold text-xs">{wignerVal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Canvas Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          {/* Top Bar for View Mode & Layer Controls */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs shadow-lg">
            {/* View Mode Toggle: Topo Map vs D3 Geodata vs Google Maps vs Mesh */}
            <div className="flex flex-wrap items-center gap-1.5 bg-[#050810] p-1 rounded-xl border border-[#1a2540]">
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'map'
                    ? 'bg-[#f0c040] text-[#050810] shadow-md shadow-[#f0c040]/20'
                    : 'text-[#5a6a8a] hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? "2D Topo-Karte" : "2D Topo Map"}</span>
              </button>

              <button
                onClick={() => setViewMode('d3')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'd3'
                    ? 'bg-[#00ff9d] text-[#050810] shadow-md shadow-[#00ff9d]/30'
                    : 'text-[#5a6a8a] hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#050810]" />
                <span>{lang === 'de' ? "D3.js Geodaten Topologie" : "D3.js Geodata Topology"}</span>
              </button>

              <button
                onClick={() => setViewMode('google')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'google'
                    ? 'bg-[#4285F4] text-white shadow-md shadow-[#4285F4]/30'
                    : 'text-[#5a6a8a] hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#f0c040]" />
                <span>{lang === 'de' ? "Google Maps Satellit" : "Google Maps Satellite"}</span>
              </button>

              <button
                onClick={() => setViewMode('mesh')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'mesh'
                    ? 'bg-[#00d4ff] text-[#050810] shadow-md shadow-[#00d4ff]/20'
                    : 'text-[#5a6a8a] hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? "2D K-FEM Mesh" : "2D K-FEM Mesh"}</span>
              </button>
            </div>

            {/* Direct Google Maps Share Link */}
            <a
              href="https://www.google.com/maps/place/Loh-Berg,+37434+Gieboldehausen/@51.600000,10.2333333,14z"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#4285F4]/20 hover:bg-[#4285F4]/40 text-[#4285F4] border border-[#4285F4]/50 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all"
              title="Direkten Pin auf Google Maps für Loh-Berg 37434 Gieboldehausen öffnen"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Google Maps Link (Loh-Berg, 37434)</span>
            </a>

            {/* Map Mode Layer Toggles */}
            {viewMode === 'map' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setShowTopography(!showTopography)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    showTopography
                      ? 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/40'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                  }`}
                >
                  ⛰️ Topo
                </button>
                <button
                  onClick={() => setShowGoldHeatmap(!showGoldHeatmap)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    showGoldHeatmap
                      ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]/40'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                  }`}
                >
                  🥇 Gold-Dichte
                </button>
                <button
                  onClick={() => setShowKFemOverlay(!showKFemOverlay)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    showKFemOverlay
                      ? 'bg-[#00ff9d]/20 text-[#00ff9d] border-[#00ff9d]/40'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                  }`}
                >
                  🕸️ K-FEM Gitter
                </button>
                <button
                  onClick={() => setShowWaypoints(!showWaypoints)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    showWaypoints
                      ? 'bg-[#a855f7]/20 text-[#a855f7] border-[#a855f7]/40'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                  }`}
                >
                  📍 Bohrung G3 & AMT
                </button>
                <button
                  onClick={() => setShowVectors(!showVectors)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    showVectors
                      ? 'bg-[#ff6b35]/20 text-[#ff6b35] border-[#ff6b35]/40'
                      : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
                  }`}
                >
                  ➡️ Scher-Vektoren
                </button>
              </div>
            )}

            {/* Google Maps Layer Type Sub-toggles */}
            {viewMode === 'google' && (
              <div className="flex items-center gap-1 bg-[#050810] p-1 rounded-xl border border-[#1a2540]">
                <button
                  onClick={() => setGoogleMapType('h')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    googleMapType === 'h' ? 'bg-[#4285F4] text-white' : 'text-[#5a6a8a] hover:text-white'
                  }`}
                >
                  Satellit + Namen
                </button>
                <button
                  onClick={() => setGoogleMapType('k')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    googleMapType === 'k' ? 'bg-[#4285F4] text-white' : 'text-[#5a6a8a] hover:text-white'
                  }`}
                >
                  Reiner Satellit
                </button>
                <button
                  onClick={() => setGoogleMapType('p')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    googleMapType === 'p' ? 'bg-[#4285F4] text-white' : 'text-[#5a6a8a] hover:text-white'
                  }`}
                >
                  Gelände / Topo
                </button>
              </div>
            )}

            {/* Map Zoom Controls */}
            {viewMode === 'map' && (
              <div className="flex items-center gap-1 bg-[#050810] p-1 rounded-xl border border-[#1a2540]">
                <button
                  onClick={() => setMapZoom(prev => Math.min(prev + 0.25, 2.5))}
                  className="px-2 py-0.5 text-xs text-white hover:bg-[#1a2540] rounded"
                  title="Zoom In"
                >
                  +
                </button>
                <span className="text-[10px] text-[#5a6a8a] px-1">{Math.round(mapZoom * 100)}%</span>
                <button
                  onClick={() => setMapZoom(prev => Math.max(prev - 0.25, 0.75))}
                  className="px-2 py-0.5 text-xs text-white hover:bg-[#1a2540] rounded"
                  title="Zoom Out"
                >
                  -
                </button>
                <button
                  onClick={() => { setMapZoom(1.0); setMapPan({ x: 0, y: 0 }); }}
                  className="px-1.5 py-0.5 text-[10px] text-[#00d4ff] hover:bg-[#1a2540] rounded"
                  title="Reset Zoom"
                >
                  100%
                </button>
              </div>
            )}
          </div>

          {/* Interactive Canvas / D3 Geodata / Embedded Google Maps Container */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl overflow-hidden shadow-2xl relative flex-1 min-h-[480px]">
            {viewMode === 'd3' ? (
              <D3LohbergGeoVis lang={lang} onSelectPoi={(poi) => setSelectedPoi(poi)} />
            ) : viewMode === 'google' ? (
              <div className="w-full h-full min-h-[520px] relative flex flex-col bg-[#050810]">
                {/* Hotspot Pin Selector for Google Maps */}
                <div className="bg-[#0a0f1e] p-2.5 border-b border-[#1a2540] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-[#f0c040] font-bold">
                    <MapPin className="w-4 h-4 text-[#f0c040] animate-bounce" />
                    <span>{lang === 'de' ? "Geoinformations-Pin (Max-Gold Dichte):" : "Geo Pin (Max Gold Density):"}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      {
                        id: 'lohberg',
                        name: '🥇 Loh-Berg 37434 Gieboldehausen (Max Gold-Dichte 1.62)',
                        lat: '51.600000',
                        lng: '10.233333',
                        label: 'Loh-Berg+37434+Gieboldehausen+Gold-Hotspot+Max-Dichte'
                      },
                      {
                        id: 'g3',
                        name: '🔷 Bohrung G3 (1.45)',
                        lat: '51.598500',
                        lng: '10.231000',
                        label: 'Bohrung+G3+Gieboldehausen'
                      },
                      {
                        id: 'hellberge',
                        name: '🌋 Hellberge Störung (1.28)',
                        lat: '51.605000',
                        lng: '10.228000',
                        label: 'Hellberge+Nord+Fault'
                      }
                    ].map(target => (
                      <button
                        key={target.id}
                        onClick={() => {
                          setSelectedPoi({
                            id: target.id,
                            nameDe: target.name,
                            nameEn: target.name,
                            coords: `${target.lat}° N, ${target.lng}° E`,
                            elevation: target.id === 'lohberg' ? '228 m ü. NHN' : '174 m ü. NHN',
                            goldDensity: target.id === 'lohberg' ? '1.62 (Maximal)' : '1.45',
                            stressLimit: '1,1273 m S d R (Sättigung)',
                            layerInfoDe: 'Kern-Sektor 37434 Gieboldehausen (Loh-Berg). Buntsandstein-Vererzung mit Gold-Eigenmode.',
                            layerInfoEn: 'Core Sector 37434 Gieboldehausen (Loh-Berg). Buntsandstein mineralization.'
                          });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border ${
                          selectedPoi?.id === target.id
                            ? 'bg-[#f0c040] text-[#050810] border-[#f0c040] shadow-md shadow-[#f0c040]/20'
                            : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-white'
                        }`}
                      >
                        {target.name}
                      </button>
                    ))}
                  </div>
                </div>

                <iframe
                  title="Google Maps Lohberg Gieboldehausen Max Gold Density"
                  src={`https://maps.google.com/maps?q=${
                    selectedPoi?.id === 'lohberg' || !selectedPoi
                      ? '51.600000,10.233333+(Loh-Berg,+37434+Gieboldehausen+Gold-Hotspot+Max-Dichte)'
                      : selectedPoi.id === 'g3'
                      ? '51.598500,10.231000+(Bohrung+G3+Gieboldehausen)'
                      : '51.605000,10.228000+(Hellberge+Störungszone)'
                  }&hl=de&z=15&t=${googleMapType}&output=embed`}
                  className="w-full h-[480px] border-0"
                  allowFullScreen
                  loading="lazy"
                />

                <div className="bg-[#050810] border-t border-[#1a2540] p-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00ff9d] animate-ping" />
                    <span className="text-white font-bold">
                      📍 {selectedPoi?.coords || '51.600000° N, 10.233333° E'} — Loh-Berg Max-Gold Hotspot (37434 Gieboldehausen, 228m ü. NHN)
                    </span>
                  </div>
                  <a
                    href="https://www.google.com/maps/place/Loh-Berg,+37434+Gieboldehausen/@51.600000,10.2333333,14z"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#4285F4] hover:bg-[#3367D6] text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all shadow-md shadow-[#4285F4]/30"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>In Google Maps öffnen</span>
                  </a>
                </div>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                className="w-full h-full cursor-crosshair block"
              />
            )}

            {/* Top Right HUD Cursor Overlay */}
            {viewMode !== 'google' && (
              <div className="absolute top-4 right-4 bg-[#050810]/80 border border-[#1a2540] backdrop-blur-md px-3 py-1.5 rounded-lg text-[10px] font-mono text-[#00d4ff]">
                {viewMode === 'map' ? '2D Topo-Karte Sektor 37434' : `Pos: X=${Math.round(mousePos.x)}, Y=${Math.round(mousePos.y)}`}
              </div>
            )}

            {/* Bottom HUD Legend Overlay */}
            {viewMode !== 'google' && (
              <div className="absolute bottom-4 left-4 bg-[#050810]/90 border border-[#1a2540] backdrop-blur-md p-3 rounded-xl text-xs font-mono space-y-1.5 shadow-xl max-w-xs">
                <div className="text-white font-bold text-[11px] mb-1">
                  {viewMode === 'map'
                    ? (lang === 'de' ? "2D Topografische Legende (Sektor 37434)" : "2D Topographic Legend (Sector 37434)")
                    : (lang === 'de' ? "Gitterpunkt-Informationsdichte" : "Lattice Density Legend")}
                </div>
                {viewMode === 'map' ? (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#f0c040] rounded-full shrink-0" />
                      <span className="text-[#c8d8f0] text-[10px]">
                        {lang === 'de' ? "Lohberg Hotspot (228m) & Gold-Knoten" : "Lohberg Hotspot (228m) & Gold Node"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#00d4ff] rounded-full shrink-0" />
                      <span className="text-[#c8d8f0] text-[10px]">
                        {lang === 'de' ? "Bohrung G3 (Quartär 0-10m Kies / Buntsandstein)" : "Drilling G3 (Quaternary 0-10m gravel / Buntsandstein)"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#ff6b35] rounded-full shrink-0" />
                      <span className="text-[#c8d8f0] text-[10px]">
                        {lang === 'de' ? "Hellberge Störungszone (Tektonik)" : "Hellberge Fault Zone (Tectonics)"}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#f0c040] rounded-sm shrink-0" />
                      <span className="text-[#c8d8f0] text-[11px]">
                        {mode === 'lohberg'
                          ? (lang === 'de' ? "Gold-Eigenmode (Buntsandstein-Kern > 1.1273)" : "Gold Eigenmode (Buntsandstein Core > 1.1273)")
                          : "Wigner Positive Density"}
                      </span>
                    </div>
                    {mode === 'lohberg' && pufferActive && (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-[#3b82f6] rounded-sm shrink-0" />
                        <span className="text-[#c8d8f0] text-[11px]">
                          {lang === 'de' ? "Dielektrischer Puffer (Quartäre Kiese 0-10m)" : "Dielectric Buffer (Quaternary Gravel 0-10m)"}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#1a2540] rounded-sm shrink-0" />
                      <span className="text-[#c8d8f0] text-[11px]">
                        {lang === 'de' ? "Bulk-Plenum Substrat (3D-Membran)" : "Bulk Plenum Substrate (3D Membrane)"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Selected POI Inspector Card in Map Mode */}
          {viewMode === 'map' && selectedPoi && (
            <div className="bg-[#0a0f1e] border border-[#f0c040]/30 rounded-xl p-4 font-mono text-xs space-y-2 shadow-xl animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#1a2540] pb-2 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-[#f0c040]" />
                  <span className="font-bold text-white text-sm">
                    {lang === 'de' ? selectedPoi.nameDe : selectedPoi.nameEn}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#00d4ff] bg-[#00d4ff]/10 border border-[#00d4ff]/30 px-2 py-0.5 rounded">
                    {selectedPoi.coords}
                  </span>
                  <a
                    href="https://maps.app.goo.gl/fiwpt5eD5FkyKrnS7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#4285F4] hover:bg-[#3367D6] text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Maps Pin</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-1 text-[11px]">
                <div className="bg-[#050810] p-2 rounded-lg border border-[#1a2540]">
                  <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "Höhenlage:" : "Elevation:"}</span>
                  <span className="text-white font-bold">{selectedPoi.elevation}</span>
                </div>
                <div className="bg-[#050810] p-2 rounded-lg border border-[#1a2540]">
                  <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "Gold-Informationsdichte:" : "Gold Information Density:"}</span>
                  <span className="text-[#f0c040] font-bold">{selectedPoi.goldDensity}</span>
                </div>
                <div className="bg-[#050810] p-2 rounded-lg border border-[#1a2540]">
                  <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "Stress-Sättigung (m S d R):" : "Stress Saturation (m S d R):"}</span>
                  <span className="text-[#00ff9d] font-bold">{selectedPoi.stressLimit}</span>
                </div>
              </div>

              <p className="text-[#c8d8f0] text-[11px] bg-[#050810] p-2.5 rounded-lg border border-[#1a2540]">
                {lang === 'de' ? selectedPoi.layerInfoDe : selectedPoi.layerInfoEn}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Audit Documentation Section based on recent OCR PDF findings */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-2xl space-y-5 font-mono text-xs">
        {/* Tab Headers for Audit Topics */}
        <div className="flex items-center justify-between border-b border-[#1a2540] pb-3 overflow-x-auto">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#f0c040]" />
            <span className="font-bold text-white text-sm">
              {lang === 'de' ? "FKG V19 / V18 Master-Audit-Bericht Protokolle" : "FKG V19 / V18 Master Audit Report Protocols"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setAuditTab('kfem')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                auditTab === 'kfem' ? 'bg-[#f0c040] text-[#050810] font-bold' : 'text-[#5a6a8a] hover:text-white'
              }`}
            >
              Lohberg & Sektor 37434
            </button>
            <button
              onClick={() => setAuditTab('axioms')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                auditTab === 'axioms' ? 'bg-[#f0c040] text-[#050810] font-bold' : 'text-[#5a6a8a] hover:text-white'
              }`}
            >
              ERYQ Feldgleichung
            </button>
            <button
              onClick={() => setAuditTab('planet')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                auditTab === 'planet' ? 'bg-[#f0c040] text-[#050810] font-bold' : 'text-[#5a6a8a] hover:text-white'
              }`}
            >
              Planet 9 / 10 Arretierung
            </button>
            <button
              onClick={() => setAuditTab('subatomic')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                auditTab === 'subatomic' ? 'bg-[#f0c040] text-[#050810] font-bold' : 'text-[#5a6a8a] hover:text-white'
              }`}
            >
              ²⁹⁸Fl-Anker (3,773 MeV)
            </button>
            <button
              onClick={() => setAuditTab('geodynamo')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                auditTab === 'geodynamo' ? 'bg-[#f0c040] text-[#050810] font-bold' : 'text-[#5a6a8a] hover:text-white'
              }`}
            >
              Geodynamische Kaskaden
            </button>
          </div>
        </div>

        {/* Audit Tab Content */}
        {auditTab === 'kfem' && (
          <div className="space-y-4 text-[#c8d8f0] leading-relaxed">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de' ? "Geologische Auditierung: Lohberg & Bohrung Gieboldehausen 3" : "Geological Audit: Lohberg & Drilling Gieboldehausen 3"}
            </h4>
            <p className="text-xs">
              {lang === 'de'
                ? "Das geologische Audit verifiziert, dass klassische stochastische Detektionsmethoden am Lohberg versagen. Die obersten 10 Meter bestehen aus quartären Niederterrassenkiesen, welche als dielektrischer Puffer fungieren. Erst unterhalb dieser Schicht, im Buntsandstein-Körper, manifestiert sich die Gold-Informationsdichte als spezifische Eigenmode der raumzeitlichen Schwingung an Sektoren maximaler geometrischer Starrheit (Lohberg 228m und Hellberge)."
                : "The geological audit verifies that classical stochastic detection methods fail at Lohberg. The upper 10 meters consist of Quaternary terrace gravels acting as a dielectric buffer. Only beneath this layer, in the Buntsandstein formation, does the gold information density manifest as a specific eigenmode of spacetime vibration."}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#f0c040] font-bold block mb-1">0 - 10m (Puffer)</span>
                <span className="text-[11px] text-[#5a6a8a]">
                  Quartäre Deckschicht. Dielektrischer Puffer & Kalibrierungslinse für Audiofrequenz-Magnetotellurik (AMT).
                </span>
              </div>
              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#00ff9d] font-bold block mb-1">Ab 10m (Goldzone)</span>
                <span className="text-[11px] text-[#5a6a8a]">
                  Buntsandstein-Körper. Eintritt in Sektoren maximaler geometrischer Starrheit mit lokalisierter Gold-Eigenmode.
                </span>
              </div>
              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#00d4ff] font-bold block mb-1">Tiefe Schichten</span>
                <span className="text-[11px] text-[#5a6a8a]">
                  Hochkonzentrations-Zone. Verankerungskeile gegen den Kompressionsdruck des viskosen Bulk-Plenums.
                </span>
              </div>
            </div>
          </div>
        )}

        {auditTab === 'axioms' && (
          <div className="space-y-4 text-[#c8d8f0] leading-relaxed">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "Erweiterte Einstein-Kurzer Feldgleichung (E R Y Q)" : "Extended Einstein-Kurzer Field Equation (E R Y Q)"}
            </h4>
            <div className="bg-[#050810] p-4 rounded-xl border border-[#00d4ff]/30 text-center font-bold text-[#00d4ff] text-sm">
              G_μν + Λ g_μν = 8π K T_μν + 8 + KQY
            </div>
            <p className="text-xs">
              {lang === 'de'
                ? "Der dimensionslose Term (+8 + KQY) repräsentiert die kausale Last und projiziert die informationelle Tiefe des übergeordneten Bulk-Raums unmittelbar in die vierdimensionale Krümmungsgeometrie. Alternativ wird dies über den Fütterer-Kosmologie-Tensor (F_μν) formuliert."
                : "The dimensionless term (+8 + KQY) represents the causal load and projects the informational depth of the higher-dimensional Bulk plenum into 4D curvature geometry."}
            </p>
          </div>
        )}

        {auditTab === 'planet' && (
          <div className="space-y-4 text-[#c8d8f0] leading-relaxed">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#f0c040]" />
              {lang === 'de' ? "Transneptunische Arretierungsknoten (Planet 9 & Planet 10)" : "Trans-Neptunian Anchoring Nodes (Planet 9 & Planet 10)"}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#050810] p-4 rounded-xl border border-[#1a2540]">
                <h5 className="font-bold text-[#f0c040] mb-2">Planet 9 („The Anchor“)</h5>
                <ul className="text-xs space-y-1 text-[#5a6a8a]">
                  <li>• Masse: 4,41 ± 0,2 M_Erde</li>
                  <li>• Inklination: 16,2° | Exzentrizität: 0,29</li>
                  <li>• Große Halbachse: 290 ± 5,0 AE</li>
                  <li>• Dragonfly Intersection: R.A. 03h 10m 14s, Dec +03° 30' 45"</li>
                </ul>
              </div>

              <div className="bg-[#050810] p-4 rounded-xl border border-[#1a2540]">
                <h5 className="font-bold text-[#00d4ff] mb-2">Planet 10 („Sentinel“)</h5>
                <ul className="text-xs space-y-1 text-[#5a6a8a]">
                  <li>• Gesättigtes Raumzeit-Ventil am Schwarzschild-Radius (15,2 - 53,0 cm)</li>
                  <li>• Optisch absolut unsichtbar, starrer Verankerungskeil im Bulk</li>
                  <li>• Bietet maximalen mechanischen Widerstand gegen die Heliopause</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {auditTab === 'subatomic' && (
          <div className="space-y-4 text-[#c8d8f0] leading-relaxed">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de' ? "Subatomare Fixierung: Flerovium-298 Anker (3,773 MeV)" : "Subatomic Fixation: Flerovium-298 Anchor (3.773 MeV)"}
            </h4>
            <p className="text-xs">
              {lang === 'de'
                ? "Der fundamentale Taktgeber ist die ontologische Fixierung des Flerovium-298-Kerns (²⁹⁸Fl, Z=114, N=184) am Peak der Insel der Stabilität. Relativistische Dirac-Fock-Berechnungen ergeben eine Differenz der Eigenwerte von exakt ΔE = 3,773 MeV, was den subatomaren metrischen Ankerpunkt definiert."
                : "The fundamental clock is the ontological fixation of the Flerovium-298 nucleus (²⁹⁸Fl, Z=114, N=184) at the peak of the island of stability with exact ΔE = 3.773 MeV."}
            </p>
          </div>
        )}

        {auditTab === 'geodynamo' && (
          <div className="space-y-4 text-[#c8d8f0] leading-relaxed">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#ff6b35]" />
              {lang === 'de' ? "Geodynamische Kaskaden & Tellurisches Ventil" : "Geodynamic Cascades & Telluric Valve Principle"}
            </h4>
            <p className="text-xs">
              {lang === 'de'
                ? "Das 26-Sekunden-Signal im Golf von Guinea stellt eine Phasenverriegelung zwischen dem universellen Bulk-Herzschlag (7,50 Hz) und der afrikanischen Lithosphäre dar: (7,50 Hz × 26s = 195), was exakt dem temperaturunabhängigen Übergangspunkt der Thorium-Kernuhr bei 196 K entspricht."
                : "The 26-second signal in the Gulf of Guinea represents phase locking between the 7.50 Hz universal Bulk heartbeat and the African lithosphere: (7.50 Hz × 26s = 195)."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
