import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  Compass,
  Maximize2,
  RefreshCw,
  Layers,
  MapPin,
  Sparkles,
  Zap,
  Info,
  Sliders,
  ExternalLink,
  Activity,
  Crosshair,
  Share2
} from 'lucide-react';
import { Language } from '../types';

interface D3LohbergGeoVisProps {
  lang: Language;
  onSelectPoi?: (poi: any) => void;
}

export interface GeoPointNode extends d3.SimulationNodeDatum {
  id: string;
  nameDe: string;
  nameEn: string;
  lat: number;
  lng: number;
  elevation: number; // in meters ü. NHN
  goldDensity: number; // 0.0 to 2.0
  stressLimit: number; // in m S d R
  geologyDe: string;
  geologyEn: string;
  type: 'peak' | 'drilling' | 'fault' | 'sensor' | 'basin';
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GeoLinkDatum extends d3.SimulationLinkDatum<GeoPointNode> {
  source: GeoPointNode | string;
  target: GeoPointNode | string;
  distanceKm: number;
  causalCoupling: number; // 0.0 to 1.0
}

export const D3LohbergGeoVis: React.FC<D3LohbergGeoVisProps> = ({ lang, onSelectPoi }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Geo Dataset for 37434 Gieboldehausen Loh-Berg Sector
  const initialNodes: GeoPointNode[] = [
    {
      id: 'lohberg-peak',
      nameDe: 'Loh-Berg Peak (Gieboldehausen 37434)',
      nameEn: 'Loh-Berg Peak (Gieboldehausen 37434)',
      lat: 51.600000,
      lng: 10.233333,
      elevation: 228,
      goldDensity: 1.62,
      stressLimit: 1.1273,
      geologyDe: '0-10m: Quartäre Kiese (Dielektr. Puffer) | >10m: Mittlerer Buntsandstein mit Gold-Eigenmode',
      geologyEn: '0-10m: Quaternary Gravel (Buffer) | >10m: Middle Buntsandstein with Gold Eigenmode',
      type: 'peak'
    },
    {
      id: 'bohrung-g3',
      nameDe: 'Bohrung Gieboldehausen 3 (G3)',
      nameEn: 'Drilling Gieboldehausen 3 (G3)',
      lat: 51.598500,
      lng: 10.231000,
      elevation: 174,
      goldDensity: 1.45,
      stressLimit: 1.1273,
      geologyDe: 'Quartäre Überdeckung (8.2m), Flussschotter der Rhume, direkte Buntsandstein-Diskordanz',
      geologyEn: 'Quaternary cover (8.2m), Rhume river gravels, direct Buntsandstein unconformity',
      type: 'drilling'
    },
    {
      id: 'hellberge-fault',
      nameDe: 'Hellberge Nord Störungszone',
      nameEn: 'Hellberge North Fault Zone',
      lat: 51.605000,
      lng: 10.228000,
      elevation: 210,
      goldDensity: 1.28,
      stressLimit: 1.1268,
      geologyDe: 'Tektonische Scherzone, Kluftsystem mit hydrodispersiven Klüften & Quarz-Fluorit-Adern',
      geologyEn: 'Tectonic shear zone, joint system with hydrodispersive fractures & quartz-fluorite veins',
      type: 'fault'
    },
    {
      id: 'amt-sensor-1',
      nameDe: 'AMT Messprofil Loh-Ost (Audio-MT)',
      nameEn: 'AMT Survey Profile Loh-East (Audio-MT)',
      lat: 51.596000,
      lng: 10.238000,
      elevation: 188,
      goldDensity: 1.18,
      stressLimit: 1.1255,
      geologyDe: 'Hochfrequente Magnetotellurik-Station. Anisotropie-Peak bei 14.2 kHz (Resonanz)',
      geologyEn: 'High-frequency magnetotelluric station. Anisotropy peak at 14.2 kHz (Resonance)',
      type: 'sensor'
    },
    {
      id: 'inkel-transducer',
      nameDe: 'Inkel Transduktor Array Süd',
      nameEn: 'Inkel Transducer Array South',
      lat: 51.594000,
      lng: 10.225000,
      elevation: 168,
      goldDensity: 1.34,
      stressLimit: 1.1270,
      geologyDe: 'Subsurface Seismisches Monitoring & Phasenkoppler im Rhume-Sedimentfeld',
      geologyEn: 'Subsurface Seismic Monitoring & Phase Coupler in Rhume sediment field',
      type: 'sensor'
    },
    {
      id: 'eichsfeld-basin',
      nameDe: 'Eichsfelder Becken-Schwelle',
      nameEn: 'Eichsfeld Basin Threshold',
      lat: 51.590000,
      lng: 10.240000,
      elevation: 195,
      goldDensity: 1.05,
      stressLimit: 1.1240,
      geologyDe: 'Zechstein-Salinar Untergrund, Halokinetische Randstörung mit isentropischem Druckgradienten',
      geologyEn: 'Zechstein evaporite basement, halokinetic boundary fault with isentropic pressure gradient',
      type: 'basin'
    }
  ];

  // Visual Controls
  const [selectedNode, setSelectedNode] = useState<GeoPointNode | null>(initialNodes[0]);
  const [showTriangulation, setShowTriangulation] = useState<boolean>(true);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [showForceGraph, setShowForceGraph] = useState<boolean>(true);
  const [fractalDimension, setFractalDimension] = useState<number>(2.718);
  const [densityThreshold, setDensityThreshold] = useState<number>(1.0);

  // Direct reference to d3 zoom transform
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Initialize and Render D3 Map Visualization
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 520;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clean slate

    // Base Group for Zoom/Pan
    const g = svg.append('g').attr('class', 'main-group');

    // Define GPS Projections (Geo Linear Mapping centered at Loh-Berg: 51.600000 N, 10.233333 E)
    const centerLat = 51.5975;
    const centerLng = 10.2320;

    const xScale = d3.scaleLinear()
      .domain([centerLng - 0.018, centerLng + 0.018])
      .range([60, width - 60]);

    const yScale = d3.scaleLinear()
      .domain([centerLat - 0.012, centerLat + 0.012])
      .range([height - 60, 60]); // Inverted for latitude

    // Map Nodes with X,Y screen coordinates
    const nodes: GeoPointNode[] = initialNodes
      .filter(n => n.goldDensity >= densityThreshold)
      .map(n => ({
        ...n,
        x: xScale(n.lng),
        y: yScale(n.lat)
      }));

    // Create Links based on spatial proximity
    const links: GeoLinkDatum[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = (nodes[i].lng - nodes[j].lng) * 111; // approx km
        const dy = (nodes[i].lat - nodes[j].lat) * 111;
        const distKm = Math.sqrt(dx * dx + dy * dy);

        if (distKm < 2.5) {
          const coupling = Math.max(0.2, 1 - distKm / 2.5) * Math.min(nodes[i].goldDensity, nodes[j].goldDensity);
          links.push({
            source: nodes[i].id,
            target: nodes[j].id,
            distanceKm: parseFloat(distKm.toFixed(3)),
            causalCoupling: parseFloat(coupling.toFixed(3))
          });
        }
      }
    }

