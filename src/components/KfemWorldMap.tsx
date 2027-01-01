import React, { useMemo, useState } from 'react';
import { ORDER_633 } from '../core/order633';
import {
  ContinentalNodeResult,
  KfemFieldState,
  REFERENCE_SOURCE_NODE_ID,
} from '../core/seismicLive';
import { Language } from '../types';

interface KfemWorldMapProps {
  kfem: KfemFieldState;
  lang: Language;
}

const MAP_W = 860;
const MAP_H = 380;

function project(lat: number, lon: number): [number, number] {
  const x = ((lon + 180) / 360) * MAP_W;
  const y = ((90 - lat) / 180) * MAP_H;
  return [x, y];
}

// Simplified clean continental outlines (lon, lat) for scientific reference projection
const CONTINENT_POLYGONS: [number, number][][] = [
  // North America
  [
    [-168, 65], [-140, 70], [-95, 72], [-78, 62], [-55, 52], [-66, 44],
    [-75, 36], [-80, 26], [-82, 29], [-97, 26], [-96, 19], [-87, 21],
    [-83, 10], [-78, 8], [-86, 12], [-95, 16], [-105, 20], [-112, 29],
    [-117, 33], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-164, 55],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-20, 70], [-18, 81], [-55, 82], [-72, 76], [-56, 66],
  ],
  // South America
  [
    [-78, 9], [-70, 12], [-52, 5], [-35, -6], [-38, -14], [-41, -23],
    [-50, -29], [-55, -36], [-65, -42], [-68, -54], [-74, -52], [-72, -35],
    [-71, -18], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 48], [6, 53], [10, 58], [5, 61], [15, 68],
    [28, 70], [42, 67], [55, 68], [52, 50], [40, 44], [29, 41], [22, 37],
    [15, 38], [13, 45], [5, 43], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-10, 32], [10, 37], [25, 32], [33, 31], [42, 12], [51, 11],
    [41, -2], [40, -15], [33, -26], [28, -33], [18, -34], [14, -22], [12, -6],
    [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Asia
  [
    [29, 41], [42, 42], [52, 50], [55, 68], [80, 72], [115, 74], [145, 70],
    [172, 66], [160, 55], [142, 52], [135, 42], [126, 36], [120, 31], [115, 22],
    [108, 12], [102, 2], [97, 16], [88, 22], [77, 8], [72, 20], [60, 25],
    [48, 29], [36, 32], [34, 37],
  ],
  // Australia
  [
    [114, -22], [128, -14], [136, -12], [142, -11], [153, -26], [149, -37],
    [138, -35], [124, -34], [114, -34], [113, -26],
  ],
];

