import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Sparkles, ZoomIn, ZoomOut, RefreshCw, Layers, ShieldCheck, Info } from 'lucide-react';
import { Language } from '../types';

interface D3InsightGraphProps {
  lang: Language;
}

export interface InsightNode extends d3.SimulationNodeDatum {
  id: string;
  nameDe: string;
  nameEn: string;
  category: 'Kosmologie' | 'Kernphysik' | 'Geophysik' | 'Geologie' | 'Mathematik' | 'System' | 'Hardware';
  value: string;
  descriptionDe: string;
  descriptionEn: string;
  color: string;
}

export interface InsightLink extends d3.SimulationLinkDatum<InsightNode> {
  source: string | InsightNode;
  target: string | InsightNode;
  relationDe: string;
  relationEn: string;
  strength?: number;
}

const NODES: InsightNode[] = [
  {
    id: 'eryq',
    nameDe: 'ERYQ Feld-Gleichung',
    nameEn: 'ERYQ Field Equation',
    category: 'Kosmologie',
    value: 'G_μν + Λ g_μν + T_bulk · g_μν',
    descriptionDe: 'Erweitertes Einstein-Kurzer-Feld mit Bulk-Tensor T_bulk. Ersetzt Dunkle Materie durch geometrische Bulk-Krümmung.',
    descriptionEn: 'Expanded Einstein-Kurzer field with Bulk Tensor T_bulk. Replaces Dark Matter with geometric bulk curvature.',
    color: '#00d4ff'
  },
  {
    id: 'p9_anchor',
    nameDe: 'Planet 9 (The Anchor)',
    nameEn: 'Planet 9 (The Anchor)',
    category: 'Kosmologie',
    value: '4,41 M_⊕ • 410 AU Orbit',
    descriptionDe: 'Arretiert das innere Sonnensystem als physischer Schweremassen-Anker im transneptunischen Gürtel.',
    descriptionEn: 'Anchors the inner solar system as a physical gravitational mass anchor in the transneptunian belt.',
    color: '#00d4ff'
  },
  {
    id: 'p10_sentinel',
    nameDe: 'Planet 10 (Sentinel)',
    nameEn: 'Planet 10 (Sentinel)',
    category: 'Kosmologie',
    value: 'Gesättigtes Raumzeit-Ventil',
    descriptionDe: 'Agiert an der Heliopause als gesättigtes Druckventil gegen extradimensionale Bulk-Fluktuationen.',
    descriptionEn: 'Acts at the heliopause as a saturated pressure valve against extradimensional bulk fluctuations.',
    color: '#00d4ff'
  },
  {
    id: 'flerovium',
    nameDe: 'Flerovium-289 (3,773 MeV)',
    nameEn: 'Flerovium-289 (3.773 MeV)',
    category: 'Kernphysik',
    value: '2⁺ → 0⁺ Anregung',
    descriptionDe: 'Kopplungsstelle der 4D-Metrik an den 5D-Bulk; stabilisiert die Insel der Kernstabilität.',
    descriptionEn: 'Coupling point of the 4D metric to the 5D Bulk; stabilizes the island of nuclear stability.',
    color: '#ff6b35'
  },
  {
    id: 'thorium',
    nameDe: 'Thorium-229 Kernuhr',
    nameEn: 'Thorium-229 Nuclear Clock',
    category: 'Kernphysik',
    value: '8,3557 eV Optischer Isomer',
    descriptionDe: 'Ultrazise optische Nuklearuhr zur Taktung von Gravitations- und Bulk-Frequenzabweichungen.',
    descriptionEn: 'Ultra-precise optical nuclear clock for timing gravitational and bulk frequency drifts.',
    color: '#ff6b35'
  },
  {
    id: 'bulk_heartbeat',
    nameDe: '7,50 Hz Bulk-Herzschlag',
    nameEn: '7.50 Hz Bulk Heartbeat',
    category: 'Geophysik',
    value: '7,50 Hz Fundamentale Resonanz',
    descriptionDe: 'Universale Taktfrequenz der Raumzeit-Kontinuums. Versorgt planetare Transduktoren mit Eigenenergie.',
    descriptionEn: 'Universal fundamental frequency of the spacetime continuum. Powers planetary transducers.',
    color: '#00ff9d'
  },
  {
    id: 'schumann',
    nameDe: 'Schumann-Resonanz (7,83 Hz)',
    nameEn: 'Schumann Resonance (7.83 Hz)',
    category: 'Geophysik',
    value: '0,33 Hz Tellurischer Puffer',
    descriptionDe: 'Erdkrusten-Kopplung mit 0,33 Hz Pufferzone zum 7,50 Hz Bulk-Kontinuum.',
    descriptionEn: 'Earth crust coupling with 0.33 Hz buffer zone to the 7.50 Hz Bulk continuum.',
    color: '#00ff9d'
  },
  {
    id: 'gold_37434',
    nameDe: 'Gold-Anomalie (Sektor 37434)',
    nameEn: 'Gold Anomaly (Sector 37434)',
    category: 'Geologie',
    value: '1,1273 mSdR Piezo-SES',
    descriptionDe: 'Lithosphärische Vererzung an Quarzgang-Schnittstellen durch hochfrequente tellurische Transduktion.',
    descriptionEn: 'Lithospheric mineralization at quartz vein interfaces via high-frequency telluric transduction.',
    color: '#f0c040'
  },
  {
    id: 'gelman_rubin',
    nameDe: 'Gelman-Rubin MCMC',
    nameEn: 'Gelman-Rubin MCMC',
    category: 'Mathematik',
    value: 'R-hat = 0,0097 (7,8-Sigma)',
    descriptionDe: '1,135 Milliarden Stichproben belegen die absolute statistische Sättigung des FKT-Modells.',
    descriptionEn: '1.135 billion samples prove the absolute statistical saturation of the FKT model.',
    color: '#a855f7'
  },
  {
    id: 'causal_fidelity',
    nameDe: 'Causal Fidelity F_c',
    nameEn: 'Causal Fidelity F_c',
    category: 'System',
    value: '99,873% (0,00127 Entropie)',
    descriptionDe: 'Deterministische kausale Integrität arretiert die Zeitpfeil-Direktion ohne Paradoxa.',
    descriptionEn: 'Deterministic causal integrity locking the arrow of time direction without paradoxes.',
    color: '#ec4899'
  },
  {
    id: 'master_audit',
    nameDe: 'Master-Audit FKT V4.4.4 / Zenodo',
    nameEn: 'Master Audit FKT V4.4.4 / Zenodo',
    category: 'System',
    value: 'DOI: 10.5281/zenodo.22135920',
    descriptionDe: 'Totale mechanische Versiegelung der Kontinuum-Architektur und Master-Audit-Register (Kurzer, 2026).',
    descriptionEn: 'Total mechanical sealing of continuum architecture and Master Audit register (Kurzer, 2026).',
    color: '#ec4899'
  },
  {
    id: 'transductor',
    nameDe: 'Resonanz-Transduktor Specs',
    nameEn: 'Resonant Transductor Specs',
    category: 'Hardware',
    value: 'GMA η = 120, ΔT ≤ 10K',
    descriptionDe: 'Dezentrale Wandlereinheit zur verlustfreien Entnahme tellurischer Feldenergie.',
    descriptionEn: 'Decentralized transducer unit for lossless extraction of telluric field energy.',
    color: '#e11d48'
  },
  {
    id: 'ora_matrix',
    nameDe: 'ORA Nomenklatur-Filter',
    nameEn: 'ORA Nomenclature Filter',
    category: 'System',
    value: 'Physik-Ontologie Transformation',
    descriptionDe: 'Ummünzung verbotener IT-Metaphern in physikalisch präzise Kontinuums-Nomenklatur.',
    descriptionEn: 'Conversion of forbidden IT metaphors into physically precise continuum nomenclature.',
    color: '#ec4899'
  }
];