    // 1. Draw Grid Lines (Latitude / Longitude)
    const gridGroup = g.append('g').attr('class', 'grid-group').style('opacity', 0.25);

    const lngTicks = [10.215, 10.220, 10.225, 10.230, 10.235, 10.240, 10.245];
    const latTicks = [51.586, 51.590, 51.594, 51.598, 51.602, 51.606, 51.610];

    lngTicks.forEach(lng => {
      const x = xScale(lng);
      gridGroup.append('line')
        .attr('x1', x).attr('y1', 0)
        .attr('x2', x).attr('y2', height)
        .attr('stroke', '#1a2540')
        .attr('stroke-dasharray', '3,3');

      gridGroup.append('text')
        .attr('x', x + 4).attr('y', height - 10)
        .attr('fill', '#5a6a8a')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .text(`${lng.toFixed(3)}°E`);
    });

    latTicks.forEach(lat => {
      const y = yScale(lat);
      gridGroup.append('line')
        .attr('x1', 0).attr('y1', y)
        .attr('x2', width).attr('y2', y)
        .attr('stroke', '#1a2540')
        .attr('stroke-dasharray', '3,3');

      gridGroup.append('text')
        .attr('x', 10).attr('y', y - 4)
        .attr('fill', '#5a6a8a')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .text(`${lat.toFixed(3)}°N`);
    });