function strainColor(u: number): string {
  // Symmetric diverging scale around 0 rad; saturates color intensity beyond ±m_SdR (1.1273 rad)
  // while NEVER clamping the numeric value itself!
  const norm = Math.max(-1.2, Math.min(1.2, u)) / ORDER_633.M_SDR_RAD;
  const absN = Math.min(1, Math.abs(norm));
  if (Math.abs(u) < 0.0005) return 'rgba(100, 116, 139, 0.35)';
  if (u > 0) {
    // Positive: warm amber -> crimson beyond threshold
    const r = 245;
    const g = Math.round(192 - absN * 110);
    const b = Math.round(64 + (norm > 1 ? 30 : 0));
    const a = 0.25 + absN * 0.65;
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  }
  // Negative: steel sky -> deep cyan/blue
  const r = Math.round(56 - absN * 36);
  const g = Math.round(189 - absN * 40);
  const b = 248;
  const a = 0.25 + absN * 0.65;
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

/**
 * Generates polyline segments along a spherical great-circle path between two lat/lon points,
 * splitting cleanly at the ±180° antimeridian so arcs never draw horizontally across the map.
 */
function buildGreatCircleSegments(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  steps = 40
): string[] {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const p1 = [
    Math.cos(toRad(lat1)) * Math.cos(toRad(lon1)),
    Math.cos(toRad(lat1)) * Math.sin(toRad(lon1)),
    Math.sin(toRad(lat1)),
  ];
  const p2 = [
    Math.cos(toRad(lat2)) * Math.cos(toRad(lon2)),
    Math.cos(toRad(lat2)) * Math.sin(toRad(lon2)),
    Math.sin(toRad(lat2)),
  ];
  const dot = Math.max(-1, Math.min(1, p1[0] * p2[0] + p1[1] * p2[1] + p1[2] * p2[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-4) return [];

  const sinO = Math.sin(omega);
  const segments: string[] = [];
  let current: string[] = [];
  let prevLon: number | null = null;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = Math.sin((1 - t) * omega) / sinO;
    const b = Math.sin(t * omega) / sinO;
    const x = a * p1[0] + b * p2[0];
    const y = a * p1[1] + b * p2[1];
    const z = a * p1[2] + b * p2[2];
    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lon = toDeg(Math.atan2(y, x));
    const [sx, sy] = project(lat, lon);

    if (prevLon !== null && Math.abs(lon - prevLon) > 180) {
      if (current.length > 1) segments.push(current.join(' '));
      current = [`${sx.toFixed(1)},${sy.toFixed(1)}`];
    } else {
      current.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    prevLon = lon;
  }
  if (current.length > 1) segments.push(current.join(' '));
  return segments;
}

function fmtDe(val: number, decimals: number): string {
  return val.toFixed(decimals).replace('.', ',');
}

export const KfemWorldMap: React.FC<KfemWorldMapProps> = ({ kfem, lang }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    REFERENCE_SOURCE_NODE_ID
  );

  const refNode = useMemo(
    () => kfem.nodes.find((n) => n.id === REFERENCE_SOURCE_NODE_ID) ?? kfem.nodes[0],
    [kfem.nodes]
  );

  const selectedNode: ContinentalNodeResult | undefined = useMemo(
    () => kfem.nodes.find((n) => n.id === selectedNodeId) ?? kfem.nodes[0],
    [kfem.nodes, selectedNodeId]
  );

  const continentPaths = useMemo(
    () =>
      CONTINENT_POLYGONS.map((poly) =>
        poly.map(([lon, lat]) => {
          const [x, y] = project(lat, lon);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ')
      ),
    []
  );

  const arcSegments = useMemo(() => {
    if (!refNode) return [];
    return kfem.nodes
      .filter((n) => n.id !== refNode.id)
      .flatMap((n) =>
        buildGreatCircleSegments(refNode.lat, refNode.lon, n.lat, n.lon).map(
          (points, idx) => ({ key: `${n.id}-${idx}`, points })
        )
      );
  }, [kfem.nodes, refNode]);

  const gateClass =
    kfem.gateStatus === 'LOCKED'
      ? 'text-[#00ff9d]'
      : kfem.gateStatus === 'BIFURCATION_WARN'
      ? 'text-[#ff6b6b]'
      : 'text-[#f0c040]';

  const gateText =
    kfem.gateStatus === 'LOCKED'
      ? '✓ LOCKED (|u|max ≤ 1,127300 rad)'
      : kfem.gateStatus === 'BIFURCATION_WARN'
      ? '✖ BIFURCATION_WARN (|u|max > 1,127300 rad)'
      : '— OFFLINE_FALLBACK (5 Knoten bereit)';

  return (
    <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5">
          <div className="font-medium text-white">
            {lang === 'de'
              ? 'Globale S²-Projektion — ungeklemmtes Rohfeld u (raw_strain_rad)'
              : 'Global S² Projection — Unclamped Raw Field u (raw_strain_rad)'}
          </div>
          <div className="text-[11px] font-mono text-[#7e92b2]">
            {kfem.solverLabel} · Quelle: {kfem.sourceMode}
            {kfem.bridgeVersion ? ` (v${kfem.bridgeVersion})` : ''}
            {kfem.bridgeDataUtcIso ? ` · Alter: ${kfem.bridgeDataAgeMs ?? 0} ms` : ''}
          </div>
        </div>

        <div className="text-right font-mono">
          <div className={`text-xs font-semibold ${gateClass}`}>{gateText}</div>
          <div className="text-[11px] text-[#94a3b8] tabular-nums">
            |u|max = {fmtDe(kfem.maxAbsStrainRad, 4)} rad · m S d R ={' '}
            {fmtDe(ORDER_633.M_SDR_RAD, 6)} rad
          </div>
        </div>
      </div>

      {/* SVG World Map */}
      <div className="bg-[#050810] border border-[#1a2540] rounded-md overflow-hidden">
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="w-full h-auto block"
          role="img"
          aria-label={
            lang === 'de'
              ? 'Globale S²-K-FEM-Weltkarte mit fünf Kontinentalknoten'
              : 'Global S² K-FEM world map with five continental nodes'
          }
        >
          {/* Lat / Lon Graticule */}
          {[-60, -30, 0, 30, 60].map((lat) => {
            const [, y] = project(lat, 0);
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                y1={y}
                x2={MAP_W}
                y2={y}
                stroke={lat === 0 ? '#24324d' : '#131d33'}
                strokeDasharray={lat === 0 ? '4 4' : '2 4'}
              />
            );
          })}
          {[-120, -60, 0, 60, 120].map((lon) => {
            const [x] = project(0, lon);
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                y1={0}
                x2={x}
                y2={MAP_H}
                stroke={lon === 0 ? '#24324d' : '#131d33'}
                strokeDasharray={lon === 0 ? '4 4' : '2 4'}
              />
            );
          })}

          {/* Continental Outlines */}
          {continentPaths.map((pts, i) => (
            <polygon
              key={i}
              points={pts}
              fill="rgba(30, 41, 59, 0.45)"
              stroke="#334155"
              strokeWidth="0.9"
            />
          ))}

          {/* Unclamped K-FEM Grid Points */}
          {kfem.grid.map((pt, i) => {
            const [x, y] = project(pt.lat, pt.lon);
            const absU = Math.abs(pt.rawStrainRad);
            const r = kfem.sourceMode === 'OFFLINE_FALLBACK' ? 2.4 : 4 + Math.min(8, absU * 5.2);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={r}
                fill={strainColor(pt.rawStrainRad)}
              />
            );
          })}

          {/* Geodesic Rayleigh Propagation Arcs from G.EDA */}
          {arcSegments.map((seg) => (
            <polyline
              key={seg.key}
              points={seg.points}
              fill="none"
              stroke="rgba(0, 212, 255, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          ))}

          {/* Peak Strain Triangle Marker */}
          {kfem.peakLocation && (() => {
            const [px, py] = project(kfem.peakLocation.lat, kfem.peakLocation.lon);
            const tri = `${px.toFixed(1)},${(py - 7.5).toFixed(1)} ${(px - 6.5).toFixed(1)},${(py + 5.5).toFixed(1)} ${(px + 6.5).toFixed(1)},${(py + 5.5).toFixed(1)}`;
            const isOver = Math.abs(kfem.peakLocation.strainRad) > ORDER_633.M_SDR_RAD;
            const fillColor = isOver ? '#ff6b6b' : '#f59e0b';
            const labelX = px > MAP_W - 135 ? px - 10 : px + 10;
            const anchor = px > MAP_W - 135 ? 'end' : 'start';
            return (
              <g>
                <polygon
                  points={tri}
                  fill={fillColor}
                  stroke="#050810"
                  strokeWidth="1.4"
                />
                <text
                  x={labelX}
                  y={py + 3}
                  textAnchor={anchor}
                  fill={isOver ? '#fca5a5' : '#fde68a'}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Peak: {fmtDe(Math.abs(kfem.peakLocation.strainRad), 4)} rad
                </text>
              </g>
            );
          })()}

          {/* 5 Continental Station Nodes */}
          {kfem.nodes.map((node) => {
            const [x, y] = project(node.lat, node.lon);
            const isRef = node.id === REFERENCE_SOURCE_NODE_ID;
            const isSel = node.id === selectedNode?.id;
            const nodeColor =
              node.gateStatus === 'DRIFT_REJECT'
                ? '#ff6b6b'
                : node.gateStatus === 'PASS'
                ? '#00ff9d'
                : '#00d4ff';
            const labelOffsetY = node.id === 'orfeus_eida_ws' ? -12 : node.id === 'epos_france_g_eda' ? 16 : -11;
            return (
              <g
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className="cursor-pointer"
              >
                {isSel && (
                  <circle
                    cx={x}
                    cy={y}
                    r={11}
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="1.5"
                    strokeOpacity="0.85"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isRef ? 5.8 : 4.6}
                  fill={nodeColor}
                  stroke="#050810"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={y + labelOffsetY}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isRef ? '700' : '600'}
                >
                  {node.nslc.split('.').slice(0, 2).join('.')}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Color Scale Legend + Selected Node Readout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px] font-mono">
        <div className="flex items-center gap-2 text-[#94a3b8]">
          <span>−1,13 rad</span>
          <div
            className="w-32 h-2 rounded-sm border border-[#1a2540]"
            style={{
              background:
                'linear-gradient(90deg, rgba(20,149,248,0.9), rgba(100,116,139,0.35), rgba(245,82,94,0.9))',
            }}
          />
          <span>+1,13 rad</span>
          <span className="text-[#7e92b2] ml-1 hidden sm:inline">
            (ungeklemmt · 5 Knoten)
          </span>
        </div>

        {selectedNode && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[#cbd5e1] tabular-nums">
            <span className="text-white font-semibold">{selectedNode.nslc}</span>
            <span aria-hidden="true">·</span>
            <span>{fmtDe(selectedNode.distanceKm, 0)} km</span>
            <span aria-hidden="true">·</span>
            <span>Δt = {fmtDe(selectedNode.rayleighDelaySec, 1)} s</span>
            <span aria-hidden="true">·</span>
            <span>
              u_corr ={' '}
              <strong
                className={
                  selectedNode.gateStatus === 'DRIFT_REJECT'
                    ? 'text-[#ff6b6b]'
                    : selectedNode.gateStatus === 'PASS'
                    ? 'text-[#00ff9d]'
                    : 'text-[#f0c040]'
                }
              >
                {selectedNode.corrResidualSignedRad >= 0 ? '+' : '−'}
                {fmtDe(Math.abs(selectedNode.corrResidualSignedRad), 4)} rad
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Compact K-FEM Isentropic Clamping & Bulk-Export Metrics Row */}
      <div className="border-t border-[#1a2540] pt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px] font-mono tabular-nums text-[#94a3b8]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            RMS (geklemmt):{' '}
            <strong className="text-white">
              {fmtDe(kfem.rmsClampedStrainRad, 4)} rad
            </strong>
          </span>
          <span aria-hidden="true" className="text-[#334155]">|</span>
          <span>
            Geklemmt:{' '}
            <strong className={kfem.clampedMeshNodes > 0 ? 'text-[#f0c040]' : 'text-[#00ff9d]'}>
              {kfem.clampedMeshNodes}/{kfem.nodeCount}
            </strong>
          </span>
          <span aria-hidden="true" className="text-[#334155]">|</span>
          <span>
            Bulk-Export (ΔS = 0):{' '}
            <strong className={kfem.totalBulkExportRad > 0 ? 'text-[#00d4ff]' : 'text-white'}>
              {fmtDe(kfem.totalBulkExportRad, 2)} rad
            </strong>
          </span>
          <span aria-hidden="true" className="text-[#334155]">|</span>
          <span>
            Monopol-Kohärenz:{' '}
            <strong className="text-white">
              {fmtDe(kfem.bulkEchoMonopoleRatio, 3)}
            </strong>
          </span>
        </div>
        {kfem.bridgeVersion && (
          <span className="text-[#00d4ff]">
            Bridge-API v{kfem.bridgeVersion}
          </span>
        )}
      </div>
    </div>
  );
};