const LINKS: InsightLink[] = [
  { source: 'eryq', target: 'p9_anchor', relationDe: 'Geometrischer Bulk-Druck ersetzt DM-Halo', relationEn: 'Geometric Bulk pressure replaces DM halo' },
  { source: 'eryq', target: 'p10_sentinel', relationDe: 'Spacetime-Sättigung an der Heliopause', relationEn: 'Spacetime saturation at heliopause' },
  { source: 'p9_anchor', target: 'p10_sentinel', relationDe: 'Transneptunisches Resonanz-Kopplungspaar', relationEn: 'Transneptunian resonant coupling pair' },
  { source: 'eryq', target: 'bulk_heartbeat', relationDe: 'Metrische Eigenfrequenz des Bulk-Tensors', relationEn: 'Metric eigenfrequency of Bulk tensor' },
  { source: 'bulk_heartbeat', target: 'schumann', relationDe: '0,33 Hz Tellurischer Puffer-Abstand', relationEn: '0.33 Hz telluric buffer delta' },
  { source: 'schumann', target: 'gold_37434', relationDe: 'Piezo-seismische AMT-Einkopplung in Quarz', relationEn: 'Piezo-seismic AMT coupling into quartz' },
  { source: 'flerovium', target: 'thorium', relationDe: 'Subatomare Eichung der Raumzeit-Metrik', relationEn: 'Subatomic calibration of spacetime metric' },
  { source: 'flerovium', target: 'eryq', relationDe: '3,773 MeV Hardware-Anker im 5D-Bulk', relationEn: '3.773 MeV hardware anchor in 5D Bulk' },
  { source: 'gelman_rubin', target: 'causal_fidelity', relationDe: '7,8-Sigma Statistische Sättigung (R-hat < 0,01)', relationEn: '7.8-Sigma statistical saturation (R-hat < 0.01)' },
  { source: 'causal_fidelity', target: 'master_audit', relationDe: 'Kryptographische Zenodo-Versiegelung', relationEn: 'Cryptographic Zenodo sealing' },
  { source: 'master_audit', target: 'ora_matrix', relationDe: 'Ontologische Begriffs-Versiegelung', relationEn: 'Ontological terminology sealing' },
  { source: 'transductor', target: 'bulk_heartbeat', relationDe: 'Dezentrale Entnahme der 7,50 Hz Schwingung', relationEn: 'Decentralized extraction of 7.50 Hz oscillation' },
  { source: 'transductor', target: 'gold_37434', relationDe: 'Resonanzwandlung lokaler Magnetotellurik', relationEn: 'Resonant conversion of local magnetotellurics' }
];