    // 2. Heatmap Density Contours (D3 Density Contours)
    if (showContours) {
      const contourGroup = g.append('g').attr('class', 'contour-group');

      // Generate points for density calculation
      interface DensityPt { x: number; y: number; density: number }
      const contourPoints: DensityPt[] = [];
      nodes.forEach(n => {
        if (n.x && n.y) {
          const weight = Math.round(n.goldDensity * 12);
          for (let k = 0; k < weight; k++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * 35;
            contourPoints.push({
              x: n.x + Math.cos(angle) * r,
              y: n.y + Math.sin(angle) * r,
              density: n.goldDensity
            });
          }
        }
      });

      if (contourPoints.length > 0) {
        const contourGenerator = d3.contourDensity<DensityPt>()
          .x(d => d.x)
          .y(d => d.y)
          .size([width, height])
          .bandwidth(45)
          .thresholds(8);

        const contours = contourGenerator(contourPoints);

        const colorScale = d3.scaleSequential()
          .domain([0, d3.max(contours, c => c.value) || 0.05])
          .interpolator(d3.interpolateYlOrRd);

        contourGroup.selectAll('path')
          .data(contours)
          .enter()
          .append('path')
          .attr('d', d3.geoPath())
          .attr('fill', d => colorScale(d.value))
          .attr('fill-opacity', 0.18)
          .attr('stroke', d => colorScale(d.value))
          .attr('stroke-width', 0.8)
          .attr('stroke-opacity', 0.4);
      }
    }

