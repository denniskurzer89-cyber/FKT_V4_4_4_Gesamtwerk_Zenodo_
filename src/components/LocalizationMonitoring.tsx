import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  MapPin,
  Layers,
  Sparkles,
  ShieldCheck,
  Activity,
  Compass,
  RotateCcw,
  Play,
  Pause,
  Eye,
  Maximize2,
  Box,
  Radio,
  Zap,
  Info,
  CheckCircle2,
  Lock,
  Crosshair,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Language } from '../types';
import { useUniverseNennzeit } from './UniverseNennzeitClock';

interface LocalizationMonitoringProps {
  lang: Language;
}

export const LocalizationMonitoring: React.FC<LocalizationMonitoringProps> = ({ lang }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nenn = useUniverseNennzeit();

  
  // View mode: '3d' (Spatial 3D View) or 's2' (S2 Cross-Section 2D)
  const [viewMode, setViewMode] = useState<'3d' | 's2'>('3d');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [selectedHotspot, setSelectedHotspot] = useState<'all' | 'lohberg' | 'hellberge' | 'zentral'>('all');
  const [bifurcationLimit, setBifurcationLimit] = useState<number>(1.1273);
  const [fleroviumFreq, setFleroviumFreq] = useState<number>(3.773);
  const [showMeshWireframe, setShowMeshWireframe] = useState<boolean>(true);

  // References for Three.js objects across render loop
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const group3DRef = useRef<THREE.Group | null>(null);
  const groupS2Ref = useRef<THREE.Group | null>(null);
  const goldCenterRef = useRef<THREE.Mesh | null>(null);
  const satNodesRef = useRef<THREE.Mesh[]>([]);

  // Drag rotation state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x030712, 0.012);

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
    camera.position.set(0, 15, 38);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x00d4ff, 2.5, 120);
    pointLight.position.set(12, 25, 15);
    scene.add(pointLight);

    const goldLight = new THREE.PointLight(0xfacc15, 3.5, 60);
    goldLight.position.set(0, -3, 0);
    scene.add(goldLight);

    const redLight = new THREE.PointLight(0xff6b35, 1.5, 50);
    redLight.position.set(-15, 10, -10);
    scene.add(redLight);

    // -------------------------------------------------------------
    // CREATE 3D MODEL (GROUP 3D)
    // -------------------------------------------------------------
    const group3D = new THREE.Group();
    group3DRef.current = group3D;

    // Lithosphärischer Resonanz-Transduktor (Inkel Box)
    const boxGeo = new THREE.BoxGeometry(22, 11, 18);
    const boxMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const boxMesh = new THREE.Mesh(boxGeo, boxMat);
    group3D.add(boxMesh);

    // Buntsandstein & Quarzgang Matrix (Strata Cylinder)
    const strataGeo = new THREE.CylinderGeometry(12, 14.5, 8, 36);
    const strataMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85,
    });
    const strataMesh = new THREE.Mesh(strataGeo, strataMat);
    strataMesh.position.y = -2;
    group3D.add(strataMesh);

    // Central Gold Core (Gold-Informationsdichten at Bifurcation Limit 1.1273)
    const goldGeo = new THREE.SphereGeometry(1.6, 32, 32);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      roughness: 0.2,
      metalness: 0.9,
    });
    const goldCenter = new THREE.Mesh(goldGeo, goldMat);
    goldCenter.position.set(0, -2.5, 0);
    goldCenterRef.current = goldCenter;
    group3D.add(goldCenter);

    // Satellite Hotspots (Lohberg, Hellberge & Surrounding Nodes)
    const satNodes: THREE.Mesh[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.85, 24, 24);
    const hotspotColors = [0xfacc15, 0x00d4ff, 0xfacc15, 0x00ff9d, 0xfacc15, 0xff6b35];

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const radius = 7.5;
      const mat = new THREE.MeshStandardMaterial({
        color: hotspotColors[i],
        emissive: hotspotColors[i] === 0xfacc15 ? 0x854d0e : 0x0369a1,
        roughness: 0.3,
        metalness: 0.8,
      });
      const node = new THREE.Mesh(nodeGeo, mat);
      node.position.set(
        Math.cos(angle) * radius,
        -2 + Math.sin(i * 1.5) * 2,
        Math.sin(angle) * (radius * 0.7)
      );
      satNodes.push(node);
      group3D.add(node);
    }
    satNodesRef.current = satNodes;

    // Connecting Energy Beams between Center and Satellite Nodes
    const lineMat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.5,
      gapSize: 0.3,
      transparent: true,
      opacity: 0.6,
    });

    satNodes.forEach((node) => {
      const points = [goldCenter.position.clone(), node.position.clone()];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeo, lineMat);
      line.computeLineDistances();
      group3D.add(line);
    });

    // mSdR Field Grid Rings
    const ringGeo = new THREE.RingGeometry(15.5, 15.8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -6;
    group3D.add(ringMesh);

    // Second outer ring
    const ringGeo2 = new THREE.RingGeometry(18.5, 18.7, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x00ff9d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });
    const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2);
    ringMesh2.rotation.x = Math.PI / 2;
    ringMesh2.position.y = -6;
    group3D.add(ringMesh2);

    scene.add(group3D);

    // -------------------------------------------------------------
    // CREATE S2 CROSS-SECTION MODEL (GROUP S2)
    // -------------------------------------------------------------
    const groupS2 = new THREE.Group();
    groupS2Ref.current = groupS2;

    // 2D Plane Grid
    const planeGeo = new THREE.PlaneGeometry(30, 30, 24, 24);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const planeMesh = new THREE.Mesh(planeGeo, planeMat);
    planeMesh.rotation.x = -Math.PI / 2;
    groupS2.add(planeMesh);

    // Central S2 Arretierungsknoten Gieboldehausen (Sektor 37434)
    const coreGeo = new THREE.CircleGeometry(2.2, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.rotation.x = -Math.PI / 2;
    coreMesh.position.y = 0.15;
    groupS2.add(coreMesh);

    // Radial S2 Vector Lines
    const vectorLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const points = [
        new THREE.Vector3(0, 0.2, 0),
        new THREE.Vector3(Math.cos(angle) * 13.5, 0.2, Math.sin(angle) * 13.5),
      ];
      const vecGeo = new THREE.BufferGeometry().setFromPoints(points);
      const vecLine = new THREE.Line(vecGeo, vectorLineMat);
      groupS2.add(vecLine);
    }

    // Concentric S2 Sector Rings
    [4, 8, 12].forEach((radius, idx) => {
      const rGeo = new THREE.RingGeometry(radius, radius + 0.15, 64);
      const rMat = new THREE.MeshBasicMaterial({
        color: idx === 1 ? 0xfacc15 : 0x00ff9d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = 0.2;
      groupS2.add(rMesh);
    });

    scene.add(groupS2);
    groupS2.visible = false;

    // -------------------------------------------------------------
    // MOUSE & TOUCH EVENT HANDLERS FOR ORBIT ROTATION & ZOOM
    // -------------------------------------------------------------
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;

      if (group3DRef.current && groupS2Ref.current) {
        if (viewMode === '3d') {
          group3DRef.current.rotation.y += deltaX * 0.007;
          group3DRef.current.rotation.x += deltaY * 0.007;
        } else {
          groupS2Ref.current.rotation.z += deltaX * 0.005;
        }
      }
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleWheel = (e: WheelEvent) => {
      if (!cameraRef.current) return;
      e.preventDefault();
      const zoomFactor = e.deltaY * 0.03;
      cameraRef.current.position.z = Math.max(15, Math.min(80, cameraRef.current.position.z + zoomFactor));
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('wheel', handleWheel, { passive: false });

    // -------------------------------------------------------------
    // ANIMATION LOOP
    // -------------------------------------------------------------
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();

      // Auto rotation when playing and not dragging
      if (isPlaying && !isDraggingRef.current) {
        if (group3DRef.current && viewMode === '3d') {
          group3DRef.current.rotation.y += 0.003;
        } else if (groupS2Ref.current && viewMode === 's2') {
          groupS2Ref.current.rotation.z += 0.0015;
        }
      }

      // Pulse central core
      if (goldCenterRef.current) {
        const pulse = 1 + Math.sin(elapsedTime * 4) * 0.08;
        goldCenterRef.current.scale.set(pulse, pulse, pulse);
      }

      // Float satellite nodes
      satNodesRef.current.forEach((node, i) => {
        node.position.y = -2 + Math.sin(elapsedTime * 2 + i) * 0.4;
      });

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // -------------------------------------------------------------
    // RESIZE HANDLER
    // -------------------------------------------------------------
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);

      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, [viewMode, isPlaying]);

  // Handle Mode Switch
  const toggleViewMode = (mode: '3d' | 's2') => {
    setViewMode(mode);
    if (group3DRef.current && groupS2Ref.current && cameraRef.current) {
      if (mode === '3d') {
        group3DRef.current.visible = true;
        groupS2Ref.current.visible = false;
        cameraRef.current.position.set(0, 15, 38);
        cameraRef.current.lookAt(0, 0, 0);
      } else {
        group3DRef.current.visible = false;
        groupS2Ref.current.visible = true;
        cameraRef.current.position.set(0, 32, 0.1);
        cameraRef.current.lookAt(0, 0, 0);
      }
    }
  };

  // Reset Camera View
  const resetCamera = () => {
    if (cameraRef.current && group3DRef.current && groupS2Ref.current) {
      group3DRef.current.rotation.set(0, 0, 0);
      groupS2Ref.current.rotation.set(0, 0, 0);
      if (viewMode === '3d') {
        cameraRef.current.position.set(0, 15, 38);
      } else {
        cameraRef.current.position.set(0, 32, 0.1);
      }
      cameraRef.current.lookAt(0, 0, 0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-lg shadow-black/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crosshair className="w-5 h-5 text-[#00d4ff] animate-pulse" />
            <h2 className="text-xl font-mono font-bold text-white">
              {lang === 'de'
                ? "FKG V17: 3D-Kantenstruktur & S2-Durchsicht (Sektor 37434)"
                : "FKG V17: 3D Edge Structure & S2 Cross-Section (Sector 37434)"}
            </h2>
          </div>
          <p className="text-xs text-[#c8d8f0]/80 max-w-3xl">
            {lang === 'de'
              ? "Ontologisches Referenz-Archiv Gieboldehausen • mSdR-Bifurkationslimit: 1,1273 • Causal Fidelity: 99,873% • Transduktor-Arretierung Lohberg & Hellberge Hotspots."
              : "Ontological Reference Archive Gieboldehausen • mSdR Bifurcation Limit: 1.1273 • Causal Fidelity: 99.873% • Transducer Lock Lohberg & Hellberge Hotspots."}
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => toggleViewMode('3d')}
            className={`px-4 py-2 rounded-lg font-mono text-xs font-bold transition-all shadow-md flex items-center gap-2 border ${
              viewMode === '3d'
                ? 'bg-[#00d4ff] text-[#050810] border-[#00d4ff]'
                : 'bg-[#1a2540] text-[#c8d8f0] border-[#1a2540] hover:bg-[#2a3a5a]'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>{lang === 'de' ? "3D-Spatial Ansicht" : "3D Spatial View"}</span>
          </button>

          <button
            onClick={() => toggleViewMode('s2')}
            className={`px-4 py-2 rounded-lg font-mono text-xs font-bold transition-all shadow-md flex items-center gap-2 border ${
              viewMode === 's2'
                ? 'bg-[#00d4ff] text-[#050810] border-[#00d4ff]'
                : 'bg-[#1a2540] text-[#c8d8f0] border-[#1a2540] hover:bg-[#2a3a5a]'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>{lang === 'de' ? "S2-Durchsicht (2D)" : "S2 Cross-section (2D)"}</span>
          </button>
        </div>
      </div>

      {/* Main 3D/2D Canvas Viewport & HUD Overlay */}
      <div className="relative w-full h-[520px] bg-[#030712] border border-[#00d4ff]/30 rounded-xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing">
        <div ref={containerRef} className="w-full h-full block" />

        {/* Floating Telemetry HUD Overlay (Bottom Left) */}
        <div className="absolute bottom-5 left-5 bg-[#0f172a]/90 border border-[#38bdf8]/30 rounded-xl p-4 max-w-sm backdrop-blur-md shadow-2xl pointer-events-none space-y-2">
          <div className="flex items-center justify-between border-b border-[#1a2540] pb-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00d4ff] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#00d4ff]" />
              {lang === 'de' ? "Kontinuums-Telemetrie" : "Continuum Telemetry"}
            </h3>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 uppercase">
              SEALED
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[#c8d8f0] font-mono">
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Flerovium-Anker:" : "Flerovium Anchor:"}</span>
              <span className="text-[#00d4ff] font-bold">{fleroviumFreq.toFixed(3)} MeV</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Goldene Brücke (φ²):" : "Golden Bridge (φ²):"}</span>
              <span className="text-[#00d4ff] font-bold">2,618</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Tellurischer Puffer:" : "Telluric Buffer:"}</span>
              <span className="text-[#00d4ff] font-bold">0,33 Hz</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Bifurkationslimit:" : "Bifurcation Limit:"}</span>
              <span className="text-[#f0c040] font-bold">{bifurcationLimit.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Gelman-Rubin (R̂):" : "Gelman-Rubin (R̂):"}</span>
              <span className="text-[#00ff9d] font-bold">0,0097</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-[#1a2540]">
              <span className="text-[#5a6a8a]">T_Nenn (Deep Lock):</span>
              <span className="text-[#00ff9d] font-bold">{nenn.nennTimeString}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Voreilender Drift:" : "Leading Drift:"}</span>
              <span className="text-[#f0c040] font-bold">{nenn.driftFormatted}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-[#1a2540]">
              <span className="text-[#5a6a8a]">{lang === 'de' ? "Causal Fidelity:" : "Causal Fidelity:"}</span>
              <span className="text-[#00ff9d] font-bold">99,873%</span>
            </div>
          </div>
        </div>

        {/* Floating Controls Overlay (Top Right) */}
        <div className="absolute top-5 right-5 flex flex-col gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-all backdrop-blur-md border ${
              isPlaying
                ? 'bg-[#1a2540]/90 text-[#00d4ff] border-[#00d4ff]/40 hover:bg-[#2a3a5a]'
                : 'bg-[#00ff9d]/20 text-[#00ff9d] border-[#00ff9d]/40'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (lang === 'de' ? "Pause" : "Pause") : (lang === 'de' ? "Spin" : "Spin")}</span>
          </button>

          <button
            onClick={resetCamera}
            className="px-3 py-1.5 bg-[#0f172a]/90 hover:bg-[#1e293b] text-[#c8d8f0] border border-[#38bdf8]/30 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition-all"
            title={lang === 'de' ? "Kamera zurücksetzen" : "Reset Camera"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "Reset View" : "Reset View"}</span>
          </button>

          <a
            href="https://www.google.com/maps/place/Loh-Berg,+37434+Gieboldehausen/@51.600000,10.2333333,14z"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#4285F4] hover:bg-[#3367D6] text-white border border-[#4285F4]/50 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition-all shadow-md shadow-[#4285F4]/30"
            title="Loh-Berg, 37434 Gieboldehausen in Google Maps öffnen"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Google Maps (Loh-Berg, 37434)</span>
          </a>
        </div>

        {/* Navigation / Instruction Tooltip Overlay (Top Left) */}
        <div className="absolute top-5 left-5 bg-[#0f172a]/80 border border-[#38bdf8]/20 p-3 rounded-lg text-xs font-mono text-[#5a6a8a] backdrop-blur-md pointer-events-none space-y-1">
          <div className="text-[#00d4ff] font-bold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#f0c040]" />
            <span>GEIS-Audit Sektor 37434 (Gieboldehausen)</span>
          </div>
          <div>🖱️ Drag: Orbit / Rotation</div>
          <div>📜 Scroll: Zoom Skalierung</div>
        </div>

        {/* Current Hotspot Indicator (Bottom Right) */}
        <div className="absolute bottom-5 right-5 bg-[#0f172a]/90 border border-[#f0c040]/40 p-3 rounded-xl font-mono text-xs text-white backdrop-blur-md space-y-1 text-right">
          <span className="text-[10px] text-[#5a6a8a] block">{lang === 'de' ? "AKTIVER SEKTOR-HOTSPOT" : "ACTIVE SECTOR HOTSPOT"}</span>
          <span className="text-sm font-bold text-[#f0c040] block">
            {selectedHotspot === 'all' && (lang === 'de' ? "Lohberg & Hellberge Matrix" : "Lohberg & Hellberge Matrix")}
            {selectedHotspot === 'lohberg' && "Lohberg-Nordost (Au-197 High Grade)"}
            {selectedHotspot === 'hellberge' && "Hellberge-Südwest (Zechstein-Verwerfung)"}
            {selectedHotspot === 'zentral' && "Arretierungsknoten 37434"}
          </span>
          <span className="text-[10px] text-[#00ff9d] block">Bifurkationslimit: 1,1273</span>
        </div>
      </div>

      {/* Interactive Parameter Tuning & Hotspot Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Hotspot Selection Buttons */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3">
          <h4 className="font-mono text-xs font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#f0c040]" />
            {lang === 'de' ? "Lokalisierungs-Hotspots:" : "Localization Hotspots:"}
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSelectedHotspot('all')}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                selectedHotspot === 'all'
                  ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]'
                  : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-[#c8d8f0]'
              }`}
            >
              {lang === 'de' ? "Alle Hotspots" : "All Hotspots"}
            </button>

            <button
              onClick={() => setSelectedHotspot('lohberg')}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                selectedHotspot === 'lohberg'
                  ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]'
                  : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-[#c8d8f0]'
              }`}
            >
              Lohberg
            </button>

            <button
              onClick={() => setSelectedHotspot('hellberge')}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                selectedHotspot === 'hellberge'
                  ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]'
                  : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-[#c8d8f0]'
              }`}
            >
              Hellberge
            </button>

            <button
              onClick={() => setSelectedHotspot('zentral')}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                selectedHotspot === 'zentral'
                  ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]'
                  : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540] hover:text-[#c8d8f0]'
              }`}
            >
              Knoten 37434
            </button>
          </div>
        </div>

        {/* Bifurcation Limit Slider */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-white font-bold flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "mSdR-Bifurkationslimit:" : "mSdR Bifurcation Limit:"}
            </span>
            <span className="text-[#00d4ff] font-bold">{bifurcationLimit.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min="1.0000"
            max="1.5000"
            step="0.0001"
            value={bifurcationLimit}
            onChange={(e) => setBifurcationLimit(Number(e.target.value))}
            className="w-full accent-[#00d4ff] bg-[#1a2540]"
          />
          <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
            <span>1,0000 (Sub-crit)</span>
            <span className="text-[#00ff9d] font-bold">1,1273 (Sektor-Lock)</span>
            <span>1,5000 (Hyper-crit)</span>
          </div>
        </div>

        {/* Flerovium Anchor Slider */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-white font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de' ? "Flerovium-Anker (MeV):" : "Flerovium Anchor (MeV):"}
            </span>
            <span className="text-[#00ff9d] font-bold">{fleroviumFreq.toFixed(3)} MeV</span>
          </div>
          <input
            type="range"
            min="3.000"
            max="4.500"
            step="0.001"
            value={fleroviumFreq}
            onChange={(e) => setFleroviumFreq(Number(e.target.value))}
            className="w-full accent-[#00ff9d] bg-[#1a2540]"
          />
          <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
            <span>3.000 MeV</span>
            <span className="text-[#00ff9d] font-bold">3.773 MeV (Ideal)</span>
            <span>4.500 MeV</span>
          </div>
        </div>
      </div>

      {/* Footer Checksum & Verification Card */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] py-3 px-6 rounded-xl text-center text-xs font-mono text-[#5a6a8a] flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>
          {lang === 'de'
            ? "GEIS-Audit Zentrale Gieboldehausen • ERYQ-Feldgleichung aktiv"
            : "GEIS Audit Center Gieboldehausen • ERYQ Field Equation Active"}
        </span>
        <span className="text-[#00d4ff] font-bold">
          Prüfsumme: 6x4e51706f6c69-2d464b54-2d415544-2032383236-56342e342e34-52454c-3939383733
        </span>
      </div>
    </div>
  );
};