export const D3InsightGraph: React.FC<D3InsightGraphProps> = ({ lang }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [selectedNode, setSelectedNode] = useState<InsightNode | null>(NODES[0]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [chargeStrength, setChargeStrength] = useState<number>(-220);
  const [linkDistance, setLinkDistance] = useState<number>(110);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = 520;

    // Filter nodes/links if category selected
    const filteredNodes: InsightNode[] = activeCategory === 'ALL'
      ? NODES.map(d => ({ ...d }))
      : NODES.filter(n => n.category === activeCategory).map(d => ({ ...d }));

    const nodeIds = new Set(filteredNodes.map(n => n.id));
    const filteredLinks: InsightLink[] = LINKS.filter(l => {
      const srcId = typeof l.source === 'object' ? l.source.id : l.source;
      const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
      return nodeIds.has(srcId) && nodeIds.has(tgtId);
    }).map(l => ({ ...l }));

    // Clear SVG
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', [0, 0, width, height]);

    // Zoom container
    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Force Simulation
    const simulation = d3.forceSimulation<InsightNode>(filteredNodes)
      .force('link', d3.forceLink<InsightNode, InsightLink>(filteredLinks)
        .id((d) => d.id)
        .distance(linkDistance))
      .force('charge', d3.forceManyBody().strength(chargeStrength))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(38));

    // Links
    const link = g.append('g')
      .attr('stroke', '#1a2540')
      .attr('stroke-opacity', 0.8)
      .selectAll('line')
      .data(filteredLinks)
      .join('line')
      .attr('stroke-width', 2)
      .attr('stroke', '#00d4ff')
      .attr('stroke-opacity', 0.35);

    // Links labels
    const linkText = g.append('g')
      .selectAll('text')
      .data(filteredLinks)
      .join('text')
      .text(d => lang === 'de' ? d.relationDe : d.relationEn)
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .attr('fill', '#5a6a8a')
      .attr('text-anchor', 'middle');

    // Nodes container
    const node = g.append('g')
      .selectAll<SVGGElement, InsightNode>('g')
      .data(filteredNodes)
      .join('g')
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        setSelectedNode(d);
      })
      .call(
        d3.drag<SVGGElement, InsightNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Glowing circles
    node.append('circle')
      .attr('r', 18)
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.2)
      .attr('stroke', d => d.color)
      .attr('stroke-width', 2)
      .attr('class', 'transition-all hover:r-22');

    // Center dot
    node.append('circle')
      .attr('r', 6)
      .attr('fill', d => d.color);

    // Node Name
    node.append('text')
      .text(d => lang === 'de' ? d.nameDe : d.nameEn)
      .attr('x', 0)
      .attr('y', 28)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff');

    // Node Category tag
    node.append('text')
      .text(d => d.value)
      .attr('x', 0)
      .attr('y', 39)
      .attr('text-anchor', 'middle')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .attr('fill', d => d.color);

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as InsightNode).x!)
        .attr('y1', d => (d.source as InsightNode).y!)
        .attr('x2', d => (d.target as InsightNode).x!)
        .attr('y2', d => (d.target as InsightNode).y!);

      linkText
        .attr('x', d => ((d.source as InsightNode).x! + (d.target as InsightNode).x!) / 2)
        .attr('y', d => ((d.source as InsightNode).y! + (d.target as InsightNode).y!) / 2 - 4);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [lang, activeCategory, chargeStrength, linkDistance]);

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0f1e] border border-[#1a2540] p-4 rounded-xl font-mono text-xs">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[#5a6a8a] mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#00d4ff]" /> {lang === 'de' ? "Kategorie:" : "Category:"}
          </span>
          {['ALL', 'Kosmologie', 'Kernphysik', 'Geophysik', 'Geologie', 'Mathematik', 'System', 'Hardware'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded text-[11px] transition-all ${
                activeCategory === cat
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                  : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Physics Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[#5a6a8a] text-[10px]">{lang === 'de' ? "Abstoßung:" : "Repulsion:"}</span>
            <input
              type="range"
              min="-400"
              max="-100"
              value={chargeStrength}
              onChange={(e) => setChargeStrength(Number(e.target.value))}
              className="w-20 accent-[#00d4ff]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#5a6a8a] text-[10px]">{lang === 'de' ? "Abstand:" : "Distance:"}</span>
            <input
              type="range"
              min="60"
              max="200"
              value={linkDistance}
              onChange={(e) => setLinkDistance(Number(e.target.value))}
              className="w-20 accent-[#00ff9d]"
            />
          </div>
        </div>
      </div>

      {/* Graph Area & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* D3 Canvas container */}
        <div ref={containerRef} className="lg:col-span-3 bg-[#050810] border border-[#1a2540] rounded-xl relative overflow-hidden h-[520px]">
          <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>

          {/* Overlay Helper */}
          <div className="absolute top-3 left-3 bg-[#0a0f1e]/80 backdrop-blur border border-[#1a2540] px-3 py-1.5 rounded-lg text-[10px] font-mono text-[#5a6a8a] flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-[#00d4ff]" />
            <span>{lang === 'de' ? "D3 Force Simulation • Ziehen zum Verschieben • Klicken zur Inspektion" : "D3 Force Simulation • Drag to move • Click to inspect"}</span>
          </div>
        </div>

        {/* Selected Node Details Card */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-[#00d4ff]" />
              <h4 className="font-bold text-white">
                {lang === 'de' ? "Knoten-Inspektor" : "Node Inspector"}
              </h4>
            </div>

            {selectedNode ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#050810] border border-[#1a2540] rounded-lg">
                  <span className="text-[10px] text-[#5a6a8a] block">{selectedNode.category}</span>
                  <span className="text-sm font-bold block" style={{ color: selectedNode.color }}>
                    {lang === 'de' ? selectedNode.nameDe : selectedNode.nameEn}
                  </span>
                  <span className="text-xs text-[#00ff9d] font-bold block mt-1">
                    {selectedNode.value}
                  </span>
                </div>

                <div>
                  <span className="text-[#5a6a8a] text-[10px] block mb-1">
                    {lang === 'de' ? "PHYSIKALISCHER BEZUG & AUDIT" : "PHYSICAL BEARING & AUDIT"}
                  </span>
                  <p className="text-xs text-[#c8d8f0]/90 leading-relaxed bg-[#050810] border border-[#1a2540] p-3 rounded-lg">
                    {lang === 'de' ? selectedNode.descriptionDe : selectedNode.descriptionEn}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#1a2540]">
                  <span className="text-[10px] text-[#5a6a8a] block mb-1">{lang === 'de' ? "VERBUNDENE METRIKEN" : "CONNECTED METRICS"}</span>
                  <div className="flex flex-wrap gap-1">
                    {LINKS.filter(l => {
                      const srcId = typeof l.source === 'object' ? l.source.id : l.source;
                      const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
                      return srcId === selectedNode.id || tgtId === selectedNode.id;
                    }).map((link, idx) => {
                      const otherId = (typeof link.source === 'object' ? link.source.id : link.source) === selectedNode.id
                        ? (typeof link.target === 'object' ? link.target.id : link.target)
                        : (typeof link.source === 'object' ? link.source.id : link.source);
                      const targetNode = NODES.find(n => n.id === otherId);
                      return (
                        <button
                          key={idx}
                          onClick={() => targetNode && setSelectedNode(targetNode)}
                          className="px-2 py-1 bg-[#050810] hover:bg-[#1a2540] border border-[#1a2540] text-[#00d4ff] text-[10px] rounded transition-all"
                        >
                          → {targetNode ? (lang === 'de' ? targetNode.nameDe : targetNode.nameEn) : otherId}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-[#5a6a8a] text-center py-8">
                {lang === 'de' ? "Klicken Sie auf einen Knoten im Graph" : "Click on a node in the graph"}
              </div>
            )}
          </div>

          <div className="p-3 bg-[#00ff9d]/10 border border-[#00ff9d]/30 rounded-lg text-[11px] text-[#00ff9d] font-semibold">
            {lang === 'de'
              ? "Causal Fidelity 99,873% • Alle Knoten spiegeln das Master-Audit V13 wider"
              : "Causal Fidelity 99.873% • All nodes mirror Master Audit V13"}
          </div>
        </div>
      </div>
    </div>
  );
};