    // 3. Delaunay Triangulation Mesh (D3 Delaunay)
    if (showTriangulation && nodes.length >= 3) {
      const triGroup = g.append('g').attr('class', 'triangulation-group');
      const points: [number, number][] = nodes.map(n => [n.x || 0, n.y || 0]);
      const delaunay = d3.Delaunay.from(points);
      const meshPath = delaunay.render();

      triGroup.append('path')
        .attr('d', meshPath)
        .attr('fill', 'none')
        .attr('stroke', '#00d4ff')
        .attr('stroke-opacity', 0.22)
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '4,4');
    }

    // 4. Force Vectors & Vector Fields
    if (showVectors) {
      const vectorGroup = g.append('g').attr('class', 'vector-group');
      nodes.forEach(n => {
        if (n.x && n.y) {
          const vecLen = n.goldDensity * 32;
          const angle = (n.stressLimit - 1.12) * 500; // Direction derived from stress tensor
          const vx = Math.cos(angle) * vecLen;
          const vy = Math.sin(angle) * vecLen;

          // Vector Line
          vectorGroup.append('line')
            .attr('x1', n.x)
            .attr('y1', n.y)
            .attr('x2', n.x + vx)
            .attr('y2', n.y + vy)
            .attr('stroke', '#f0c040')
            .attr('stroke-width', 1.5)
            .attr('stroke-opacity', 0.7);

          // Arrow Head
          vectorGroup.append('circle')
            .attr('cx', n.x + vx)
            .attr('cy', n.y + vy)
            .attr('r', 2.5)
            .attr('fill', '#f0c040');
        }
      });
    }

    // 5. Link Lines (Causal Connections)
    const linksGroup = g.append('g').attr('class', 'links-group');
    const linkElements = linksGroup.selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', d => (d.causalCoupling > 0.8 ? '#f0c040' : '#00d4ff'))
      .attr('stroke-opacity', d => d.causalCoupling * 0.7)
      .attr('stroke-width', d => Math.max(1, d.causalCoupling * 3.5))
      .attr('stroke-dasharray', d => (d.causalCoupling < 0.5 ? '3,3' : 'none'));

    // Link Labels (Distance & Coupling)
    const linkLabelsGroup = g.append('g').attr('class', 'link-labels-group');
    const linkText = linkLabelsGroup.selectAll('text')
      .data(links)
      .enter()
      .append('text')
      .attr('fill', '#c8d8f0')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('text-anchor', 'middle')
      .attr('opacity', 0.75)
      .text(d => `${d.distanceKm}km (${(d.causalCoupling * 100).toFixed(0)}%)`);

    // 6. Node Elements (Interactive POI Markers)
    const nodesGroup = g.append('g').attr('class', 'nodes-group');

    const nodeG = nodesGroup.selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
        if (onSelectPoi) {
          onSelectPoi({
            id: d.id,
            nameDe: d.nameDe,
            nameEn: d.nameEn,
            coords: `${d.lat.toFixed(6)}° N, ${d.lng.toFixed(6)}° E`,
            elevation: `${d.elevation} m ü. NHN`,
            goldDensity: `${d.goldDensity} (D3-Sektor)`,
            stressLimit: `${d.stressLimit} m S d R`,
            layerInfoDe: d.geologyDe,
            layerInfoEn: d.geologyEn
          });
        }
      });

    // Pulsing Outer Rings for Hotspots
    nodeG.append('circle')
      .attr('r', d => (d.type === 'peak' ? 22 : 16))
      .attr('fill', d => (d.type === 'peak' ? '#f0c040' : '#00d4ff'))
      .attr('fill-opacity', 0.15)
      .attr('stroke', d => (d.type === 'peak' ? '#f0c040' : '#00d4ff'))
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2,2');

    // Inner Core Circles
    nodeG.append('circle')
      .attr('r', d => (d.type === 'peak' ? 9 : 6))
      .attr('fill', d => {
        if (d.type === 'peak') return '#f0c040';
        if (d.type === 'drilling') return '#00d4ff';
        if (d.type === 'fault') return '#ff6b35';
        return '#3b82f6';
      })
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5);

    // Node Labels
    nodeG.append('text')
      .attr('x', 14)
      .attr('y', 4)
      .attr('fill', '#ffffff')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'sans-serif')
      .text(d => (lang === 'de' ? d.nameDe : d.nameEn));

    nodeG.append('text')
      .attr('x', 14)
      .attr('y', 16)
      .attr('fill', '#f0c040')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .text(d => `Dichte: ${d.goldDensity} | ${d.elevation}m`);

    // 7. Force Simulation for Fluid Layout Adjustments (Optional physics bounce)
    if (showForceGraph) {
      const simulation = d3.forceSimulation<GeoPointNode>(nodes)
        .force('link', d3.forceLink<GeoPointNode, GeoLinkDatum>(links).id(d => d.id).distance(120))
        .force('charge', d3.forceManyBody().strength(-150))
        .force('collision', d3.forceCollide().radius(30));

      simulation.on('tick', () => {
        linkElements
          .attr('x1', d => (d.source as GeoPointNode).x || 0)
          .attr('y1', d => (d.source as GeoPointNode).y || 0)
          .attr('x2', d => (d.target as GeoPointNode).x || 0)
          .attr('y2', d => (d.target as GeoPointNode).y || 0);

        linkText
          .attr('x', d => (((d.source as GeoPointNode).x || 0) + ((d.target as GeoPointNode).x || 0)) / 2)
          .attr('y', d => (((d.source as GeoPointNode).y || 0) + ((d.target as GeoPointNode).y || 0)) / 2 - 4);

        nodeG.attr('transform', d => `translate(${d.x || 0}, ${d.y || 0})`);
      });

      // Stop simulation after 60 ticks for stability
      setTimeout(() => simulation.stop(), 2000);
    } else {
      nodeG.attr('transform', d => `translate(${d.x || 0}, ${d.y || 0})`);
      linkElements
        .attr('x1', d => {
          const s = nodes.find(n => n.id === d.source);
          return s ? s.x || 0 : 0;
        })
        .attr('y1', d => {
          const s = nodes.find(n => n.id === d.source);
          return s ? s.y || 0 : 0;
        })
        .attr('x2', d => {
          const t = nodes.find(n => n.id === d.target);
          return t ? t.x || 0 : 0;
        })
        .attr('y2', d => {
          const t = nodes.find(n => n.id === d.target);
          return t ? t.y || 0 : 0;
        });

      linkText
        .attr('x', d => {
          const s = nodes.find(n => n.id === d.source);
          const t = nodes.find(n => n.id === d.target);
          return s && t ? ((s.x || 0) + (t.x || 0)) / 2 : 0;
        })
        .attr('y', d => {
          const s = nodes.find(n => n.id === d.source);
          const t = nodes.find(n => n.id === d.target);
          return s && t ? ((s.y || 0) + (t.y || 0)) / 2 - 4 : 0;
        });
    }

    // 8. D3 Zoom & Pan Behavior
    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomRef.current = zoomBehavior;
    svg.call(zoomBehavior);

  }, [lang, showTriangulation, showContours, showVectors, showForceGraph, densityThreshold, fractalDimension]);

  // Reset Zoom Handler
  const handleResetZoom = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(750)
        .call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050810] rounded-xl overflow-hidden border border-[#1a2540]">
      {/* Top D3 Controls Bar */}
      <div className="bg-[#0a0f1e] p-3 border-b border-[#1a2540] flex flex-wrap items-center justify-between gap-3 font-mono text-xs shadow-md">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[#00d4ff] animate-pulse" />
          <span className="font-bold text-white">
            {lang === 'de' ? 'D3.js Interaktive Geodaten-Topologie (37434 Loh-Berg)' : 'D3.js Interactive Geodata Topology (37434 Loh-Berg)'}
          </span>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowContours(!showContours)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
              showContours
                ? 'bg-[#f0c040]/20 text-[#f0c040] border-[#f0c040]/50'
                : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>D3 Heatmap Iso-Linien</span>
          </button>

          <button
            onClick={() => setShowTriangulation(!showTriangulation)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
              showTriangulation
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/50'
                : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Delaunay Triangulation</span>
          </button>

          <button
            onClick={() => setShowVectors(!showVectors)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
              showVectors
                ? 'bg-[#ff6b35]/20 text-[#ff6b35] border-[#ff6b35]/50'
                : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Vektorfeld-Spannung</span>
          </button>

          <button
            onClick={() => setShowForceGraph(!showForceGraph)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
              showForceGraph
                ? 'bg-[#3b82f6]/20 text-[#3b82f6] border-[#3b82f6]/50'
                : 'bg-[#050810] text-[#5a6a8a] border-[#1a2540]'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>Kausale Dynamik</span>
          </button>

          <button
            onClick={handleResetZoom}
            className="p-1.5 bg-[#050810] hover:bg-[#1a2540] text-[#c8d8f0] border border-[#1a2540] rounded-lg transition-all"
            title="Kamera & Zoom zurücksetzen"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main D3 SVG Canvas Container */}
      <div ref={containerRef} className="relative flex-1 min-h-[480px] bg-[#050810]">
        <svg
          ref={svgRef}
          className="w-full h-full min-h-[480px] block cursor-grab active:cursor-grabbing"
        />

        {/* Top-Right Info Badge */}
        <div className="absolute top-4 right-4 bg-[#0a0f1e]/90 border border-[#1a2540] backdrop-blur-md p-3 rounded-xl font-mono text-xs shadow-xl space-y-1 text-right">
          <div className="text-[#00d4ff] font-bold text-[11px]">D3 Spatial Engine v7.9</div>
          <div className="text-white text-[10px]">Loh-Berg GPS: 51.600000° N, 10.233333° E</div>
          <div className="text-[#f0c040] text-[10px]">Höhe: 228m ü. NHN | Sektor 37434</div>
        </div>

        {/* Bottom Legend */}
        <div className="absolute bottom-4 left-4 bg-[#0a0f1e]/90 border border-[#1a2540] backdrop-blur-md p-3 rounded-xl font-mono text-xs space-y-1.5 shadow-xl">
          <div className="text-white font-bold text-[11px] mb-1">
            {lang === 'de' ? 'D3 Geodaten Topologie-Knoten' : 'D3 Geodata Topology Nodes'}
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#f0c040]" />
            <span className="text-[#c8d8f0]">Loh-Berg Peak (Max Gold-Dichte 1.62)</span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00d4ff]" />
            <span className="text-[#c8d8f0]">Bohrstelle G3 (Buntsandstein-Kontakt)</span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ff6b35]" />
            <span className="text-[#c8d8f0]">Hellberge Störungszone (Scherung)</span>
          </div>
        </div>
      </div>

      {/* Selected Node Detailed Inspector Footer */}
      {selectedNode && (
        <div className="bg-[#0a0f1e] p-3 border-t border-[#1a2540] font-mono text-xs space-y-1 animate-fade-in">
          <div className="flex items-center justify-between border-b border-[#1a2540] pb-1.5">
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-[#f0c040]" />
              <span className="font-bold text-white text-sm">
                {lang === 'de' ? selectedNode.nameDe : selectedNode.nameEn}
              </span>
            </div>
            <a
              href="https://www.google.com/maps/place/Loh-Berg,+37434+Gieboldehausen/@51.600000,10.2333333,14z"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#4285F4] hover:bg-[#3367D6] text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-all"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Maps Link</span>
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1 text-[11px]">
            <div>
              <span className="text-[#5a6a8a]">Koordinate: </span>
              <span className="text-[#00d4ff] font-bold">{selectedNode.lat.toFixed(6)}° N, {selectedNode.lng.toFixed(6)}° E</span>
            </div>
            <div>
              <span className="text-[#5a6a8a]">Höhe: </span>
              <span className="text-white">{selectedNode.elevation} m ü. NHN</span>
            </div>
            <div>
              <span className="text-[#5a6a8a]">Gold-Dichte: </span>
              <span className="text-[#f0c040] font-bold">{selectedNode.goldDensity}</span>
            </div>
            <div>
              <span className="text-[#5a6a8a]">Spannungsgrenze: </span>
              <span className="text-[#00ff9d]">{selectedNode.stressLimit} m S d R</span>
            </div>
          </div>

          <div className="text-[10px] text-[#c8d8f0] bg-[#050810] p-2 rounded-lg border border-[#1a2540] mt-1">
            <span className="text-[#5a6a8a] font-bold">Geologisches Profil: </span>
            {lang === 'de' ? selectedNode.geologyDe : selectedNode.geologyEn}
          </div>
        </div>
      )}
    </div>
  );
};
