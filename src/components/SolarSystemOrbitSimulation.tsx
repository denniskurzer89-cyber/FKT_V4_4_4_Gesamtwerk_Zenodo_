import React, { useState, useEffect } from 'react';
import { Globe, Play, Pause, RotateCcw, Compass, ShieldCheck, Sparkles, Download, FileSpreadsheet, Copy, Check, X, FileText, BookOpen, ExternalLink, CheckCircle2, Activity, Layers, Info, Radio, Zap, Target, Database, HardDrive } from 'lucide-react';
import { Language } from '../types';
import {
  SATURN_SENTINEL_TRAJECTORY_DATA,
  PLANETARY_EPHEMERIDES_TABLE_V16,
  ZENODO_V16_CRYPTO_CHECKSUM,
  ZENODO_V16_STATUS_STRING,
  ZENODO_V19_GESAMTWERK_DOI,
  ZENODO_V19_GESAMTWERK_URL,
  ZENODO_V18_DOI,
  ZENODO_V18_URL,
  ZENODO_V19_DOI,
  ZENODO_V19_URL,
  FKG_V19_GESAMTWERK_STATUS_STRING,
  FKG_V19_GESAMTWERK_SHA256,
  EPHEMERIS_AUDIT_MATRIX,
  SaturnSentinelTrajectoryPoint
} from '../data/fktData';
import {
  DRIVE_ORBIT_ARCHIVE_META,
  EXTENDED_SOLAR_SYSTEM_TELEMETRY,
  RUBIN_SHEAR_KEY_SAMPLES,
  RUBIN_HPC_TELEMETRY,
  INTERSTELLAR_3I_ATLAS_METRICS,
  VOYAGER2_HELIOPAUSE_VERIFICATION,
  VNS_G1_TRIANGULATION_LAYERS,
  LSST_FITS_HEADER_NORM_SNIPPET,
  DRIVE_ORBIT_FILES_CATALOG,
  FIFTH_ORBIT_AUDIT_COBAYA_V18
} from '../data/orbitTelemetryData';

interface SolarSystemOrbitSimulationProps {
  lang: Language;
}

export const MONTHS_DE = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"
];

export const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Ephemeris monthly trajectory data for Planet 9 & 10 under FKT V4.4.4 / FKG V19 / V20 (Horizon Jan 2026 - Feb 2027)
// Decimal RA/Dec coordinates verified against fkg_v19_orbital_audits_ephemerides.csv & summary.json
const MONTHLY_ORBIT_DATA = [
  { monthIdx: 0, year: 2026, p9Ra: "03h 10m 14,85s", p9Dec: "+03° 30' 44,5\"", p9RaDeg: 47.7525, p9DecDeg: 3.5537, p9Dist: 290.0, p10Ra: "02h 21m 12,45s", p10Dec: "-49° 38' 58,5\"", p10RaDeg: 35.4619, p10DecDeg: -49.6201, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "Initialer Anker-Lock", phaseEn: "Initial Anchor Lock" },
  { monthIdx: 1, year: 2026, p9Ra: "03h 10m 15,00s", p9Dec: "+03° 30' 45,0\"", p9RaDeg: 47.7565, p9DecDeg: 3.5498, p9Dist: 290.0, p10Ra: "02h 21m 12,50s", p10Dec: "-49° 38' 58,5\"", p10RaDeg: 35.4648, p10DecDeg: -49.6228, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "ORA Oszillator-Eichung", phaseEn: "ORA Oscillator Calibration" },
  { monthIdx: 2, year: 2026, p9Ra: "03h 10m 15,10s", p9Dec: "+03° 30' 45,5\"", p9RaDeg: 47.7602, p9DecDeg: 3.5457, p9Dist: 290.0, p10Ra: "02h 21m 12,55s", p10Dec: "-49° 38' 58,4\"", p10RaDeg: 35.4676, p10DecDeg: -49.6256, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "Äquinoktium-Bulk-Syntonie", phaseEn: "Equinox Bulk Syntony" },
  { monthIdx: 3, year: 2026, p9Ra: "03h 10m 15,15s", p9Dec: "+03° 30' 46,0\"", p9RaDeg: 47.7685, p9DecDeg: 3.5353, p9Dist: 290.0, p10Ra: "02h 21m 12,60s", p10Dec: "-49° 38' 58,3\"", p10RaDeg: 35.4736, p10DecDeg: -49.6329, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "Transneptunische KBO-Bündelung", phaseEn: "Transneptunian KBO Alignment" },
  { monthIdx: 4, year: 2026, p9Ra: "03h 10m 15,18s", p9Dec: "+03° 30' 46,5\"", p9RaDeg: 47.7751, p9DecDeg: 3.5243, p9Dist: 290.0, p10Ra: "02h 21m 12,62s", p10Dec: "-49° 38' 58,2\"", p10RaDeg: 35.4782, p10DecDeg: -49.6404, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "Heliopause Druckventil-Sättigung", phaseEn: "Heliopause Pressure Valve Saturation" },
  { monthIdx: 5, year: 2026, p9Ra: "03h 10m 14,00s", p9Dec: "+03° 30' 45,0\"", p9RaDeg: 47.7525, p9DecDeg: 3.5537, p9Dist: 290.0, p10Ra: "02h 21m 12,00s", p10Dec: "-49° 38' 58,9\"", p10RaDeg: 35.4619, p10DecDeg: -49.6201, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "I. Haupt-Audit (Kupreanof — Versiegelt)", phaseEn: "I. Main Audit (Kupreanof — Sealed)" },
  { monthIdx: 6, year: 2026, p9Ra: "03h 10m 14,85s", p9Dec: "+03° 30' 44,5\"", p9RaDeg: 47.7849, p9DecDeg: 3.4954, p9Dist: 290.0, p10Ra: "02h 21m 12,45s", p10Dec: "-49° 38' 58,5\"", p10RaDeg: 35.4842, p10DecDeg: -49.6605, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "II. Haupt-Audit (Prograde Beschl. — Versiegelt)", phaseEn: "II. Main Audit (Prograde Accel. — Sealed)" },
  { monthIdx: 7, year: 2026, p9Ra: "03h 10m 15,20s", p9Dec: "+03° 30' 43,8\"", p9RaDeg: 47.7696, p9DecDeg: 3.4436, p9Dist: 290.0, p10Ra: "02h 21m 12,60s", p10Dec: "-49° 38' 58,1\"", p10RaDeg: 35.4674, p10DecDeg: -49.6965, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "III. Haupt-Audit (1. Stationärer Wendepunkt — Versiegelt)", phaseEn: "III. Main Audit (1st Turning Point — Sealed)" },
  { monthIdx: 8, year: 2026, p9Ra: "03h 10m 14,50s", p9Dec: "+03° 30' 43,2\"", p9RaDeg: 47.7133, p9DecDeg: 3.4250, p9Dist: 290.0, p10Ra: "02h 21m 12,25s", p10Dec: "-49° 38' 57,8\"", p10RaDeg: 35.4170, p10DecDeg: -49.7099, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "IV. Haupt-Audit (Retrograd-Eintritt — 19. Sept 2026, Versiegelt)", phaseEn: "IV. Main Audit (Retrograde Entry — 19 Sep 2026, Sealed)" },
  { monthIdx: 9, year: 2026, p9Ra: "03h 10m 10,80s", p9Dec: "+03° 30' 42,0\"", p9RaDeg: 47.6338, p9DecDeg: 3.4417, p9Dist: 290.0, p10Ra: "02h 21m 10,10s", p10Dec: "-49° 38' 57,2\"", p10RaDeg: 35.3476, p10DecDeg: -49.6992, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "V. Haupt-Audit (Max. Scherung Apogäum — FKG V18 Cobaya-MCMC Versiegelt, R̂=0,0097 / 7,8σ)", phaseEn: "V. Main Audit (Peak Shear Apogee — FKG V18 Cobaya MCMC Sealed, R̂=0.0097 / 7.8σ)" },
  { monthIdx: 10, year: 2026, p9Ra: "03h 10m 11,40s", p9Dec: "+03° 30' 42,0\"", p9RaDeg: 47.5569, p9DecDeg: 3.4731, p9Dist: 290.0, p10Ra: "02h 21m 10,50s", p10Dec: "-49° 38' 57,0\"", p10RaDeg: 35.2805, p10DecDeg: -49.6779, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "VI. Haupt-Audit (Peak Oppositionsdrift — FKG V19 LSST Auditiert)", phaseEn: "VI. Main Audit (Peak Opposition Drift — FKG V19 LSST Audited)" },
  { monthIdx: 11, year: 2026, p9Ra: "03h 10m 10,20s", p9Dec: "+03° 30' 41,5\"", p9RaDeg: 47.4993, p9DecDeg: 3.4992, p9Dist: 290.0, p10Ra: "02h 21m 09,80s", p10Dec: "-49° 38' 56,6\"", p10RaDeg: 35.2291, p10DecDeg: -49.6595, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "VII. Haupt-Audit (FKG V20 / Order 633 Ratifiziert — 11. Dez 2026)", phaseEn: "VII. Main Audit (FKG V20 / Order 633 Ratified — 11 Dec 2026)" },
  { monthIdx: 12, year: 2027, p9Ra: "03h 10m 09,80s", p9Dec: "+03° 30' 41,0\"", p9RaDeg: 47.4822, p9DecDeg: 3.5100, p9Dist: 290.0, p10Ra: "02h 21m 09,60s", p10Dec: "-49° 38' 56,2\"", p10RaDeg: 35.2109, p10DecDeg: -49.6509, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "VIII. Haupt-Audit (2. Stationärer Wendepunkt — Prograd-Rückkehr)", phaseEn: "VIII. Main Audit (2nd Turning Point — Prograde Return)" },
  { monthIdx: 13, year: 2027, p9Ra: "03h 10m 10,40s", p9Dec: "+03° 30' 40,5\"", p9RaDeg: 47.5111, p9DecDeg: 3.5155, p9Dist: 290.0, p10Ra: "02h 21m 09,90s", p10Dec: "-49° 38' 55,8\"", p10RaDeg: 35.2304, p10DecDeg: -49.6457, p10Dist: 503.42, tBulk: 1.1273, fc: 0.99873, phaseDe: "IX. Haupt-Audit (Rubin/ELT-Hauptfenster & Finale Versiegelung)", phaseEn: "IX. Main Audit (Rubin/ELT Main Window & Final Seal)" }
];

export const SolarSystemOrbitSimulation: React.FC<SolarSystemOrbitSimulationProps> = ({ lang }) => {
  const [currentMonth, setCurrentMonth] = useState<number>(11); // Default to December 2026 (VII. Haupt-Audit — FKG V20 Ratified)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(1200);
  const [zoomLevel, setZoomLevel] = useState<'inner' | 'full' | 'outer'>('full');
  const [showBulkVectors, setShowBulkVectors] = useState<boolean>(true);
  const [showKboBelt, setShowKboBelt] = useState<boolean>(true);
  const [showInnerResonances, setShowInnerResonances] = useState<boolean>(true);
  const [showVenusPentagram, setShowVenusPentagram] = useState<boolean>(true);
  const [showOuterPlanets, setShowOuterPlanets] = useState<boolean>(true);
  const [showJupiterIoDamper, setShowJupiterIoDamper] = useState<boolean>(true);
  const [showInterstellarAtlas, setShowInterstellarAtlas] = useState<boolean>(true);
  const [showHeliopauseVoyagerTno, setShowHeliopauseVoyagerTno] = useState<boolean>(true);
  const [subProgress, setSubProgress] = useState<number>(11);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showZenodoV16Modal, setShowZenodoV16Modal] = useState<boolean>(false);
  const [activeV16Tab, setActiveV16Tab] = useState<'master_dossier' | 'saturn_sentinel' | 'continuum_protocol' | 'detection_methods' | 'bayesian_subatomic' | 'decision_v16'>('continuum_protocol');
  const [activeMetaTab, setActiveMetaTab] = useState<'v20_elements' | 'rubin_shear' | 'atlas_vns_voyager' | 'fits_meta' | 'drive_catalog' | 'audit5_cobaya'>('v20_elements');
  const [selectedTrajectoryIdx, setSelectedTrajectoryIdx] = useState<number>(6); // Index 6: 11. Dez 2026 (VII. Haupt-Audit FKG V20)
  const [generatedCsv, setGeneratedCsv] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  // Smooth animation frame loop for continuous orbital motion
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (isPlaying) {
        const deltaMonth = dt / speedMs;
        setSubProgress(prev => (prev + deltaMonth) % 14);
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, speedMs]);

  const handleMonthChange = (m: number) => {
    const safeM = Math.min(13, Math.max(0, m));
    setCurrentMonth(safeM);
    setSubProgress(safeM);
  };

  // Safe month index computation for 14-month Audit Horizon (Jan 2026 - Feb 2027)
  const activeMonthIdx = isPlaying 
    ? (Math.floor(subProgress) % 14 + 14) % 14 
    : (Math.floor(currentMonth) % 14 + 14) % 14;

  const safeMonthIdx = Math.min(13, Math.max(0, activeMonthIdx));
  const monthData = MONTHLY_ORBIT_DATA[safeMonthIdx] || MONTHLY_ORBIT_DATA[0];
  const currentYear = monthData.year || (safeMonthIdx >= 12 ? 2027 : 2026);
  const baseMonthName = (lang === 'de' ? MONTHS_DE : MONTHS_EN)[safeMonthIdx % 12];
  const fullMonthLabel = `${baseMonthName} ${currentYear}`;

  // Calculated orbital physics (in radians)
  const timeMonths = isPlaying ? subProgress : currentMonth;
  const angleRad = (timeMonths / 12) * Math.PI * 2;

  // Earth completes 1 full revolution around the Sun in 12 months (2π radians)
  // Mahayuga Base = 4,320,000 solar years (1,577,917,828 days)
  const earthAngle = angleRad;

  // Inner Planet Orbital Angles with Mahayuga Causal Corrections (FKT V4.4.4)
  // Mercury: (17,937,060 - 60) / 4,320,000 = 17,937,000 / 4,320,000 = 4.1520833 revs / year (-60 correction)
  const mercuryAngle = angleRad * (17937000 / 4320000) + 0.5;
  // Venus: (7,022,388 + 12) / 4,320,000 = 7,022,400 / 4,320,000 = 1.6255556 revs / year (+12 correction, 13:8 resonance)
  const venusAngle = angleRad * (7022400 / 4320000) + 1.2;
  // Mars: (2,296,832 - 8) / 4,320,000 = 2,296,824 / 4,320,000 = 0.5316722 revs / year (-8 correction for E R Y Q +8 load)
  const marsAngle = angleRad * (2296824 / 4320000) + 2.8;

  // Outer Planets Orbital Angles (Gas Giants Ensemble & Resonances)
  // Jupiter: 364,220 / 4,320,000 = 0.0843102 revs / year (0 correction, Datum Axis)
  const jupiterAngle = angleRad * (364220 / 4320000) + 4.2;
  // Io Moon of Jupiter: Fast 1.77-day orbit relative to Jupiter (1:2:4 Laplace resonance)
  const ioAngle = angleRad * 20.0 + jupiterAngle;

  // Saturn: (146,656 - 4) / 4,320,000 = 146,652 / 4,320,000 = 0.0339472 revs / year (-4 correction, d=4 lock)
  const saturnAngle = angleRad * (146652 / 4320000) + 1.8;
  // Uranus: 84.01 years per orbit -> 1 / 84.01 ≈ 0.0119 revs / year
  const uranusAngle = angleRad * 0.0119 + 2.5;
  // Neptune: 164.8 years per orbit -> 1 / 164.8 ≈ 0.00607 revs / year
  const neptuneAngle = angleRad * 0.00607 + 5.1;

  // Long-term transneptunian motions under E R Y Q
  // Planet 9 (The Anchor): 4,938 years per orbit (874.85 revs / Mahayuga)
  const p9Angle = angleRad * (1 / 4938) * 1000 + 0.6;
  // Planet 10 (Sentinel): 6,158.98 years per orbit (701.41 revs / Mahayuga, vs Newtonian 11,295.4 yrs)
  const p10Angle = angleRad * (1 / 6158.98) * 1000 + 3.8;

  // Solar Barycenter Wobble (Sun moves dynamically around the Solar System Barycenter SSB at 300, 210)
  // Driven by Planet 9 (4.41 M_⊕), Jupiter/Io kinetic damper coupling, and inner system
  const sunWobbleX = Math.cos(p9Angle * 2 + angleRad) * 9 + Math.cos(earthAngle) * 3 + Math.cos(jupiterAngle) * 2;
  const sunWobbleY = Math.sin(p9Angle * 2 + angleRad) * 5 + Math.sin(earthAngle) * 3 + Math.sin(jupiterAngle) * 1.5;
  const sunX = 300 + sunWobbleX;
  const sunY = 210 + sunWobbleY;

  // Planet Scaled Orbital Radii around moving Sun (sunX, sunY)
  const mercuryRadius = 20; // ~0.387 AU
  const venusRadius = 34;   // ~0.723 AU
  const earthRadius = 48;   // 1.000 AU
  const marsRadius = 70;    // ~1.524 AU

  const jupiterRadius = 104; // ~5.20 AU
  const ioOrbitRadius = 10;  // Io orbital radius around Jupiter
  const saturnRadius = 138;  // ~9.58 AU
  const uranusRadius = 172;  // ~19.2 AU
  const neptuneRadius = 208; // ~30.05 AU

  // Planet Coordinates
  const mercuryX = sunX + mercuryRadius * Math.cos(mercuryAngle);
  const mercuryY = sunY + mercuryRadius * Math.sin(mercuryAngle);

  const venusX = sunX + venusRadius * Math.cos(venusAngle);
  const venusY = sunY + venusRadius * Math.sin(venusAngle);

  // Earth coordinates anchored directly around moving Sun
  const earthX = sunX + earthRadius * Math.cos(earthAngle);
  const earthY = sunY + earthRadius * Math.sin(earthAngle);

  const marsX = sunX + marsRadius * Math.cos(marsAngle);
  const marsY = sunY + marsRadius * Math.sin(marsAngle);

  // Outer Planets Coordinates
  const jupiterX = sunX + jupiterRadius * Math.cos(jupiterAngle);
  const jupiterY = sunY + 76 * Math.sin(jupiterAngle);

  const ioX = jupiterX + ioOrbitRadius * Math.cos(ioAngle);
  const ioY = jupiterY + ioOrbitRadius * Math.sin(ioAngle);

  const saturnX = sunX + saturnRadius * Math.cos(saturnAngle);
  const saturnY = sunY + 100 * Math.sin(saturnAngle);

  const uranusX = sunX + uranusRadius * Math.cos(uranusAngle);
  const uranusY = sunY + 124 * Math.sin(uranusAngle);

  const neptuneX = sunX + neptuneRadius * Math.cos(neptuneAngle);
  const neptuneY = sunY + 148 * Math.sin(neptuneAngle);

  // Earth velocity vector direction (tangent to orbit)
  const earthVelX = -Math.sin(earthAngle) * 14;
  const earthVelY = Math.cos(earthAngle) * 14;

  // Dynamic Distances between Inner & Outer Planets in simulated AU
  const distVenusEarthAU = (Math.hypot(venusX - earthX, venusY - earthY) / earthRadius).toFixed(3);
  const distEarthMarsAU = (Math.hypot(earthX - marsX, earthY - marsY) / earthRadius).toFixed(3);
  const distMercuryVenusAU = (Math.hypot(mercuryX - venusX, mercuryY - venusY) / earthRadius).toFixed(3);
  const distJupiterSunAU = "5,203"; // FKT V4.4.4 Gravitative Datum Axis Sollwert
  const distSaturnSunAU = "9,582";  // FKT V4.4.4 4D-Arretierung Sollwert

  // 8-Year Venus-Earth Pentagram Conjunction Vertices (5 nodes of 13:8 orbital resonance)
  const pentagramNodes = [0, 1, 2, 3, 4].map(k => {
    // Each inferior conjunction shifts by (8/5) * 2π = 1.6 * 2π radians
    const pAng = k * 1.6 * Math.PI * 2 + 0.4;
    return {
      x: sunX + earthRadius * Math.cos(pAng),
      y: sunY + earthRadius * Math.sin(pAng),
      vX: sunX + venusRadius * Math.cos(pAng),
      vY: sunY + venusRadius * Math.sin(pAng)
    };
  });

  // SVG Pentagram Star Path (connecting 0 -> 2 -> 4 -> 1 -> 3 -> 0)
  const pentagramStarOrder = [0, 2, 4, 1, 3, 0];
  const pentagramStarPath = pentagramStarOrder
    .map((idx, i) => `${i === 0 ? 'M' : 'L'} ${pentagramNodes[idx].x} ${pentagramNodes[idx].y}`)
    .join(' ');

  // Planet 10 position anchored relative to Sun
  const p10X = sunX + 145 * Math.cos(p10Angle);
  const p10Y = sunY + 120 * Math.sin(p10Angle);

  // Planet 9 position anchored relative to Sun (eccentric rotated ellipse)
  const rawP9X = 30 + 210 * Math.cos(p9Angle);
  const rawP9Y = 150 * Math.sin(p9Angle);
  const cos15 = Math.cos(-15 * Math.PI / 180);
  const sin15 = Math.sin(-15 * Math.PI / 180);
  const p9X = sunX + (rawP9X * cos15 - rawP9Y * sin15);
  const p9Y = sunY + (rawP9X * sin15 + rawP9Y * cos15);

  // Solar Barycenter Offset calculation (AU / mSdR)
  const sunDistAU = (Math.hypot(sunWobbleX, sunWobbleY) * 0.00125).toFixed(4);
  const earthPhaseDeg = (((earthAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);
  const venusPhaseDeg = (((venusAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);
  const mercuryPhaseDeg = (((mercuryAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);
  const marsPhaseDeg = (((marsAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);
  const jupiterPhaseDeg = (((jupiterAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);
  const saturnPhaseDeg = (((saturnAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(1);

  // SVG ViewBox based on Zoom Mode
  const getViewBox = () => {
    if (zoomLevel === 'inner') {
      return `${sunX - 110} ${sunY - 85} 220 170`;
    }
    if (zoomLevel === 'outer') {
      return `50 10 500 400`;
    }
    return `0 0 600 420`;
  };

  // CSV Export for monthly ephemeris & planet coordinate data
  const handleExportCSV = () => {
    const headers = [
      "Month_Index",
      "Month_Year",
      "Sun_Wobble_X_AU",
      "Sun_Wobble_Y_AU",
      "Mercury_Phase_Deg",
      "Venus_Phase_Deg",
      "Earth_Phase_Deg",
      "Earth_Sun_Dist_AU",
      "Mars_Phase_Deg",
      "Jupiter_Phase_Deg",
      "Jupiter_Sun_Dist_AU",
      "Io_Phase_Deg",
      "Saturn_Phase_Deg",
      "Saturn_Sun_Dist_AU",
      "Uranus_Phase_Deg",
      "Neptune_Phase_Deg",
      "Planet9_Anchor_RA",
      "Planet9_Anchor_Dec",
      "Planet9_RA_Deg",
      "Planet9_Dec_Deg",
      "Planet9_Anchor_Dist_AU",
      "Planet10_Sentinel_RA",
      "Planet10_Sentinel_Dec",
      "Planet10_RA_Deg",
      "Planet10_Dec_Deg",
      "Planet10_Sentinel_Dist_AU",
      "Mahayuga_Base_Years",
      "Mahayuga_Base_Days",
      "Mercury_Mahayuga_Correction",
      "Venus_Mahayuga_Correction",
      "Earth_Mahayuga_Correction",
      "Mars_Mahayuga_Correction",
      "Jupiter_Mahayuga_Correction",
      "Saturn_Mahayuga_Correction",
      "Planet9_FKT_Orbit_Years",
      "Planet10_FKT_Orbit_Years",
      "Bulk_Pressure_mSdR",
      "Atlas_3I_HighBulk_mSdR",
      "Rubin_LSST_Shear_arcsec",
      "Rubin_LSST_AmpShift_arcsec",
      "Voyager2_Heliopause_AU",
      "TNO_2026_ED138_AU",
      "Causal_Fidelity_Percent",
      "Audit_Phase_Status"
    ];

    const rows = MONTHLY_ORBIT_DATA.map((data, idx) => {
      const monthIdx = data.monthIdx;
      const year = data.year;
      const baseMonthName = (lang === 'de' ? MONTHS_DE : MONTHS_EN)[monthIdx % 12];
      const monthLabel = `${baseMonthName} ${year}`;

      const timeMonths = idx;
      const angleRad = (timeMonths / 12) * 2 * Math.PI;

      const earthAngle = angleRad;
      const venusAngle = angleRad * (7022400 / 4320000) + 1.2;
      const mercuryAngle = angleRad * (17937000 / 4320000) + 0.5;
      const marsAngle = angleRad * (2296824 / 4320000) + 2.8;
      const jupiterAngle = angleRad * (364220 / 4320000) + 4.2;
      const ioAngle = angleRad * 20.0 + jupiterAngle;
      const saturnAngle = angleRad * (146652 / 4320000) + 1.8;
      const uranusAngle = angleRad * 0.0119 + 2.5;
      const neptuneAngle = angleRad * 0.00607 + 5.1;
      const p9Angle = angleRad * (1 / 4938) * 1000 + 0.6;

      const sunWobbleX = (Math.cos(p9Angle * 2 + angleRad) * 9 + Math.cos(earthAngle) * 3 + Math.cos(jupiterAngle) * 2) * 0.00125;
      const sunWobbleY = (Math.sin(p9Angle * 2 + angleRad) * 5 + Math.sin(earthAngle) * 3 + Math.sin(jupiterAngle) * 1.5) * 0.00125;

      const mercuryPhaseDeg = (((mercuryAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const venusPhaseDeg = (((venusAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const earthPhaseDeg = (((earthAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const marsPhaseDeg = (((marsAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const jupiterPhaseDeg = (((jupiterAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const ioPhaseDeg = (((ioAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const saturnPhaseDeg = (((saturnAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const uranusPhaseDeg = (((uranusAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);
      const neptunePhaseDeg = (((neptuneAngle * 180 / Math.PI) % 360 + 360) % 360).toFixed(2);

      const phase = lang === 'de' ? data.phaseDe : data.phaseEn;

      return [
        idx + 1,
        `"${monthLabel}"`,
        sunWobbleX.toFixed(5),
        sunWobbleY.toFixed(5),
        mercuryPhaseDeg,
        venusPhaseDeg,
        earthPhaseDeg,
        "1.000",
        marsPhaseDeg,
        jupiterPhaseDeg,
        "5.203",
        ioPhaseDeg,
        saturnPhaseDeg,
        "9.582",
        uranusPhaseDeg,
        neptunePhaseDeg,
        `"${data.p9Ra}"`,
        `"${data.p9Dec}"`,
        data.p9RaDeg.toFixed(4),
        data.p9DecDeg.toFixed(4),
        data.p9Dist.toFixed(2),
        `"${data.p10Ra}"`,
        `"${data.p10Dec}"`,
        data.p10RaDeg.toFixed(4),
        data.p10DecDeg.toFixed(4),
        data.p10Dist.toFixed(2),
        "4320000",
        "1577917828",
        "-60",
        "+12",
        "0",
        "-8",
        "0",
        "-4",
        "4938.00",
        "6158.98",
        data.tBulk.toFixed(4),
        "2.951300",
        "31.2000",
        "5.4000",
        "119.7",
        "46.0",
        (data.fc * 100).toFixed(3),
        `"${phase}"`
      ].join(",");
    });

    const csvData = [headers.join(","), ...rows].join("\n");
    setGeneratedCsv(csvData);
    setShowExportModal(true);
    setCopied(false);

    try {
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FKG_V19_V20_Ephemeris_Orbit_Meta_2026_2027.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 5000);
    } catch (err) {
      console.warn("Direct file download blocked, using modal fallback", err);
    }
  };

  const handleCopyClipboard = () => {
    if (generatedCsv) {
      navigator.clipboard.writeText(generatedCsv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-6 h-6 text-[#00d4ff]" />
              <h2 className="text-xl font-mono font-bold text-white">
                {lang === 'de'
                  ? "Sonnensystem-Axiomatik & Transneptunische Orbit-Simulation (FKG V19 / V20 • FKT V4.4.4)"
                  : "Solar System Axiomatics & Transneptunian Orbit Simulation (FKG V19 / V20 • FKT V4.4.4)"}
              </h2>
            </div>
            <p className="text-xs text-[#c8d8f0]/80 max-w-4xl">
              {lang === 'de'
                ? "Erweiterter Audit-Horizont (Januar 2026 – Februar 2027, 221 Tages-Ephemeriden): Gekoppelte Eigenbewegung von Sonne & Erde, Planet 9 (4,41 M_⊕, 290 AE) & Planet 10 Sentinel (503,42 AE, 71,07× Scherung) inkl. 3I/ATLAS (mSdR 2,9513 rad), TNO 2026 ED138 (46 AE), Voyager 2 Heliopause (119,7 AE) & Vera C. Rubin LSST-Pipeline."
                : "Extended Audit Horizon (January 2026 – February 2027, 221 daily ephemerides): Coupled Sun-Earth motion, Planet 9 (4.41 M_⊕, 290 AU) & Planet 10 Sentinel (503.42 AU, 71.07× shear) incl. 3I/ATLAS (mSdR 2.9513 rad), TNO 2026 ED138 (46 AU), Voyager 2 Heliopause (119.7 AU) & Vera C. Rubin LSST pipeline."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1 bg-[#00ff9d]/20 hover:bg-[#00ff9d]/30 border border-[#00ff9d]/50 text-[#00ff9d] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title={lang === 'de' ? "Monatliche Orbit-Daten & V19/V20 Meta als CSV exportieren" : "Export monthly orbit data & V19/V20 meta as CSV"}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? "CSV Orbit & Meta" : "CSV Orbit & Meta"}</span>
            </button>
            <button
              onClick={() => setShowZenodoV16Modal(true)}
              className="px-3 py-1 bg-[#00ff9d]/20 hover:bg-[#00ff9d]/30 border border-[#00ff9d]/60 text-[#00ff9d] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              title={lang === 'de' ? "Kontinuums-Prüfprotokoll & Master-Audit-Dossier (Audits I–VII Ratifiziert)" : "Continuum Audit Protocol & Master Audit Dossier (Audits I–VII Ratified)"}
            >
              <FileText className="w-3.5 h-3.5 text-[#00ff9d]" />
              <span>{lang === 'de' ? "Audit-Protokoll (I–VII Ratifiziert)" : "Audit Protocol (I–VII Ratified)"}</span>
            </button>
            <a
              href={DRIVE_ORBIT_ARCHIVE_META.masterFolderUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-[#a855f7]/15 hover:bg-[#a855f7]/25 border border-[#a855f7]/50 text-[#a855f7] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5"
              title="Google Drive Master-Archiv (31 Ordner, 2.496 Dateien, Orbit Audits, FKG V18/V19/V20)"
            >
              <HardDrive className="w-3.5 h-3.5 text-[#a855f7]" />
              <span>Drive Master (31 / 2.496)</span>
              <ExternalLink className="w-3 h-3 text-[#a855f7]" />
            </a>
            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-[#00ff9d]/15 hover:bg-[#00ff9d]/25 border border-[#00ff9d]/50 text-[#00ff9d] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5"
              title="Zenodo V19 Gesamtwerk Erweiterung: DOI 10.5281/zenodo.25027571 (09.12.2026, 828 Werke, Governance Order 633)"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#00ff9d]" />
              <span>V19 Gesamtwerk (828): 25027571</span>
              <ExternalLink className="w-3 h-3 text-[#00ff9d]" />
            </a>
            <a
              href={ZENODO_V18_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-[#ffcc33]/15 hover:bg-[#ffcc33]/25 border border-[#ffcc33]/50 text-[#ffcc33] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5"
              title="Zenodo V18 Gesamtwerk: DOI 10.5281/zenodo.23737090 (28.10.2026, 497 Werke, 800 Seiten)"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffcc33]" />
              <span>V18 DOI: 10.5281/zenodo.23737090</span>
              <ExternalLink className="w-3 h-3 text-[#ffcc33]" />
            </a>
            <a
              href={ZENODO_V19_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/50 text-[#00d4ff] text-xs font-mono font-bold rounded transition-all flex items-center gap-1.5"
              title="Zenodo V19 Kurzer-Modell: DOI 10.5281/zenodo.23828017 (31.10.2026, 10-fache Reallabor-Validierung)"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>V19 Kurzer-Modell: 23828017</span>
              <ExternalLink className="w-3 h-3 text-[#00d4ff]" />
            </a>
            <span className="px-2.5 py-1 bg-[#00ff9d]/20 border border-[#00ff9d]/60 text-[#00ff9d] text-[10px] font-mono font-bold rounded shadow-sm flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#00ff9d]" />
              {lang === 'de' ? "VII. HAUPT-AUDIT RATIFIZIERT (11. DEZ 2026 • FKG V20 / ORDER 633)" : "VII MAIN AUDIT RATIFIED (11 DEC 2026 • FKG V20 / ORDER 633)"}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Simulation Display & Time Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orbital Canvas / SVG Map */}
        <div className="lg:col-span-2 bg-[#050810] border border-[#1a2540] rounded-xl p-5 flex flex-col justify-between relative overflow-hidden min-h-[500px]">
          {/* Top Bar inside SVG Map */}
          <div className="flex flex-wrap items-center justify-between gap-2 z-10 font-mono text-xs border-b border-[#1a2540]/60 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00ff9d]" />
              <span className="text-white font-bold">{fullMonthLabel}</span>
              <span className="text-[#5a6a8a] text-[11px]">(Monat {safeMonthIdx + 1} / 14 — Horizon Feb 2027)</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#5a6a8a] text-[10px]">{lang === 'de' ? "Ansicht:" : "Zoom:"}</span>
              <button
                onClick={() => setZoomLevel('full')}
                className={`px-2 py-0.5 rounded text-[10px] ${zoomLevel === 'full' ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold' : 'text-[#5a6a8a]'}`}
              >
                {lang === 'de' ? "Gesamt" : "Full"}
              </button>
              <button
                onClick={() => setZoomLevel('inner')}
                className={`px-2 py-0.5 rounded text-[10px] ${zoomLevel === 'inner' ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 font-bold' : 'text-[#5a6a8a]'}`}
              >
                {lang === 'de' ? "Innere (Erde/Sonne)" : "Inner (Earth/Sun)"}
              </button>
              <button
                onClick={() => setZoomLevel('outer')}
                className={`px-2 py-0.5 rounded text-[10px] ${zoomLevel === 'outer' ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold' : 'text-[#5a6a8a]'}`}
              >
                {lang === 'de' ? "Transneptunisch" : "Outer"}
              </button>
            </div>
          </div>

          {/* SVG Orbit Rendering Canvas */}
          <div className="my-auto flex items-center justify-center relative py-6">
            <svg viewBox={getViewBox()} className="w-full max-w-2xl h-auto transition-all duration-300">
              <defs>
                {/* Velocity Arrow Marker */}
                <marker id="velArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#00ff9d" />
                </marker>

                {/* Radial gradients for Sun & Planet 9/10 bulk field */}
                <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffea00" stopOpacity="1" />
                  <stop offset="50%" stopColor="#ff9100" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ff3d00" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="earthGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#00ff9d" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#00ff9d" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="mercuryGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#c084fc" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="venusGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff007f" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ff007f" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="marsGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff5533" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ff5533" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="jupiterGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="saturnGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#eab308" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="uranusGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="neptuneGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="bulkGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="sentinelGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f0c040" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#f0c040" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Background Grid */}
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1a2540" strokeWidth="0.5" opacity="0.4" />
              </pattern>
              <rect width="800" height="600" x="-100" y="-100" fill="url(#grid)" />

              {/* Solar System Barycenter (SSB) Fixed Crosshair */}
              <g stroke="#ffea00" strokeWidth="0.7" opacity="0.4">
                <line x1="290" y1="210" x2="310" y2="210" strokeDasharray="2 2" />
                <line x1="300" y1="200" x2="300" y2="220" strokeDasharray="2 2" />
                <circle cx="300" cy="210" r="2" fill="none" />
                <text x="300" y="196" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#5a6a8a">SSB (Baryzentrum)</text>
              </g>

              {/* Sun Barycentric Wobble Vector (SSB -> Sun) */}
              <line x1="300" y1="210" x2={sunX} y2={sunY} stroke="#ffea00" strokeWidth="1" strokeDasharray="2 2" opacity="0.8" />

              {/* Dynamic Sun Position */}
              <circle cx={sunX} cy={sunY} r="28" fill="url(#sunGlow)" />
              <circle cx={sunX} cy={sunY} r="8" fill="#ffea00" />
              <text x={sunX} y={sunY + 18} textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#ffea00" fontWeight="bold">Sonne (1 M_☉)</text>

              {/* Inner Planet Resonances (Mercury, Venus, Earth, Mars) */}
              {showInnerResonances && (
                <g>
                  {/* Mercury Orbit & Body */}
                  <circle cx={sunX} cy={sunY} r={mercuryRadius} fill="none" stroke="#c084fc" strokeWidth="0.6" strokeDasharray="1 2" opacity="0.5" />
                  <circle cx={mercuryX} cy={mercuryY} r="6" fill="url(#mercuryGlow)" />
                  <circle cx={mercuryX} cy={mercuryY} r="2" fill="#c084fc" />
                  <text x={mercuryX} y={mercuryY - 6} textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#c084fc">
                    Merkur (87,969d | {mercuryPhaseDeg}°)
                  </text>

                  {/* Venus Orbit & Body */}
                  <circle cx={sunX} cy={sunY} r={venusRadius} fill="none" stroke="#ff007f" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
                  <circle cx={venusX} cy={venusY} r="8" fill="url(#venusGlow)" />
                  <circle cx={venusX} cy={venusY} r="3" fill="#ff007f" />
                  <text x={venusX} y={venusY - 8} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#ff007f" fontWeight="bold">
                    Venus (224,701d | {venusPhaseDeg}°)
                  </text>

                  {/* Mars Orbit & Body */}
                  <circle cx={sunX} cy={sunY} r={marsRadius} fill="none" stroke="#ff5533" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
                  <circle cx={marsX} cy={marsY} r="8" fill="url(#marsGlow)" />
                  <circle cx={marsX} cy={marsY} r="3.2" fill="#ff5533" />
                  <text x={marsX} y={marsY - 8} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#ff5533" fontWeight="bold">
                    Mars (686,980d | {marsPhaseDeg}°)
                  </text>

                  {/* Venus-Earth 13:8 Orbital Resonance Vector Line */}
                  <line x1={venusX} y1={venusY} x2={earthX} y2={earthY} stroke="#ff007f" strokeWidth="1" strokeDasharray="2 2" opacity="0.8" />
                  <text x={(venusX + earthX) / 2} y={(venusY + earthY) / 2 - 3} textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#ff007f" fontWeight="bold">
                    13:8 Resonanz ({distVenusEarthAU} AU)
                  </text>

                  {/* Earth-Mars 1:2 Cadence Vector Line */}
                  <line x1={earthX} y1={earthY} x2={marsX} y2={marsY} stroke="#ff5533" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />

                  {/* Mercury-Venus Coupling Vector Line */}
                  <line x1={mercuryX} y1={mercuryY} x2={venusX} y2={venusY} stroke="#c084fc" strokeWidth="0.8" strokeDasharray="1 2" opacity="0.5" />

                  {/* 8-Year Venus-Earth Pentagram of Resonance Geometry Overlay */}
                  {showVenusPentagram && (
                    <g opacity="0.55">
                      <path d={pentagramStarPath} fill="none" stroke="#ff007f" strokeWidth="0.8" strokeDasharray="2 2" />
                      {pentagramNodes.map((p, idx) => (
                        <circle key={idx} cx={p.x} cy={p.y} r="2" fill="#ff007f" />
                      ))}
                    </g>
                  )}
                </g>
              )}

              {/* Dynamic Earth Orbit (1 AU) centered around moving Sun */}
              <circle cx={sunX} cy={sunY} r={earthRadius} fill="none" stroke="#00ff9d" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />

              {/* Earth Body & Motion Vector */}
              <circle cx={earthX} cy={earthY} r="12" fill="url(#earthGlow)" />
              <circle cx={earthX} cy={earthY} r="4.5" fill="#00ff9d" />
              <line
                x1={earthX}
                y1={earthY}
                x2={earthX + earthVelX}
                y2={earthY + earthVelY}
                stroke="#00ff9d"
                strokeWidth="1.5"
                markerEnd="url(#velArrow)"
              />
              <text
                x={earthX}
                y={earthY - 10}
                textAnchor="middle"
                fontSize="8"
                fontFamily="monospace"
                fill="#00ff9d"
                fontWeight="bold"
              >
                Erde (365,256d | 1 AU)
              </text>

              {/* Outer Planets Ensemble (Jupiter & Io JUP_IO_DAMP, Saturn, Uranus, Neptune) */}
              {showOuterPlanets && (
                <g>
                  {/* Jupiter Orbit & Body */}
                  <ellipse cx={sunX} cy={sunY} rx={jupiterRadius} ry={76} fill="none" stroke="#f97316" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />
                  <circle cx={jupiterX} cy={jupiterY} r="10" fill="url(#jupiterGlow)" />
                  <circle cx={jupiterX} cy={jupiterY} r="5" fill="#f97316" />
                  <text x={jupiterX} y={jupiterY - 10} textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#f97316" fontWeight="bold">
                    Jupiter (11,861a | {distJupiterSunAU} AU)
                  </text>

                  {/* Io Moon Orbiting Jupiter (1:2:4 Laplace Resonance) */}
                  <circle cx={jupiterX} cy={jupiterY} r={ioOrbitRadius} fill="none" stroke="#f0c040" strokeWidth="0.5" strokeDasharray="1 1" opacity="0.7" />
                  <circle cx={ioX} cy={ioY} r="2" fill="#f0c040" />
                  <text x={ioX} y={ioY - 4} textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#f0c040">
                    Io
                  </text>

                  {/* Jupiter/Io Kinetic Damper Coupling Vector (JUP_IO_DAMP) to Solar Barycenter */}
                  {showJupiterIoDamper && (
                    <g>
                      <line x1={sunX} y1={sunY} x2={jupiterX} y2={jupiterY} stroke="#f97316" strokeWidth="1" strokeDasharray="2 2" opacity="0.85" />
                      <line x1={jupiterX} y1={jupiterY} x2={ioX} y2={ioY} stroke="#f0c040" strokeWidth="1" opacity="0.9" />
                      <rect x={(sunX + jupiterX) / 2 - 36} y={(sunY + jupiterY) / 2 - 7} width="72" height="12" fill="#050810" rx="2" stroke="#f97316" strokeWidth="0.5" />
                      <text x={(sunX + jupiterX) / 2} y={(sunY + jupiterY) / 2 + 2} textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#f97316" fontWeight="bold">
                        JUP_IO_DAMP (Dämpfer)
                      </text>
                    </g>
                  )}

                  {/* Saturn Orbit, Body & Rings */}
                  <ellipse cx={sunX} cy={sunY} rx={saturnRadius} ry={100} fill="none" stroke="#eab308" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.5" />
                  <circle cx={saturnX} cy={saturnY} r="9" fill="url(#saturnGlow)" />
                  <ellipse cx={saturnX} cy={saturnY} rx="9" ry="3" fill="none" stroke="#eab308" strokeWidth="1" transform={`rotate(-20 ${saturnX} ${saturnY})`} opacity="0.9" />
                  <circle cx={saturnX} cy={saturnY} r="3.8" fill="#eab308" />
                  <text x={saturnX} y={saturnY - 10} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#eab308">
                    Saturn (29,457a | {distSaturnSunAU} AU)
                  </text>

                  {/* Uranus Orbit & Body */}
                  <ellipse cx={sunX} cy={sunY} rx={uranusRadius} ry={124} fill="none" stroke="#06b6d4" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.5" />
                  <circle cx={uranusX} cy={uranusY} r="7" fill="url(#uranusGlow)" />
                  <circle cx={uranusX} cy={uranusY} r="3.2" fill="#06b6d4" />
                  <text x={uranusX} y={uranusY - 8} textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#06b6d4">
                    Uranus (84,01a)
                  </text>

                  {/* Neptune Orbit & Body */}
                  <ellipse cx={sunX} cy={sunY} rx={neptuneRadius} ry={148} fill="none" stroke="#3b82f6" strokeWidth="0.8" opacity="0.5" />
                  <circle cx={neptuneX} cy={neptuneY} r="7" fill="url(#neptuneGlow)" />
                  <circle cx={neptuneX} cy={neptuneY} r="3.2" fill="#3b82f6" />
                  <text x={neptuneX} y={neptuneY - 8} textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#3b82f6">
                    Neptun (164,8a)
                  </text>
                </g>
              )}

              {/* KBO Belt Scattering Alignment */}
              {showKboBelt && (
                <g opacity="0.6">
                  {Array.from({ length: 18 }).map((_, i) => {
                    const angle = 0.5 + (i * 0.15) - 0.5;
                    const r = 110 + (i % 3) * 12;
                    return (
                      <circle
                        key={i}
                        cx={sunX + r * Math.cos(angle)}
                        cy={sunY + r * Math.sin(angle) * 0.7}
                        r="1.5"
                        fill="#f0c040"
                      />
                    );
                  })}
                </g>
              )}

              {/* Planet 10 ("Sentinel") Orbit & Position (Saturated Spacetime Valve ~80 AU) */}
              <ellipse cx={sunX} cy={sunY} rx="145" ry="120" fill="none" stroke="#f0c040" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />
              <circle
                cx={p10X}
                cy={p10Y}
                r="18"
                fill="url(#sentinelGlow)"
              />
              <circle
                cx={p10X}
                cy={p10Y}
                r="5"
                fill="#f0c040"
              />
              <text
                x={p10X}
                y={p10Y - 10}
                textAnchor="middle"
                fontSize="9"
                fontFamily="monospace"
                fill="#f0c040"
                fontWeight="bold"
              >
                Planet 10 (6.158,98a | Sentinel)
              </text>

              {/* Planet 9 ("The Anchor") Eccentric Orbit & Position (~410 AU) */}
              <ellipse
                cx={sunX + 30}
                cy={sunY}
                rx="210"
                ry="150"
                fill="none"
                stroke="#00d4ff"
                strokeWidth="1.8"
                transform={`rotate(-15, ${sunX + 30}, ${sunY})`}
              />
              <circle
                cx={p9X}
                cy={p9Y}
                r="26"
                fill="url(#bulkGlow)"
              />
              <circle
                cx={p9X}
                cy={p9Y}
                r="7"
                fill="#00d4ff"
              />
              <text
                x={p9X}
                y={p9Y - 12}
                textAnchor="middle"
                fontSize="10"
                fontFamily="monospace"
                fill="#00d4ff"
                fontWeight="bold"
              >
                Planet 9 (4.938a | Anchor)
              </text>

              {/* Dynamic 5D Bulk Tensor Field Vectors */}
              {showBulkVectors && (
                <g stroke="#00ff9d" strokeWidth="1" strokeDasharray="2 2" opacity="0.65">
                  {/* Earth to Sun Vector */}
                  <line x1={earthX} y1={earthY} x2={sunX} y2={sunY} stroke="#00ff9d" strokeWidth="1" />
                  {/* Earth to Planet 9 Vector */}
                  <line x1={earthX} y1={earthY} x2={p9X} y2={p9Y} stroke="#00ff9d" strokeWidth="1" />
                  {/* Planet 9 to Planet 10 Vector */}
                  <line x1={p9X} y1={p9Y} x2={p10X} y2={p10Y} stroke="#00d4ff" strokeWidth="1" />
                  <text
                    x={(earthX + p9X) / 2}
                    y={(earthY + p9Y) / 2 - 4}
                    fontSize="8"
                    fontFamily="monospace"
                    fill="#00ff9d"
                  >
                    T_bulk = 1.1273 mSdR
                  </text>
                </g>
              )}

              {/* Interstellar 3I/ATLAS High-Bulk Hyperbolic Ingress (FKG V19) */}
              {showInterstellarAtlas && (() => {
                const atlasProgress = (timeMonths / 13);
                const atlasX = 48 + atlasProgress * 490;
                const atlasY = 395 - Math.pow(atlasProgress, 0.85) * 335 + Math.sin(atlasProgress * Math.PI) * 28;
                return (
                  <g>
                    <path
                      d="M 48 395 Q 290 250 538 60"
                      fill="none"
                      stroke="#ff007f"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      opacity="0.7"
                    />
                    <circle cx={atlasX} cy={atlasY} r="10" fill="url(#venusGlow)" opacity="0.55" />
                    <circle cx={atlasX} cy={atlasY} r="3.5" fill="#ff007f" stroke="#ffffff" strokeWidth="0.8" />
                    <text
                      x={Math.min(atlasX + 8, 430)}
                      y={Math.max(atlasY - 7, 18)}
                      fontSize="7"
                      fontFamily="monospace"
                      fill="#ff77bb"
                      fontWeight="bold"
                    >
                      3I/ATLAS (mSdR 2,9513 | ¹⁴N/¹⁵N=343)
                    </text>
                  </g>
                );
              })()}

              {/* Voyager 2 Heliopause (119.7 AU), TNO 2026 ED138 (46 AU) & VNS-G1 Psyche Ring (2.92 AU) */}
              {showHeliopauseVoyagerTno && (
                <g>
                  {/* VNS-G1 Psyche Synthesis Orbit (~2.92 AU between Mars & Jupiter) */}
                  <circle
                    cx={sunX}
                    cy={sunY}
                    r="86"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="0.7"
                    strokeDasharray="2 3"
                    opacity="0.65"
                  />
                  <text x={sunX + 86} y={sunY - 4} fontSize="6" fontFamily="monospace" fill="#c084fc">
                    VNS-G1 (2,92 AE)
                  </text>

                  {/* TNO 2026 ED138 (46 AU, Rubin Observatory / JPL) */}
                  <circle
                    cx={sunX - 186}
                    cy={sunY + 118}
                    r="3.2"
                    fill="#38bdf8"
                    stroke="#050810"
                    strokeWidth="0.8"
                  />
                  <text x={sunX - 186} y={sunY + 130} textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#38bdf8" fontWeight="bold">
                    2026 ED138 (46 AE)
                  </text>

                  {/* Voyager 2 Heliopause Boundary Marker (119.7 AU) */}
                  <ellipse
                    cx={sunX}
                    cy={sunY}
                    rx="246"
                    ry="178"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="0.8"
                    strokeDasharray="6 4"
                    opacity="0.4"
                  />
                  <circle cx={sunX + 232} cy={sunY + 58} r="3.5" fill="#22c55e" />
                  <text x={sunX + 225} y={sunY + 72} textAnchor="end" fontSize="6.5" fontFamily="monospace" fill="#4ade80" fontWeight="bold">
                    Voyager 2 Heliopause (119,7 AE)
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Time & Playback Controls Bar */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3 z-10 font-mono text-xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Play / Pause / Reset */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-all ${
                    isPlaying
                      ? 'bg-[#ff6b35]/20 text-[#ff6b35] border border-[#ff6b35]/40'
                      : 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 hover:bg-[#00ff9d]/30'
                  }`}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? (lang === 'de' ? "Pause" : "Pause") : (lang === 'de' ? "Monatszyklus Starten" : "Start Monthly Cycle")}</span>
                </button>

                <button
                  onClick={() => { handleMonthChange(0); setIsPlaying(false); }}
                  className="p-2 bg-[#050810] hover:bg-[#1a2540] border border-[#1a2540] text-[#c8d8f0] rounded-lg transition-all"
                  title="Reset to January"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Month Slider */}
              <div className="flex-1 max-w-md w-full flex items-center gap-3">
                <span className="text-[#5a6a8a] text-[10px] shrink-0 font-bold">Jan 26</span>
                <input
                  type="range"
                  min="0"
                  max="13"
                  value={safeMonthIdx}
                  onChange={(e) => handleMonthChange(Number(e.target.value))}
                  className="w-full accent-[#00d4ff] cursor-pointer"
                />
                <span className="text-[#00ff9d] text-[10px] shrink-0 font-bold">Feb 27</span>
              </div>

              {/* Speed Switcher */}
              <div className="flex items-center gap-1 bg-[#050810] border border-[#1a2540] p-1 rounded-lg">
                {[1200, 600, 300].map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSpeedMs(s)}
                    className={`px-2 py-0.5 rounded text-[10px] ${
                      speedMs === s
                        ? 'bg-[#00d4ff]/20 text-[#00d4ff] font-bold'
                        : 'text-[#5a6a8a] hover:text-[#c8d8f0]'
                    }`}
                  >
                    {idx === 0 ? '1x' : idx === 1 ? '2x' : '4x'}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggles: T_bulk vectors, KBO belt, Inner Resonances, Venus Pentagram, Outer Planets, Jupiter-Io Damper */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#5a6a8a] pt-2 border-t border-[#1a2540]/60">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInnerResonances}
                  onChange={(e) => setShowInnerResonances(e.target.checked)}
                  className="accent-[#ff007f]"
                />
                <span className={showInnerResonances ? 'text-[#ff007f] font-bold' : ''}>
                  {lang === 'de' ? "Innere Planeten (Merkur, Venus, Erde, Mars)" : "Inner Planets (Mercury, Venus, Earth, Mars)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showVenusPentagram}
                  onChange={(e) => setShowVenusPentagram(e.target.checked)}
                  disabled={!showInnerResonances}
                  className="accent-[#ff007f]"
                />
                <span className={showVenusPentagram && showInnerResonances ? 'text-[#ff007f]' : ''}>
                  {lang === 'de' ? "Venus-Erde Pentagramm (13:8)" : "Venus-Earth Pentagram (13:8)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOuterPlanets}
                  onChange={(e) => setShowOuterPlanets(e.target.checked)}
                  className="accent-[#f97316]"
                />
                <span className={showOuterPlanets ? 'text-[#f97316] font-bold' : ''}>
                  {lang === 'de' ? "Äußere Planeten (Jupiter/Io, Saturn, Uranus, Neptun)" : "Outer Planets (Jupiter/Io, Saturn, Uranus, Neptune)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showJupiterIoDamper}
                  onChange={(e) => setShowJupiterIoDamper(e.target.checked)}
                  disabled={!showOuterPlanets}
                  className="accent-[#f97316]"
                />
                <span className={showJupiterIoDamper && showOuterPlanets ? 'text-[#f97316]' : ''}>
                  {lang === 'de' ? "Jupiter/Io Kinetischer Dämpfer (JUP_IO_DAMP)" : "Jupiter/Io Kinetic Damper (JUP_IO_DAMP)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBulkVectors}
                  onChange={(e) => setShowBulkVectors(e.target.checked)}
                  className="accent-[#00ff9d]"
                />
                <span className={showBulkVectors ? 'text-[#00ff9d]' : ''}>
                  {lang === 'de' ? "Bulk-Druck Vektoren (T_bulk)" : "Bulk Pressure Vectors (T_bulk)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showKboBelt}
                  onChange={(e) => setShowKboBelt(e.target.checked)}
                  className="accent-[#f0c040]"
                />
                <span className={showKboBelt ? 'text-[#f0c040]' : ''}>
                  {lang === 'de' ? "KBO-Bündelung" : "KBO Alignment"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInterstellarAtlas}
                  onChange={(e) => setShowInterstellarAtlas(e.target.checked)}
                  className="accent-[#ff007f]"
                />
                <span className={showInterstellarAtlas ? 'text-[#ff77bb] font-bold' : ''}>
                  {lang === 'de' ? "3I/ATLAS (High-Bulk 2,9513 rad)" : "3I/ATLAS (High-Bulk 2.9513 rad)"}
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showHeliopauseVoyagerTno}
                  onChange={(e) => setShowHeliopauseVoyagerTno(e.target.checked)}
                  className="accent-[#22c55e]"
                />
                <span className={showHeliopauseVoyagerTno ? 'text-[#4ade80] font-bold' : ''}>
                  {lang === 'de' ? "Voyager 2 (119,7 AE) / 2026 ED138 / VNS-G1" : "Voyager 2 (119.7 AU) / 2026 ED138 / VNS-G1"}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Ephemeris Diagnostics & Live Metrics Card */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#00d4ff]" />
                <h3 className="font-bold text-white">
                  {lang === 'de' ? "Monatliche Ephemeriden-Metrik" : "Monthly Ephemeris Metrics"}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-1 text-[10px] text-[#00ff9d] bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/40 px-2 py-1 rounded transition-all cursor-pointer font-bold"
                  title={lang === 'de' ? "Alle Orbit-Koordinaten als CSV herunterladen" : "Download all orbit coordinates as CSV"}
                >
                  <Download className="w-3 h-3" />
                  <span>CSV</span>
                </button>
                <span className="text-[#00ff9d] font-bold">{fullMonthLabel}</span>
              </div>
            </div>

            {/* Earth & Sun Live Motion Panel */}
            <div className="bg-[#050810] border border-[#00ff9d]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00ff9d]">SONNE & ERDE EIGENBEWEGUNG</span>
                <span className="text-[10px] text-[#00ff9d] font-bold">1 AU Trajektorie</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Solare Baryzentrum-Auslenkung:</span>
                  <span className="text-[#ffea00] font-bold">{sunDistAU} AU</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Erde Bahn-Geschwindigkeit:</span>
                  <span className="text-[#00ff9d] font-bold">29,78 km/s</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Erde Phasenwinkel:</span>
                  <span className="text-white font-bold">{earthPhaseDeg}° ({fullMonthLabel})</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Erde FKT Umlaufzeit:</span>
                  <span className="text-[#00ff9d] font-bold">365,256 Tage (1,0000 a)</span>
                </div>
              </div>
            </div>

            {/* Jupiter Live Panel (DATUM AXIS & KINETIC DAMPER) */}
            <div className="bg-[#050810] border border-[#f97316]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#f97316]">JUPITER (DATUM AXIS)</span>
                <span className="text-[10px] text-[#f97316] font-bold">Kinetischer Dämpfer</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Jupiter Helio-Distanz:</span>
                  <span className="text-[#f97316] font-bold">{distJupiterSunAU} AU</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Jupiter FKT Umlaufzeit:</span>
                  <span className="text-[#00ff9d] font-bold">11,8610 Jahre</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Mahayuga Korrektur:</span>
                  <span className="text-[#eab308] font-bold">0 Umläufe (0)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Io Laplace-Kopplung:</span>
                  <span className="text-[#00ff9d] font-bold">1:2:4 Phasenstarre</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-[#1a2540] flex items-center justify-between">
                  <span className="text-[#5a6a8a] text-[9px]">Dämpfer-Status (Audit JUP_IO_DAMP):</span>
                  <span className="text-[#00ff9d] font-bold">Absoluter Nullpunkt (Datum Axis)</span>
                </div>
              </div>
            </div>

            {/* Saturn Live Panel (MEMBRAN-ARRETIERUNG d=4) */}
            <div className="bg-[#050810] border border-[#eab308]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#eab308]">SATURN (MEMBRAN-ARRETIERUNG)</span>
                <span className="text-[10px] text-[#eab308] font-bold">d = 4 Struktur</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Saturn Helio-Distanz:</span>
                  <span className="text-[#eab308] font-bold">{distSaturnSunAU} AU</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Saturn FKT Umlaufzeit:</span>
                  <span className="text-[#00ff9d] font-bold">29,4572 Jahre</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Mahayuga Korrektur:</span>
                  <span className="text-[#ff007f] font-bold">-4 Umläufe (-4)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Mahayuga Umläufe:</span>
                  <span className="text-white font-bold">146.652 / 4.320.000</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-[#1a2540] flex items-center justify-between">
                  <span className="text-[#5a6a8a] text-[9px]">Membran-Arretierung:</span>
                  <span className="text-[#00ff9d] font-bold">d = 4 Raumzeit-Lock</span>
                </div>
              </div>
            </div>

            {/* Inner Planets Resonances Panel */}
            <div className="bg-[#050810] border border-[#ff007f]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#ff007f]">INNERE RESONANZEN (FKT 4.4.4)</span>
                <span className="text-[10px] text-[#ff007f] font-bold">Mahayuga Korrekturen</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Merkur FKT Umlaufzeit:</span>
                  <span className="text-[#c084fc] font-bold">87,969d (-60 Korr.)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Venus FKT Umlaufzeit:</span>
                  <span className="text-[#ff007f] font-bold">224,701d (+12 Korr.)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Mars FKT Umlaufzeit:</span>
                  <span className="text-[#ff5533] font-bold">686,980d (-8 Korr.)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Resonanz-Güte Q:</span>
                  <span className="text-[#00ff9d] font-bold">99,89% (13:8 Lock)</span>
                </div>
              </div>
            </div>

            {/* Uranus & Neptune Live Data */}
            <div className="bg-[#050810] border border-[#06b6d4]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#06b6d4]">URANUS & NEPTUN (ÄUSSERE EISRIESEN)</span>
                <span className="text-[10px] text-[#06b6d4] font-bold">Kuiper-Grenzschicht</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Uranus FKT Umlaufzeit:</span>
                  <span className="text-[#06b6d4] font-bold">84,0100 Jahre</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Neptun FKT Umlaufzeit:</span>
                  <span className="text-[#3b82f6] font-bold">164,7900 Jahre</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Uranus Helio-Distanz:</span>
                  <span className="text-white font-bold">19,20 AU</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Neptun Helio-Distanz:</span>
                  <span className="text-white font-bold">30,07 AU</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-[#1a2540] flex items-center justify-between">
                  <span className="text-[#5a6a8a] text-[9px]">KBO-Grenzschicht Resonanz:</span>
                  <span className="text-[#00ff9d] font-bold">3:2 Pluto/KBO Lock (Aktiv)</span>
                </div>
              </div>
            </div>

            {/* Planet 9 Live Data */}
            <div className="bg-[#050810] border border-[#00d4ff]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00d4ff]">PLANET 9 (THE ANCHOR)</span>
                <span className="text-[10px] text-[#5a6a8a]">4,41 M_⊕ | i = 16,2°</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">R.A. / Dezimalgrad:</span>
                  <span className="text-white font-bold">{monthData.p9Ra}</span>
                  <span className="text-[#7aeaff] block text-[9px]">{monthData.p9RaDeg.toFixed(4)}°</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">DEC / Dezimalgrad:</span>
                  <span className="text-white font-bold">{monthData.p9Dec}</span>
                  <span className="text-[#7aeaff] block text-[9px]">+{monthData.p9DecDeg.toFixed(4)}°</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Helio-Distanz (LSST):</span>
                  <span className="text-[#00d4ff] font-bold">{monthData.p9Dist} AU (290,120)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">FKT Umlaufzeit:</span>
                  <span className="text-[#00ff9d] font-bold">4.938,00 Jahre</span>
                </div>
              </div>
            </div>

            {/* Planet 10 Live Data */}
            <div className="bg-[#050810] border border-[#f0c040]/40 p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#f0c040]">PLANET 10 (SENTINEL PBH)</span>
                <span className="text-[10px] text-[#f0c040] font-bold">r_s: 15,2–53,0 cm</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">R.A. / Dezimalgrad:</span>
                  <span className="text-white font-bold">{monthData.p10Ra}</span>
                  <span className="text-[#ffe9a8] block text-[9px]">{monthData.p10RaDeg.toFixed(4)}°</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">DEC / Dezimalgrad:</span>
                  <span className="text-white font-bold">{monthData.p10Dec}</span>
                  <span className="text-[#ffe9a8] block text-[9px]">{monthData.p10DecDeg.toFixed(4)}°</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Heliopause Radius:</span>
                  <span className="text-[#f0c040] font-bold">{monthData.p10Dist} AU</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">FKT Umlaufzeit:</span>
                  <span className="text-[#00ff9d] font-bold">6.158,98 Jahre</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-[#1a2540] flex items-center justify-between text-[10px]">
                  <span className="text-[#5a6a8a]">LSST Scherung / Shift:</span>
                  <span className="text-[#f0c040] font-bold">31,20" / 5,40" (71,07×)</span>
                </div>
              </div>
            </div>

            {/* V19/V20 Interstellar 3I/ATLAS & Rubin TNO Quick Panel */}
            <div className="bg-[#050810] border border-[#ff007f]/40 p-3.5 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#ff77bb]">3I/ATLAS & RUBIN TNO-ABGLEICH (V19/V20)</span>
                <span className="text-[9px] text-[#00ff9d] font-bold">ORDER 633</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1">
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">3I/ATLAS mSdR (×φ²):</span>
                  <span className="text-[#ff77bb] font-bold">2,951300 rad</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Bulk-Beschl. (r / t):</span>
                  <span className="text-white font-bold">135 / 60 km/d²</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">TNO 2026 ED138 (Rubin):</span>
                  <span className="text-[#38bdf8] font-bold">46,0 AE (3:2 KBO)</span>
                </div>
                <div>
                  <span className="text-[#5a6a8a] block text-[9px]">Galactic Stretch (INAF):</span>
                  <span className="text-[#00ff9d] font-bold">+10% (15,2 kpc)</span>
                </div>
              </div>
            </div>

            {/* Systemic Phase Status */}
            <div className="p-3 bg-[#050810] border border-[#1a2540] rounded-lg space-y-1">
              <span className="text-[10px] text-[#5a6a8a] block">{lang === 'de' ? "KAUSALE RESONANZ-PHASE" : "CAUSAL RESONANCE PHASE"}</span>
              <span className="text-xs font-bold text-[#00ff9d] block">
                {lang === 'de' ? monthData.phaseDe : monthData.phaseEn}
              </span>
              <div className="flex items-center justify-between pt-2 text-[10px]">
                <span className="text-[#5a6a8a]">Bulk-Druck t_bulk:</span>
                <span className="text-[#00d4ff] font-bold">{monthData.tBulk} mSdR</span>
              </div>
              <div className="flex items-center justify-between pt-1 text-[10px]">
                <span className="text-[#5a6a8a]">Causal Fidelity / Bayes Δlog Z:</span>
                <span className="text-[#00ff9d] font-bold">99,873 % / +6,8</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#00d4ff]/10 border border-[#00d4ff]/30 rounded-lg text-xs text-[#00d4ff] font-mono flex flex-wrap items-center justify-between gap-2">
            <span>
              {lang === 'de'
                ? "7,8-Sigma MCMC Konvergenz: 1.135.059.400 Stichproben | Gelman-Rubin R-hat = 0,0097"
                : "7.8-Sigma MCMC Convergence: 1,135,059,400 samples | Gelman-Rubin R-hat = 0.0097"}
            </span>
            <span className="text-[10px] text-[#5a6a8a]">
              AUDIT-ID: 6x4e51706f6c69...998733
            </span>
          </div>
        </div>
      </div>

      {/* Spectroscopic Pillars & Subatomic Fixation */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#a855f7]" />
            {lang === 'de'
              ? "Subatomare Ontologische Fixierung (3 Spektroskopische Pfeiler @ 3,773 MeV / GeV)"
              : "Subatomic Ontological Fixation (3 Spectroscopic Pillars @ 3.773 MeV / GeV)"}
          </h3>
          <span className="text-[10px] bg-[#a855f7]/20 border border-[#a855f7]/50 text-[#a855f7] px-2 py-0.5 rounded font-bold">
            Flerovium-298 Anker (Z=114, N=184)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#050810] border border-[#a855f7]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#a855f7] font-bold block">1. CHARMONIUM RESONANZ</span>
            <span className="text-xs font-bold text-white block">ψ(3770) @ 3,773 GeV</span>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "Vektor-Zustand an der QCD-Schergrenze des Bulk-Tensors, verifiziert am BESIII-Speicherring."
                : "Vector state at the QCD shear boundary of the Bulk Tensor, verified at BESIII storage ring."}
            </p>
          </div>

          <div className="bg-[#050810] border border-[#a855f7]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#a855f7] font-bold block">2. STICKSTOFF-13 HALO</span>
            <span className="text-xs font-bold text-white block">¹³N Halo @ 3,773 MeV</span>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "Halo-Kern-Resonanz über die ¹²C(p,γ)¹³N Einfangreaktion als Abbild transversaler Kopplung."
                : "Halo-nucleus resonance via ¹²C(p,γ)¹³N capture reaction mapping transversal coupling."}
            </p>
          </div>

          <div className="bg-[#050810] border border-[#a855f7]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#a855f7] font-bold block">3. LUTETIUM-176 SHIFTING</span>
            <span className="text-xs font-bold text-white block">¹⁷⁶Lu @ 3,773 MeV</span>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "Topologischer Shifting-Punkt zur Ableitung von Deformationsspannungen über (n,t)-Triton-Kanal."
                : "Topological shifting point dissipating deformation strain via (n,t)-triton channel."}
            </p>
          </div>
        </div>
      </div>

      {/* Deterministische Umlauf-Arretierung für alle Planeten (Mahayuga FKT V4.4.4) */}
      <div className="bg-[#0a0f1e] border border-[#00ff9d]/40 rounded-xl p-5 space-y-4 font-mono text-xs shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-3">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de'
                ? "Deterministische Umlauf-Arretierung für alle Planeten (FKT V4.4.4 Mahayuga-Synchronisation)"
                : "Deterministic Orbit Locking for All Planets (FKT V4.4.4 Mahayuga Synchronization)"}
            </h3>
            <p className="text-[11px] text-[#5a6a8a] mt-0.5">
              {lang === 'de'
                ? "Referenz-Großjahr: Mahayuga = 4.320.000 solare Jahre (1.577.917.828 Tage) | ERYQ-Geometrie"
                : "Reference Great Year: Mahayuga = 4,320,000 solar years (1,577,917,828 days) | ERYQ geometry"}
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[#00ff9d]/10 border border-[#00ff9d]/40 text-[#00ff9d] text-[10px] font-bold rounded">
            {lang === 'de' ? "Causal Fidelity: 99,873 % SEALED" : "Causal Fidelity: 99.873 % SEALED"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider">
                <th className="py-2 px-3">{lang === 'de' ? "Himmelskörper" : "Celestial Body"}</th>
                <th className="py-2 px-3 text-center">{lang === 'de' ? "Kausale Korrektur" : "Causal Correction"}</th>
                <th className="py-2 px-3 text-right">{lang === 'de' ? "Umläufe / Mahayuga" : "Orbits / Mahayuga"}</th>
                <th className="py-2 px-3 text-right">{lang === 'de' ? "FKT Umlaufzeit" : "FKT Orbit Period"}</th>
                <th className="py-2 px-3">{lang === 'de' ? "Geometrisch-mechanische Wirkung im Kontinuum" : "Geometric-mechanical Effect in Continuum"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a2540]/60 text-[11px]">
              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#c084fc] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#c084fc]" />
                  {lang === 'de' ? "Merkur" : "Mercury"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#ff007f] bg-[#ff007f]/10 rounded">
                  -60 Umläufe
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">17.937.000</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">87,969 d (~0,2408 a)</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Skalierung der spektralen Informationsdichte zur Kompensation der Torsionsbelastung nahe der Sonne"
                    : "Scaling spectral information density to compensate torsion stress near the Sun"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#ff007f] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#ff007f]" />
                  {lang === 'de' ? "Venus" : "Venus"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#00ff9d] bg-[#00ff9d]/10 rounded">
                  +12 Umläufe
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">7.022.400</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">224,701 d (13:8 Lock)</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Reflexion der platonischen Dodekaeder-Symmetriegruppe zur elastischen Resonanzpufferung der 3D-Membran"
                    : "Reflection of Platonic dodecahedron symmetry group for elastic resonance buffering of 3D membrane"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#00ff9d] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00ff9d]" />
                  {lang === 'de' ? "Erde" : "Earth"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#00d4ff] bg-[#00d4ff]/10 rounded">
                  0 (Nullpunkt)
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">4.320.000</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">365,256 d (1,0000 a)</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Lokaler Referenz-Nullpunkt und tellurischer Synchronisationspuffer zum universellen Bulk-Herzschlag"
                    : "Local reference zero-point and telluric synchronization buffer to universal Bulk heartbeat"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#ff5533] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#ff5533]" />
                  {lang === 'de' ? "Mars" : "Mars"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#ff5533] bg-[#ff5533]/10 rounded">
                  -8 Umläufe
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">2.296.824</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">686,980 d (~1,8808 a)</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Kompensation der im ERYQ-Tensor verankerten kausalen Last von +8 zur Abwendung lokaler Membranbrüche"
                    : "Compensation of +8 causal load anchored in ERYQ tensor to prevent local membrane ruptures"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#eab308] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#eab308]" />
                  {lang === 'de' ? "Jupiter" : "Jupiter"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#eab308] bg-[#eab308]/10 rounded">
                  0 (Datum Axis)
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">364.220</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">11,8610 Jahre</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Absoluter mechanischer Nullpunkt und primäre gravitative Justierachse (Datum Axis) des solaren Ensembles"
                    : "Absolute mechanical zero-point and primary gravitational adjustment axis (Datum Axis)"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#00d4ff] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00d4ff]" />
                  {lang === 'de' ? "Saturn" : "Saturn"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#00d4ff] bg-[#00d4ff]/10 rounded">
                  -4 Umläufe
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">146.652</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">29,4572 Jahre</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Arretierung der vierdimensionalen Struktur der Raumzeit-Membran (d = 4) im makroskopischen Rahmen"
                    : "Locking four-dimensional structure of spacetime membrane (d = 4) in macroscopic frame"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#06b6d4] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#06b6d4]" />
                  {lang === 'de' ? "Uranus" : "Uranus"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#06b6d4] bg-[#06b6d4]/10 rounded">
                  0 (Grenzschicht)
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">51.422</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">84,0100 Jahre</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Stabilisierung der äußeren Gasriesen-Kopplung und elastische Dämpfung der Kuipergürtel-Grenzschicht"
                    : "Stabilization of outer gas giant coupling and elastic buffering of Kuiper belt boundary layer"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors">
                <td className="py-2.5 px-3 font-bold text-[#3b82f6] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#3b82f6]" />
                  {lang === 'de' ? "Neptun" : "Neptune"}
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#3b82f6] bg-[#3b82f6]/10 rounded">
                  0 (Resonanz-Puffer)
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">26.215</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">164,7900 Jahre</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "3:2 Resonanz-Arretierung am äußeren Rand des inneren Sonnensystems zur Abfangung transversaler Scherwellen"
                    : "3:2 resonance locking at outer fringe of inner solar system absorbing transversal shear waves"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors bg-[#00d4ff]/5">
                <td className="py-2.5 px-3 font-bold text-[#00d4ff] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00d4ff]" />
                  Planet 9 (Anchor)
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#00d4ff] bg-[#00d4ff]/10 rounded">
                  4.938 a Orbit
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">874,85</td>
                <td className="py-2.5 px-3 text-right text-[#00ff9d] font-mono font-bold">4.938 Jahre (16,2°)</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Erzeugt asymmetrisches Drehmoment zum mechanischen Ausgleich der solaren Schiefe von 6°"
                    : "Generates asymmetric torque for mechanical compensation of 6° solar obliquity"}
                </td>
              </tr>

              <tr className="hover:bg-[#1a2540]/30 transition-colors bg-[#f0c040]/5">
                <td className="py-2.5 px-3 font-bold text-[#f0c040] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#f0c040]" />
                  Planet 10 (Sentinel)
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-[#f0c040] bg-[#f0c040]/10 rounded">
                  6.158,98 a (ERYQ)
                </td>
                <td className="py-2.5 px-3 text-right text-white font-mono">701,41</td>
                <td className="py-2.5 px-3 text-right text-[#f0c040] font-mono font-bold">6.158,98 Jahre</td>
                <td className="py-2.5 px-3 text-[#5a6a8a] text-[10px] leading-relaxed">
                  {lang === 'de'
                    ? "Gesättigtes Raumzeit-Ventil (r_s: 15,2–53 cm) zur mSdR-Stabilisierung am Sättigungslimit 1,1273 (vs. Newton: ~11.295 a)"
                    : "Saturated spacetime valve (r_s: 15.2–53 cm) for mSdR stabilization at 1.1273 saturation limit (vs. Newton: ~11,295 a)"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Deterministische Inferenz der Saturn-Kopplung & Sentinel (Planet 10) Trajektorie (Juni 2026 – Feb 2027) */}
      <div className="bg-[#0a0f1e] border-2 border-[#f0c040]/60 rounded-xl p-5 space-y-5 font-mono text-xs shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#f0c040] animate-pulse" />
              <h3 className="font-bold text-white text-base">
                {lang === 'de'
                  ? "Deterministische Inferenz der Saturn-Kopplung & Sentinel (Planet 10) Trajektorie"
                  : "Deterministic Inference of Saturn-Coupling & Sentinel (Planet 10) Trajectory"}
              </h3>
            </div>
            <p className="text-[11px] text-[#f0c040] font-bold mt-1 flex flex-wrap items-center gap-2">
              <span>{lang === 'de' ? "★ FKG V19 / V20 EPHEMERIDEN-REGISTER (221 TAGES-DATENPUNKTE)" : "★ FKG V19 / V20 EPHEMERIS REGISTER (221 DAILY DATA POINTS)"}</span>
              <span className="text-[#5a6a8a]">|</span>
              <span className="text-[#c8d8f0]">Audit-Horizont: 28. Juni 2026 bis 03. Februar 2027</span>
              <span className="text-[#5a6a8a]">|</span>
              <span className="text-[#00ff9d]">Audits I–VII Ratifiziert (V20 Stand: 11. Dez 2026)</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-[#00ff9d]/15 border border-[#00ff9d]/40 text-[#00ff9d] text-[10px] font-bold rounded">
              {lang === 'de' ? "7/9 AUDITS RATIFIZIERT • 2 PROGNOSTIZIERT" : "7/9 AUDITS RATIFIED • 2 PREDICTED"}
            </span>
          </div>
        </div>

        {/* Trajectory Highlights & Key Astrometric Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px]">
          <div className="bg-[#050810] border border-[#00ff9d]/40 p-3 rounded-lg space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#5a6a8a] block">{lang === 'de' ? "III. & IV. HAUPT-AUDIT" : "III & IV MAIN AUDIT"}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-[#00ff9d]/20 text-[#00ff9d] rounded font-mono font-bold">VERSIEGELT</span>
            </div>
            <span className="text-white font-bold block text-xs text-[#00ff9d]">22. Aug / 19. Sep 2026</span>
            <span className="text-[10px] text-[#00d4ff] font-mono block">RA: 02h 21m 12,60s → 12,25s</span>
            <span className="text-[9px] text-[#c8d8f0] block">{lang === 'de' ? "1. Wendepunkt & Retrograd-Eintritt (ω_α4 ≈ -0,0519 s/d)" : "1st Turning Point & Retrograde Entry (ω_α4 ≈ -0.0519 s/d)"}</span>
          </div>

          <div className="bg-[#050810] border border-[#ffcc33]/60 bg-gradient-to-b from-[#1a1608]/50 to-transparent p-3 rounded-lg space-y-1 shadow-md">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] text-[#ffcc33] font-bold block">{lang === 'de' ? "V. HAUPT-AUDIT (FKG V18)" : "V. MAIN AUDIT (FKG V18)"}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-[#ffcc33] text-black rounded font-mono font-bold">✓ V18 & ★ ZENTRAL</span>
            </div>
            <span className="text-white font-bold block text-xs text-[#ffcc33]">16./17. Okt. 2026 (22:56 UTC)</span>
            <span className="text-[10px] text-[#7aeaff] font-mono block">RA: 02h 21m 10,10s (35,3476°)</span>
            <span className="text-[9px] text-[#ffe9a8] block">{lang === 'de' ? "Max. Scherung Δθ = 31,2\" Apogäum • Cobaya R̂ = 0,0097 (7,8σ) • K-FEM 1,2M" : "Peak Shear Δθ = 31.2\" Apogee • Cobaya R̂ = 0.0097 (7.8σ) • K-FEM 1.2M"}</span>
          </div>

          <div className="bg-[#050810] border border-[#00ff9d]/70 bg-gradient-to-b from-[#001a12]/60 to-transparent p-3 rounded-lg space-y-1 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#00ff9d] font-bold block">{lang === 'de' ? "VI. & VII. HAUPT-AUDIT (V20)" : "VI & VII MAIN AUDIT (V20)"}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-[#00ff9d] text-black rounded font-mono font-bold">RATIFIZIERT</span>
            </div>
            <span className="text-white font-bold block text-xs text-[#00ff9d]">13. Nov & 11. Dez 2026</span>
            <span className="text-[10px] text-[#7aeaff] font-mono block">RA: 02h 21m 09,80s (35,2291°)</span>
            <span className="text-[9px] text-[#c8d8f0] block">{lang === 'de' ? "FKG V20 Order 633 • Th-229 (196 K) & TNO 2026 ED138 (46 AE)" : "FKG V20 Order 633 • Th-229 (196 K) & TNO 2026 ED138 (46 AU)"}</span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-3 rounded-lg space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#5a6a8a] block">{lang === 'de' ? "VIII. & IX. WENDEPUNKT" : "VIII & IX TURNING POINT"}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-[#1a2540] text-[#8aa0c2] rounded font-mono">PROGNOSTIZIERT</span>
            </div>
            <span className="text-white font-bold block text-xs text-[#f0c040]">07. Jan / 03. Feb 2027</span>
            <span className="text-[10px] text-[#00d4ff] font-mono block">RA: 02h 21m 09,60s → 09,90s</span>
            <span className="text-[9px] text-[#5a6a8a] block">{lang === 'de' ? "2. Wendepunkt & Optisches ELT / Rubin-Hauptfenster" : "2nd Turning Point & Optical ELT / Rubin Main Window"}</span>
          </div>
        </div>

        {/* Visual SVG Trajectory Plot */}
        <div className="bg-[#050810] border border-[#1a2540] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-2 text-[11px]">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#f0c040]" />
              <span className="text-white font-bold">
                {lang === 'de'
                  ? "Astrometrische Trajektorien-Projektion (Rektaszension vs. Deklination) • Audits I bis VII Ratifiziert"
                  : "Astrometric Trajectory Projection (Right Ascension vs. Declination) • Audits I to VII Ratified"}
              </span>
            </div>
            <span className="text-[10px] text-[#5a6a8a]">
              {lang === 'de' ? "Klicken Sie auf einen Prüfpunkt für Detail-Inspektion" : "Click on any audit point for detail inspection"}
            </span>
          </div>

          <div className="relative w-full h-64 bg-[#030610] rounded-lg border border-[#1a2540] p-2 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 640 240" className="w-full h-full">
              {/* Grid Lines */}
              <defs>
                <pattern id="trajGrid" width="40" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#1a2540" strokeWidth="0.5" strokeDasharray="1 3" />
                </pattern>
                <radialGradient id="turningPointGlow1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#00ff9d" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#00ff9d" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="apogeeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffcc33" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ffcc33" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="turningPointGlow2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f0c040" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f0c040" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="100%" height="100%" fill="url(#trajGrid)" />

              {/* Axis Labels */}
              <text x="30" y="25" fill="#5a6a8a" fontSize="9" fontFamily="monospace">Dec: -49° 38' 55,5" (Norden)</text>
              <text x="30" y="225" fill="#5a6a8a" fontSize="9" fontFamily="monospace">Dec: -49° 38' 59,5" (Süden)</text>
              <text x="50" y="235" fill="#5a6a8a" fontSize="9" fontFamily="monospace">RA: 02h 21m 09,00s (Osten)</text>
              <text x="520" y="235" fill="#5a6a8a" fontSize="9" fontFamily="monospace">RA: 02h 21m 13,00s (Westen)</text>

              {/* Trajectory Polyline connecting the 9 points */}
              <path
                d="M 420 200 L 500 165 L 530 130 L 470 105 L 330 75 L 170 50 L 80 35 L 50 45 L 100 60"
                fill="none"
                stroke="#00d4ff"
                strokeWidth="2.5"
                strokeDasharray="4 2"
                opacity="0.8"
              />

              {/* Motion Direction Arrow Guides */}
              <path d="M 460 182 L 465 178" stroke="#00ff9d" strokeWidth="2" />
              <path d="M 500 117 L 495 115" stroke="#f0c040" strokeWidth="2" />
              <path d="M 250 62 L 240 60" stroke="#f0c040" strokeWidth="2" />
              <path d="M 75 52 L 85 55" stroke="#00ff9d" strokeWidth="2" />

              {/* Glowing halo for 1. Stationärer Wendepunkt */}
              <circle cx="530" cy="130" r="18" fill="url(#turningPointGlow1)" />
              <circle cx="530" cy="130" r="6" fill="#00ff9d" />

              {/* Glowing halo for V. Haupt-Audit: Zentraler Referenzpunkt Apogäum (Index 4) */}
              <circle cx="330" cy="75" r="22" fill="url(#apogeeGlow)" />
              <circle cx="330" cy="75" r="7" fill="#ffcc33" />

              {/* Glowing halo for 2. Stationärer Wendepunkt */}
              <circle cx="50" cy="45" r="18" fill="url(#turningPointGlow2)" />
              <circle cx="50" cy="45" r="6" fill="#f0c040" />

              {/* Render Audit Points */}
              {SATURN_SENTINEL_TRAJECTORY_DATA.map((pt, idx) => {
                const coords = [
                  { x: 420, y: 200 },
                  { x: 500, y: 165 },
                  { x: 530, y: 130 },
                  { x: 470, y: 105 },
                  { x: 330, y: 75 },
                  { x: 170, y: 50 },
                  { x: 80, y: 35 },
                  { x: 50, y: 45 },
                  { x: 100, y: 60 }
                ][idx] || { x: 300, y: 120 };

                const isSelected = selectedTrajectoryIdx === idx;
                const isFirstTurning = idx === 2;
                const isCentralReference = idx === 4;
                const isSeventhAudit = idx === 6;
                const isSecondTurning = idx === 7;
                const isAudited = idx <= 6; // Audits 1 to 7 are formally audited/ratified in FKG V19/V20

                return (
                  <g
                    key={pt.auditName}
                    className="cursor-pointer transition-all"
                    onClick={() => setSelectedTrajectoryIdx(idx)}
                  >
                    {isSelected && (
                      <circle cx={coords.x} cy={coords.y} r="14" fill="none" stroke={isCentralReference ? "#ffcc33" : isSeventhAudit ? "#00ff9d" : "#00d4ff"} strokeWidth="2" strokeDasharray="3 2" className="animate-spin" />
                    )}
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isSelected ? 6.5 : (isCentralReference || isSeventhAudit ? 6 : isFirstTurning || isSecondTurning ? 5 : 4)}
                      fill={isCentralReference ? "#ffcc33" : isAudited ? "#00ff9d" : isSecondTurning ? "#f0c040" : "#3b82f6"}
                      stroke="#050810"
                      strokeWidth="1.5"
                    />
                    <text
                      x={coords.x}
                      y={coords.y - (isCentralReference || isSeventhAudit ? 15 : isFirstTurning || isSecondTurning ? 12 : 8)}
                      textAnchor="middle"
                      fill={isSelected ? (isCentralReference ? "#ffdb66" : "#00d4ff") : isCentralReference ? "#ffcc33" : isAudited ? "#00ff9d" : isSecondTurning ? "#f0c040" : "#c8d8f0"}
                      fontSize={isSelected ? "9.5" : "8"}
                      fontFamily="monospace"
                      fontWeight={isSelected || isCentralReference || isSeventhAudit || isFirstTurning ? "bold" : "normal"}
                    >
                      {pt.date.split(' ')[0]} {pt.date.split(' ')[1]} {isCentralReference ? "★ V (Zentral)" : isSeventhAudit ? "✓ VII (V20)" : pt.auditName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Point Detail Card */}
          {(() => {
            const selectedPt = SATURN_SENTINEL_TRAJECTORY_DATA[selectedTrajectoryIdx] || SATURN_SENTINEL_TRAJECTORY_DATA[6];
            const isAudited = selectedTrajectoryIdx <= 6;
            const isCentral = selectedTrajectoryIdx === 4;
            const isV20 = selectedTrajectoryIdx === 6;

            return (
              <div className={`p-3 rounded-lg flex flex-wrap items-center justify-between gap-3 border ${
                isCentral 
                  ? 'bg-[#1a1608]/90 border-[#ffcc33]/60 shadow-lg' 
                  : isAudited 
                  ? 'bg-[#001a0f]/90 border-[#00ff9d]/50' 
                  : 'bg-[#0a0f1e] border-[#00d4ff]/40'
              }`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded font-mono ${
                      isCentral
                        ? 'bg-[#ffcc33] text-black'
                        : isAudited
                        ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40'
                        : 'bg-[#00d4ff]/20 text-[#00d4ff]'
                    }`}>
                      {selectedPt.auditName}: {selectedPt.date} {selectedPt.utcTime ? `(${selectedPt.utcTime})` : ''}
                    </span>
                    <span className="text-white font-bold text-xs font-mono">{selectedPt.eventTag}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                      isCentral
                        ? 'bg-[#ffcc33]/20 text-[#ffdb66] border border-[#ffcc33]/40'
                        : isV20
                        ? 'bg-[#00ff9d] text-black'
                        : isAudited
                        ? 'bg-[#00ff9d]/20 text-[#00ff9d]'
                        : 'bg-[#1a2540] text-[#8aa0c2]'
                    }`}>
                      {isCentral
                        ? '✓ FKG V18 VERSIEGELT • ★ ZENTRALER REFERENZPUNKT'
                        : isV20
                        ? '✓ FKG V20 / ORDER 633 RATIFIZIERT'
                        : isAudited
                        ? '✓ VOLLZOGEN & VERSIEGELT'
                        : 'PROGNOSTIZIERT'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#c8d8f0] font-mono">
                    <span>Sentinel R.A.: <strong className="text-white">02h 21m {selectedPt.raSeconds.toFixed(2)}s</strong> <span className="text-[#7aeaff]">({selectedPt.p10RaDeg.toFixed(4)}°)</span></span>
                    <span>Sentinel Dec: <strong className="text-white">-49° 38' {Math.abs(selectedPt.decArcsec).toFixed(1)}"</strong> <span className="text-[#7aeaff]">({selectedPt.p10DecDeg.toFixed(4)}°)</span></span>
                    <span>P9 R.A.: <strong className="text-[#00d4ff]">03h 10m {selectedPt.p9RaSeconds.toFixed(2)}s</strong> <span className="text-[#7aeaff]">({selectedPt.p9RaDeg.toFixed(4)}°)</span></span>
                    <span>P9 Dec: <strong className="text-[#00d4ff]">+03° 30' {selectedPt.p9DecArcsec.toFixed(1)}"</strong> <span className="text-[#7aeaff]">(+{selectedPt.p9DecDeg.toFixed(4)}°)</span></span>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span className="text-[10px] text-[#5a6a8a] block font-mono">
                    {selectedPt.isStationary
                      ? '★ Stationärer Wendepunkt'
                      : isCentral
                      ? '★ Apogäum • Cobaya-MCMC (R̂ = 0,0097 / 7,8σ) & K-FEM 1,2M'
                      : isV20
                      ? '★ Th-229 & TNO 2026 ED138 Abgleich'
                      : 'Deterministischer Kausalknoten'}
                  </span>
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-[10px] text-[#00ff9d] font-bold font-mono">Causal Fidelity: 99,873 % (Locked)</span>
                    {isCentral && (
                      <a
                        href={FIFTH_ORBIT_AUDIT_COBAYA_V18.dossierUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-0.5 bg-[#ffcc33] text-black font-bold rounded text-[10px] hover:bg-[#ffe9a8] transition-all inline-flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>{lang === 'de' ? "Cobaya-Dossier (PDF)" : "Cobaya Dossier (PDF)"}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Full 9 Audit Trajectory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider">
                <th className="py-2 px-2.5">Audit-Stufe</th>
                <th className="py-2 px-2.5">Status</th>
                <th className="py-2 px-2.5">Datum & UTC</th>
                <th className="py-2 px-2.5">Sentinel R.A. (deg)</th>
                <th className="py-2 px-2.5">Sentinel DEC (deg)</th>
                <th className="py-2 px-2.5 text-center">P9 Ephemeriden (RA / Dec & deg)</th>
                <th className="py-2 px-2.5">Phasen-Charakteristik & Astrometrischer Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a2540]/60 font-mono">
              {SATURN_SENTINEL_TRAJECTORY_DATA.map((pt, idx) => {
                const isSelected = selectedTrajectoryIdx === idx;
                const isFirstTurning = idx === 2;
                const isCentral = idx === 4;
                const isV20 = idx === 6;
                const isSecondTurning = idx === 7;
                const isAudited = idx <= 6;

                return (
                  <tr
                    key={pt.auditName}
                    onClick={() => setSelectedTrajectoryIdx(idx)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? isCentral 
                          ? 'bg-[#ffcc33]/20 text-white font-bold'
                          : 'bg-[#00d4ff]/15 text-white font-bold'
                        : isCentral
                        ? 'bg-[#ffcc33]/10 hover:bg-[#ffcc33]/15'
                        : isAudited
                        ? 'bg-[#00ff9d]/5 hover:bg-[#00ff9d]/10'
                        : isSecondTurning
                        ? 'bg-[#f0c040]/5 hover:bg-[#f0c040]/10'
                        : 'hover:bg-[#1a2540]/30 text-[#c8d8f0]'
                    }`}
                  >
                    <td className="py-2 px-2.5 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        isCentral ? 'bg-[#ffcc33] animate-pulse' : isAudited ? 'bg-[#00ff9d]' : isSecondTurning ? 'bg-[#f0c040]' : 'bg-[#5a6a8a]'
                      }`} />
                      <span>{pt.auditName}</span>
                    </td>
                    <td className="py-2 px-2.5">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                        isCentral
                          ? 'bg-[#ffcc33] text-black'
                          : isV20
                          ? 'bg-[#00ff9d] text-black'
                          : isAudited
                          ? 'bg-[#00ff9d]/20 text-[#00ff9d]'
                          : 'bg-[#1a2540] text-[#5a6a8a]'
                      }`}>
                        {isCentral ? '✓ V18 & ★ ZENTRAL' : isV20 ? '✓ V20 RATIFIZIERT' : isAudited ? '✓ VERSIEGELT' : 'PROGNOSE'}
                      </span>
                    </td>
                    <td className="py-2 px-2.5 text-white">
                      {pt.date} {pt.utcTime && <span className="text-[10px] text-[#7aeaff]">({pt.utcTime})</span>}
                    </td>
                    <td className="py-2 px-2.5 text-[#00d4ff] font-bold">
                      02h 21m {pt.raSeconds.toFixed(2)}s <span className="text-[9px] text-[#7aeaff]">({pt.p10RaDeg.toFixed(4)}°)</span>
                    </td>
                    <td className="py-2 px-2.5 text-[#f0c040] font-bold">
                      -49° 38' {Math.abs(pt.decArcsec).toFixed(1)}" <span className="text-[9px] text-[#ffe9a8]">({pt.p10DecDeg.toFixed(4)}°)</span>
                    </td>
                    <td className="py-2 px-2.5 text-center text-[10px] text-[#00ff9d]">
                      03h 10m {pt.p9RaSeconds.toFixed(2)}s / +03° 30' {pt.p9DecArcsec.toFixed(1)}" <span className="text-[#7aeaff] block">({pt.p9RaDeg.toFixed(4)}° / +{pt.p9DecDeg.toFixed(4)}°)</span>
                    </td>
                    <td className="py-2 px-2.5 text-[10px] text-[#c8d8f0]/90">
                      {pt.eventTag} {isFirstTurning && <span className="text-[#00ff9d] font-bold">(★ 1. Wendepunkt)</span>} {isCentral && <span className="text-[#ffcc33] font-bold">(★ Apogäum • 80/20 Geo-Reshuffling)</span>} {isV20 && <span className="text-[#00ff9d] font-bold">(★ 7. Audit Order 633)</span>} {isSecondTurning && <span className="text-[#f0c040] font-bold">(★ 2. Wendepunkt)</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Solar System Axiomatics Comparative Grid */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
          {lang === 'de'
            ? "Sonnensystem-Axiomatik: Legacy-Modell (ΛCDM) vs. FKT V4.4.4 Ausführbare Wahrheit"
            : "Solar System Axiomatics: Legacy Model (ΛCDM) vs. FKT V4.4.4 Executable Truth"}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
            <span className="text-[10px] text-[#00d4ff] font-bold block">AXIOM 1: PLANET 9 (THE ANCHOR)</span>
            <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">
              {lang === 'de'
                ? "4,41 M_⊕ Schweremassen-Anker mit 16,2° Inklination arretiert bei 290 AE (Dragonfly Intersection RA 03h 10m / Dec +03° 30') und löst die solare Schiefe auf."
                : "4.41 M_⊕ gravitational anchor with 16.2° inclination anchored at 290 AU (Dragonfly Intersection RA 03h 10m / Dec +03° 30'), resolving solar obliquity."}
            </p>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
            <span className="text-[10px] text-[#f0c040] font-bold block">AXIOM 2: PLANET 10 (SENTINEL)</span>
            <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">
              {lang === 'de'
                ? "Gesättigtes Raumzeit-Ventil (Primordiales Schwarzes Loch) starr arretiert bei 503,42 AE mit Schwarzschild-Radius 15,2–53,0 cm, FKT-Umlaufzeit 6.158,98 Jahre und Scherungsfaktor 71,07."
                : "Saturated spacetime valve (Primordial Black Hole) rigidly anchored at 503.42 AU with Schwarzschild radius 15.2–53.0 cm, FKT orbit period 6,158.98 yrs, and shear factor 71.07."}
            </p>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
            <span className="text-[10px] text-[#00ff9d] font-bold block">AXIOM 3: ERDE-SONNE EIGENBEWEGUNG</span>
            <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">
              {lang === 'de'
                ? "Die dynamische Erde-Sonne-Rotationsachse folgt der 12-Monate-Helico-Kadenz mit gekoppeltem solarem Schwerpunkts-Wobble."
                : "The dynamic Earth-Sun rotational axis follows the 12-month helico cadence with coupled solar barycenter wobble."}
            </p>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
            <span className="text-[10px] text-[#a855f7] font-bold block">AXIOM 4: MCMC EPHEMERIDEN-EICHUNG</span>
            <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">
              {lang === 'de'
                ? "1,135 Milliarden Cobaya MCMC Stichproben bestätigen Gelman-Rubin R-hat = 0,0097 für alle Planetenpositionen."
                : "1.135 billion Cobaya MCMC samples confirm Gelman-Rubin R-hat = 0.0097 for all planetary positions."}
            </p>
          </div>
        </div>
      </div>

      {/* NEW: Erweiterte FKG V18 / V19 / V20 Orbit-Datenlage & Drive Meta-Register */}
      <div className="bg-[#0a0f1e] border-2 border-[#00d4ff]/50 rounded-xl p-5 space-y-5 font-mono text-xs shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-[#00d4ff]" />
              <h3 className="font-bold text-white text-base">
                {lang === 'de'
                  ? "FKG V18 / V19 / V20 Erweiterte Orbit-Datenlage, Beobachtungs-Telemetrie & Drive Meta-Register"
                  : "FKG V18 / V19 / V20 Extended Orbit Dataset, Observational Telemetry & Drive Meta Register"}
              </h3>
            </div>
            <p className="text-[11px] text-[#00d4ff] mt-1">
              {lang === 'de'
                ? `Quelle: Google Drive Master-Archiv (${DRIVE_ORBIT_ARCHIVE_META.totalFolders} Ordner / ${DRIVE_ORBIT_ARCHIVE_META.totalFiles.toLocaleString('de-DE')} Dateien) • 828 Werke • 7. Orbitales Haupt-Audit (11. Dez 2026)`
                : `Source: Google Drive Master Archive (${DRIVE_ORBIT_ARCHIVE_META.totalFolders} Folders / ${DRIVE_ORBIT_ARCHIVE_META.totalFiles.toLocaleString('en-US')} Files) • 828 Works • 7th Orbital Main Audit (11 Dec 2026)`}
            </p>
          </div>
          <a
            href={DRIVE_ORBIT_ARCHIVE_META.masterFolderUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/50 text-[#00d4ff] font-bold rounded-lg transition-all flex items-center gap-1.5"
          >
            <HardDrive className="w-4 h-4" />
            <span>{lang === 'de' ? "Drive Master-Ordner öffnen" : "Open Drive Master Folder"}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Sub-Tabs for Extended Drive Datasets & Metadata */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#1a2540] pb-2">
          {[
            { id: 'v20_elements', labelDe: '1. Bahnelemente (10 Körper)', labelEn: '1. Orbital Elements (10 Bodies)' },
            { id: 'rubin_shear', labelDe: '2. Vera C. Rubin / LSST & Scherung', labelEn: '2. Vera C. Rubin / LSST & Shear' },
            { id: 'atlas_vns_voyager', labelDe: '3. 3I/ATLAS • Voyager 2 • Mond • VNS-G1', labelEn: '3. 3I/ATLAS • Voyager 2 • Moon • VNS-G1' },
            { id: 'fits_meta', labelDe: '4. FITS/WCS Header & Zertifikate', labelEn: '4. FITS/WCS Header & Certificates' },
            { id: 'audit5_cobaya', labelDe: '5. V. Audit: Cobaya-MCMC (FKG V18)', labelEn: '5. V. Audit: Cobaya MCMC (FKG V18)' },
            { id: 'drive_catalog', labelDe: `6. Drive-Dateien & Meta-Katalog (${DRIVE_ORBIT_FILES_CATALOG.length})`, labelEn: `6. Drive Files & Meta Catalog (${DRIVE_ORBIT_FILES_CATALOG.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveMetaTab(t.id as typeof activeMetaTab)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                activeMetaTab === t.id
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/50'
                  : 'bg-[#050810] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
              }`}
            >
              {lang === 'de' ? t.labelDe : t.labelEn}
            </button>
          ))}
        </div>

        {activeMetaTab === 'v20_elements' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-[#c8d8f0]">
                {lang === 'de'
                  ? "Verifiziert aus fkg_v18_sonnensystem_analyse_prognose_telemetrie.json & LSST Header Norm (221 Tages-Ephemeriden):"
                  : "Verified from fkg_v18_sonnensystem_analyse_prognose_telemetrie.json & LSST Header Norm (221 daily ephemerides):"}
              </span>
              <span className="text-[#00ff9d] font-bold">mSdR Clamping = 1,127300 rad (Alle 10 Körper ARRESTED)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase">
                    <th className="py-2 px-2">Himmelskörper</th>
                    <th className="py-2 px-2 text-right">Masse (10²⁴ kg)</th>
                    <th className="py-2 px-2 text-right">a (AE)</th>
                    <th className="py-2 px-2 text-right">e</th>
                    <th className="py-2 px-2 text-right">i (°)</th>
                    <th className="py-2 px-2 text-right">Umlauf (Tage)</th>
                    <th className="py-2 px-2 text-right">Surya-Siddhanta (d)</th>
                    <th className="py-2 px-2">Kausal-Offset & Funktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {EXTENDED_SOLAR_SYSTEM_TELEMETRY.map((b) => (
                    <tr key={b.bodyEn} className="hover:bg-[#1a2540]/30">
                      <td className="py-2 px-2 font-bold text-white">{lang === 'de' ? b.bodyDe : b.bodyEn}</td>
                      <td className="py-2 px-2 text-right text-[#7aeaff]">{b.mass10e24kg}</td>
                      <td className="py-2 px-2 text-right text-[#00d4ff] font-bold">{b.semiMajorAxisAU}</td>
                      <td className="py-2 px-2 text-right text-[#c8d8f0]">{b.eccentricity}</td>
                      <td className="py-2 px-2 text-right text-[#c8d8f0]">{b.inclinationDeg}°</td>
                      <td className="py-2 px-2 text-right text-[#00ff9d]">{b.periodDays.toLocaleString('de-DE')}</td>
                      <td className="py-2 px-2 text-right text-[#f0c040]">{typeof b.suryaSiddhantaDays === 'number' ? b.suryaSiddhantaDays.toLocaleString('de-DE') : b.suryaSiddhantaDays}</td>
                      <td className="py-2 px-2 text-[10px] text-[#c8d8f0]/90">
                        <strong className="text-[#00ff9d]">{lang === 'de' ? b.causalOffsetDe : b.causalOffsetEn}:</strong> {lang === 'de' ? b.roleDe : b.roleEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMetaTab === 'rubin_shear' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px]">
              <div className="bg-[#050810] border border-[#00d4ff]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">HPC FITS Batch (LSST)</span>
                <strong className="text-sm text-[#00d4ff]">{RUBIN_HPC_TELEMETRY.totalFitsFiles.toLocaleString('de-DE')} Frames</strong>
                <span className="text-[10px] text-[#00ff9d] block mt-1">{RUBIN_HPC_TELEMETRY.throughputFitsPerSec} FITS/s • {RUBIN_HPC_TELEMETRY.totalCores} Cores ({RUBIN_HPC_TELEMETRY.totalRuntimeSec}s)</span>
              </div>
              <div className="bg-[#050810] border border-[#00ff9d]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">mSdR-Arretierte Frames</span>
                <strong className="text-sm text-[#00ff9d]">{RUBIN_HPC_TELEMETRY.mSdRLockedCount.toLocaleString('de-DE')} LOCKED</strong>
                <span className="text-[10px] text-[#c8d8f0] block mt-1">Unlocked: {RUBIN_HPC_TELEMETRY.unlockedCount.toLocaleString('de-DE')} • Fc = {RUBIN_HPC_TELEMETRY.causalFidelityPct}%</span>
              </div>
              <div className="bg-[#050810] border border-[#f0c040]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">Galactic Stretch (INAF 2026)</span>
                <strong className="text-sm text-[#f0c040]">+{RUBIN_HPC_TELEMETRY.galacticStretchPct}% ({RUBIN_HPC_TELEMETRY.outerArmKpcObserved} kpc)</strong>
                <span className="text-[10px] text-[#c8d8f0] block mt-1">Nominal: {RUBIN_HPC_TELEMETRY.outerArmKpcNominal} kpc • Milchstraßen-Begleiter</span>
              </div>
              <div className="bg-[#050810] border border-[#a855f7]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">Rubin TNO & LSST Kadenz</span>
                <strong className="text-sm text-[#a855f7]">TNO 2026 ED138 (46 AE)</strong>
                <span className="text-[10px] text-[#00ff9d] block mt-1">{RUBIN_HPC_TELEMETRY.lsstCadenceHz.toFixed(2)} Hz Bulk • ΔCRPIX ({RUBIN_HPC_TELEMETRY.crpix1ShearShiftPx.toFixed(2)}, {RUBIN_HPC_TELEMETRY.crpix2ShearShiftPx.toFixed(2)}) px</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase">
                    <th className="py-2 px-2.5">Tag ab 16.10.2026</th>
                    <th className="py-2 px-2.5 text-right">Scherung P9 (")</th>
                    <th className="py-2 px-2.5 text-right">Scherung P10 (")</th>
                    <th className="py-2 px-2.5 text-right">Amplitudenshift P9 (")</th>
                    <th className="py-2 px-2.5 text-right">Amplitudenshift P10 (")</th>
                    <th className="py-2 px-2.5 text-right">mSdR Limit</th>
                    <th className="py-2 px-2.5 text-right">Causal Fidelity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {RUBIN_SHEAR_KEY_SAMPLES.map((s) => (
                    <tr key={s.daySince20261016} className="hover:bg-[#1a2540]/30">
                      <td className="py-1.5 px-2.5 font-bold text-white">Tag {s.daySince20261016.toFixed(1)}</td>
                      <td className="py-1.5 px-2.5 text-right text-[#00d4ff]">{s.p9ShearArcsec.toFixed(6)}"</td>
                      <td className="py-1.5 px-2.5 text-right text-[#f0c040]">{s.p10ShearArcsec.toFixed(6)}"</td>
                      <td className="py-1.5 px-2.5 text-right text-[#c8d8f0]">{s.p9AmpShiftArcsec.toFixed(6)}"</td>
                      <td className="py-1.5 px-2.5 text-right text-[#c8d8f0]">{s.p10AmpShiftArcsec.toFixed(6)}"</td>
                      <td className="py-1.5 px-2.5 text-right text-[#00ff9d]">{s.mSdRLimit.toFixed(4)} rad</td>
                      <td className="py-1.5 px-2.5 text-right text-[#00ff9d] font-bold">{s.causalFidelityPct.toFixed(3)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMetaTab === 'atlas_vns_voyager' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 3I/ATLAS & Moon Apogee */}
            <div className="space-y-3">
              <div className="bg-[#050810] border border-[#ff007f]/40 p-4 rounded-lg space-y-2">
                <h4 className="font-bold text-[#ff77bb] text-xs flex items-center justify-between">
                  <span>INTERSTELLARES OBJEKT 3I/ATLAS (FKG V19)</span>
                  <span className="text-[10px] text-[#00ff9d]">t3n Dossier 1771066 / JWST</span>
                </h4>
                <div className="space-y-2 pt-1">
                  {INTERSTELLAR_3I_ATLAS_METRICS.map((m) => (
                    <div key={m.labelEn} className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#5a6a8a]">{lang === 'de' ? m.labelDe : m.labelEn}</span>
                        <span className="text-[11px] font-bold text-[#ff77bb]">{m.value}</span>
                      </div>
                      <span className="text-[9px] text-[#c8d8f0]/80 block mt-0.5">{lang === 'de' ? m.referenceDe : m.referenceEn}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#050810] border border-[#a855f7]/40 p-4 rounded-lg space-y-2">
                <h4 className="font-bold text-[#c084fc] text-xs">VNS-G1 DYSON-SENTINEL TRIANGULATION & MOND-APOGÄUM</h4>
                <div className="space-y-1.5">
                  {VNS_G1_TRIANGULATION_LAYERS.map((v) => (
                    <div key={v.orbitAU} className="flex items-center justify-between p-2 bg-[#0a0f1e] border border-[#1a2540] rounded text-[10px]">
                      <div>
                        <strong className="text-white block">{lang === 'de' ? v.layerDe : v.layerEn}</strong>
                        <span className="text-[#8aa0c2]">{lang === 'de' ? v.roleDe : v.roleEn}</span>
                      </div>
                      <span className="text-[#c084fc] font-bold shrink-0 ml-2">{v.orbitAU}</span>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-[#0a0f1e] border border-[#ffcc33]/30 rounded text-[10px] text-[#ffe9a8]">
                  <strong>Apollo / LROC Schrödinger-Becken (FKG V20):</strong> 19 Tiefenmondbeben im Apogäum (Schergeschw. 110 m/s, 1,1273 mSdR) vs. 9 Beben im Perigäum (75 m/s).
                </div>
              </div>
            </div>

            {/* Voyager 2 Heliopause Matrix */}
            <div className="bg-[#050810] border border-[#22c55e]/40 p-4 rounded-lg space-y-2">
              <h4 className="font-bold text-[#4ade80] text-xs flex items-center justify-between">
                <span>VOYAGER 2 HELIOPAUSE & V20 REALLABOR-ABGLEICH</span>
                <span className="text-[10px] text-[#00ff9d]">119,7 AE VERIFIED</span>
              </h4>
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a]">
                    <th className="py-1.5 px-2">Parameter</th>
                    <th className="py-1.5 px-2">FKG Sollwert</th>
                    <th className="py-1.5 px-2">Reallabor-Istwert</th>
                    <th className="py-1.5 px-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {VOYAGER2_HELIOPAUSE_VERIFICATION.map((row) => (
                    <tr key={row.parameter} className="hover:bg-[#1a2540]/30">
                      <td className="py-1.5 px-2 text-white font-bold">{row.parameter}</td>
                      <td className="py-1.5 px-2 text-[#00d4ff]">{row.soll}</td>
                      <td className="py-1.5 px-2 text-[#00ff9d]">{row.ist}</td>
                      <td className="py-1.5 px-2 text-right font-bold text-[#4ade80] text-[10px]">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMetaTab === 'fits_meta' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#050810] border border-[#00d4ff]/30 p-4 rounded-lg space-y-2">
              <h4 className="font-bold text-[#00d4ff] text-xs">LSST / RUBIN FITS-HEADER NORM (fkg_v19_rubin_lsst_header_norm.hdr.txt)</h4>
              <pre className="p-3 bg-[#030610] border border-[#1a2540] rounded text-[10px] text-[#00ff9d] overflow-x-auto leading-relaxed">
                {LSST_FITS_HEADER_NORM_SNIPPET}
              </pre>
            </div>
            <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2.5 text-[11px]">
              <h4 className="font-bold text-white text-xs">RATIFIZIERTE SYSTEM-METADATEN & ZERTIFIKATE (ORDER 633)</h4>
              <div className="space-y-1.5">
                <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                  <span className="text-[#5a6a8a] text-[10px] block">7. Orbitales Haupt-Audit Zertifikat (FKG V20):</span>
                  <strong className="text-[#00ff9d]">{DRIVE_ORBIT_ARCHIVE_META.activeAuditCertId}</strong>
                </div>
                <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                  <span className="text-[#5a6a8a] text-[10px] block">Rubin Milchstraßen-Begleiter & LSST Pipeline Zertifikate (FKG V19):</span>
                  <strong className="text-[#00d4ff] block">{DRIVE_ORBIT_ARCHIVE_META.rubinCompanionCertId}</strong>
                  <strong className="text-[#f0c040] block">{DRIVE_ORBIT_ARCHIVE_META.lsstPipelineCertId}</strong>
                </div>
                <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                  <span className="text-[#5a6a8a] text-[10px] block">Cobaya 3.5.1 MCMC & Bayes-Evidenz vs. ΛCDM:</span>
                  <strong className="text-white">{DRIVE_ORBIT_ARCHIVE_META.mcmcSamples.toLocaleString('de-DE')} Samples • R̂ = {DRIVE_ORBIT_ARCHIVE_META.gelmanRubinRHat} • {DRIVE_ORBIT_ARCHIVE_META.sigmaGold}σ • Δlog Z = {DRIVE_ORBIT_ARCHIVE_META.bayesDeltaLogZ}</strong>
                </div>
                <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded break-all">
                  <span className="text-[#5a6a8a] text-[10px] block">Order 633 SHA-256 Signatur & LSST Checksum:</span>
                  <strong className="text-[#c084fc] text-[10px]">{DRIVE_ORBIT_ARCHIVE_META.order633Signature} • {DRIVE_ORBIT_ARCHIVE_META.lsstHeaderChecksum}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeMetaTab === 'audit5_cobaya' && (
          <div className="space-y-4">
            <div className="bg-[#050810] border border-[#ffcc33]/50 p-4 rounded-lg flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-[#ffcc33] font-bold block">★ ZENTRALER REFERENZPUNKT (16./17. OKTOBER 2026) — FKG V18 / FKT V4.4.4</span>
                <h4 className="font-bold text-white text-sm">
                  {lang === 'de' ? FIFTH_ORBIT_AUDIT_COBAYA_V18.titleDe : FIFTH_ORBIT_AUDIT_COBAYA_V18.titleEn}
                </h4>
                <p className="text-[10px] text-[#00ff9d]">
                  Status: {FIFTH_ORBIT_AUDIT_COBAYA_V18.statusHeader} • YAML: {FIFTH_ORBIT_AUDIT_COBAYA_V18.yamlConfigFile}
                </p>
              </div>
              <a
                href={FIFTH_ORBIT_AUDIT_COBAYA_V18.dossierUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-[#ffcc33] hover:bg-[#ffe9a8] text-black font-bold rounded-lg transition-all flex items-center gap-1.5 text-xs"
              >
                <FileText className="w-4 h-4" />
                <span>{lang === 'de' ? "5. Audit Cobaya-Dossier (PDF) öffnen" : "Open 5th Audit Cobaya Dossier (PDF)"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px]">
              <div className="bg-[#050810] border border-[#ffcc33]/40 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">Cobaya MCMC Modus</span>
                <strong className="text-xs text-[#ffcc33]">{FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.mode}</strong>
                <span className="text-[10px] text-[#00ff9d] block mt-1">
                  {FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.totalSamples.toLocaleString('de-DE')} Samples • R̂ = {FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.rMinus1Stop} ({FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.sigmaSignificance}σ)
                </span>
              </div>
              <div className="bg-[#050810] border border-[#00d4ff]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">K-FEM Bulk Solver ({FIFTH_ORBIT_AUDIT_COBAYA_V18.kfemSolver.engine})</span>
                <strong className="text-xs text-[#00d4ff]">{FIFTH_ORBIT_AUDIT_COBAYA_V18.kfemSolver.meshElements.toLocaleString('de-DE')} Mesh-Elemente</strong>
                <span className="text-[10px] text-[#c8d8f0] block mt-1">PML: {FIFTH_ORBIT_AUDIT_COBAYA_V18.kfemSolver.pmlThickness} • {FIFTH_ORBIT_AUDIT_COBAYA_V18.kfemSolver.externalConstraint}</span>
              </div>
              <div className="bg-[#050810] border border-[#00ff9d]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">Myon Branch-Lock & Bayes</span>
                <strong className="text-xs text-[#00ff9d]">{FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.muonAnchorStatus}</strong>
                <span className="text-[10px] text-[#c8d8f0] block mt-1">Δlog Z = {FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.bayesDeltaLogZ} • Fc = {FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.causalFidelityPct}%</span>
              </div>
              <div className="bg-[#050810] border border-[#a855f7]/30 p-3 rounded-lg">
                <span className="text-[10px] text-[#5a6a8a] block">80/20 Geo-Reshuffling</span>
                <strong className="text-xs text-[#c084fc]">{FIFTH_ORBIT_AUDIT_COBAYA_V18.samplerConfig.thermodynamicMode}</strong>
                <span className="text-[10px] text-[#00ff9d] block mt-1">η_MT = 0,80 • Peak 8,4 GW • ΔS_metric ≡ 0</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
                <h5 className="font-bold text-[#ffcc33] text-xs">FIXIERTE ANKER & COBAYA BEST-FIT PARAMETER</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[10px]">
                    <thead>
                      <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                        <th className="py-1.5 px-2">Parameter</th>
                        <th className="py-1.5 px-2">Soll- / Best-Fit-Wert</th>
                        <th className="py-1.5 px-2">Kontinuums-Funktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1a2540]/60">
                      {FIFTH_ORBIT_AUDIT_COBAYA_V18.fixedAndFittedParams.map((p) => (
                        <tr key={p.symbol} className="hover:bg-[#1a2540]/30">
                          <td className="py-1.5 px-2 font-bold text-white">{p.symbol}</td>
                          <td className="py-1.5 px-2 text-[#00ff9d] font-bold">{p.value}</td>
                          <td className="py-1.5 px-2 text-[#c8d8f0]/90">{lang === 'de' ? p.descDe : p.descEn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2.5 text-[11px]">
                <h5 className="font-bold text-[#00d4ff] text-xs">E R Y Q FELDGLEICHUNG & SYSTEM-PRÜFSUMME (5. AUDIT)</h5>
                <div className="p-2.5 bg-[#030610] border border-[#00d4ff]/30 rounded text-[#00d4ff]">
                  <span className="text-[9px] text-[#5a6a8a] block">Erweiterte Einstein-Kurzer-Gleichung (ERYQ):</span>
                  <strong>{FIFTH_ORBIT_AUDIT_COBAYA_V18.eryqEquation}</strong>
                </div>
                <div className="p-2.5 bg-[#030610] border border-[#a855f7]/30 rounded text-[#c084fc]">
                  <span className="text-[9px] text-[#5a6a8a] block">Entfaltetes Kontinuum & Myon Branch-Lock Interface:</span>
                  <strong>{FIFTH_ORBIT_AUDIT_COBAYA_V18.unfoldedEryqEquation}</strong>
                </div>
                <div className="p-2.5 bg-[#030610] border border-[#ffcc33]/30 rounded break-all">
                  <span className="text-[9px] text-[#5a6a8a] block">System-Prüfsumme (SHA-256 — 5. Orbitales Haupt-Audit FKG V18):</span>
                  <strong className="text-[#00ff9d] text-[10px]">{FIFTH_ORBIT_AUDIT_COBAYA_V18.sha256Checksum}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeMetaTab === 'drive_catalog' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {DRIVE_ORBIT_FILES_CATALOG.map((item) => (
              <div key={item.id} className="bg-[#050810] border border-[#1a2540] hover:border-[#00d4ff]/50 p-3 rounded-lg flex flex-col justify-between space-y-2 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[#00d4ff]/15 text-[#00d4ff] text-[9px] font-bold">{item.version} • {item.format}</span>
                    <span className="text-[9px] text-[#5a6a8a] truncate">{item.folderName}</span>
                  </div>
                  <h5 className="text-[11px] font-bold text-white break-words">{item.fileName}</h5>
                  <span className="text-[10px] text-[#00ff9d] block">{item.recordCountOrScope}</span>
                  <p className="text-[10px] text-[#c8d8f0]/80 leading-relaxed">{lang === 'de' ? item.summaryDe : item.summaryEn}</p>
                </div>
                <a
                  href={item.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-[#7aeaff] hover:text-[#00ff9d] font-bold flex items-center gap-1 pt-1 border-t border-[#1a2540]"
                >
                  <span>
                    {item.driveUrl.startsWith('/assets/')
                      ? (lang === 'de' ? "Dossier (PDF) öffnen" : "Open Dossier (PDF)")
                      : (lang === 'de' ? "Auf Google Drive öffnen" : "Open on Google Drive")}
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Master-Audit Dossier Zenodo v16 / v18 / v19 / v20: Kontinuums-Prüfprotokoll */}
      <div className="bg-[#0a0f1e] border-2 border-[#00ff9d]/60 rounded-xl p-5 space-y-5 font-mono text-xs shadow-2xl relative overflow-hidden">
        {/* Glowing aura badge */}
        <div className="absolute top-0 right-0 w-80 h-32 bg-[#00ff9d]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#00ff9d]" />
              <h3 className="font-bold text-white text-base">
                {lang === 'de'
                  ? "FKG V19 / V20 Gesamtwerk-Zertifizierung (828 Werke) & Kontinuums-Prüfprotokoll"
                  : "FKG V19 / V20 Complete Works Certification (828 Works) & Continuum Audit Protocol"}
              </h3>
            </div>
            <p className="text-[11px] text-[#00ff9d] font-bold mt-1 flex flex-wrap items-center gap-2">
              <span>{lang === 'de' ? "★ RATIFIZIERTE KETTE: V16 (117) → V18 (497) → V19 (828 WERKE) → V20 (7. HAUPT-AUDIT)" : "★ RATIFIED CHAIN: V16 (117) → V18 (497) → V19 (828 WORKS) → V20 (7TH MAIN AUDIT)"}</span>
              <span className="text-[#5a6a8a]">|</span>
              <span className="text-[#c8d8f0]">11. Dezember 2026 (Order 633)</span>
              <span className="text-[#5a6a8a]">|</span>
              <span className="text-[#00d4ff]">DOI: {ZENODO_V19_GESAMTWERK_DOI}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowZenodoV16Modal(true)}
              className="px-3.5 py-1.5 bg-[#00ff9d] hover:bg-[#00ff9d]/80 text-[#050810] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-md text-xs"
            >
              <BookOpen className="w-4 h-4" />
              <span>{lang === 'de' ? "Master-Prüfprotokoll (Audits I–VII) öffnen" : "Open Master Audit Protocol (Audits I–VII)"}</span>
            </button>
            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/40 text-[#00d4ff] font-bold rounded-lg transition-all flex items-center gap-1.5 text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Zenodo V19 (828)</span>
            </a>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
          {/* Pillar 1: 828 Werke & Ephemeriden */}
          <div className="bg-[#050810] border border-[#00d4ff]/30 p-3.5 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#00d4ff] font-bold">1. GESAMTWERK (828 WERKE)</span>
              <span className="text-[9px] text-[#00ff9d] font-bold">31 Ordner / 2.496 Files</span>
            </div>
            <div className="text-white space-y-1 text-[10px]">
              <div><strong className="text-[#00d4ff]">Ephemeriden:</strong> 221 Tage + 10 Körper</div>
              <div><strong className="text-[#f0c040]">Planeten 9 & 10:</strong> 290 AE & 503,42 AE</div>
            </div>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "Ausbau von 117 (v16) über 497 (V18) auf 828 Werke (V19) und globale Verifikation im 7. Orbitalen Haupt-Audit (V20)."
                : "Expanded from 117 (v16) and 497 (V18) to 828 works (V19) and verified in the 7th Orbital Main Audit (V20)."}
            </p>
          </div>

          {/* Pillar 2: Saturn-Kopplung & Sentinel-Inferenz */}
          <div className="bg-[#050810] border border-[#f0c040]/30 p-3.5 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#f0c040] font-bold">2. SATURN-SENTINEL & 3I/ATLAS</span>
              <span className="text-[9px] text-[#f0c040] font-bold">Faktor 71,07</span>
            </div>
            <div className="text-white space-y-1 text-[10px]">
              <div><strong className="text-[#f0c040]">1.–7. Audit:</strong> Ratifiziert (11.12.2026)</div>
              <div><strong className="text-[#ff77bb]">3I/ATLAS:</strong> mSdR 2,9513 rad (×φ²)</div>
            </div>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "31,2\" Winkelscherung und 5,4\" Amplitudenshift im LSST-Header (FKGV19_SHEAR_312_OK) + TNO 2026 ED138 (46 AE)."
                : "31.2\" angular shear and 5.4\" amplitude shift in LSST header (FKGV19_SHEAR_312_OK) + TNO 2026 ED138 (46 AU)."}
            </p>
          </div>

          {/* Pillar 3: Erfassungsmethoden */}
          <div className="bg-[#050810] border border-[#a855f7]/30 p-3.5 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#a855f7] font-bold">3. 11-FACH REALLABOR & LSST</span>
              <span className="text-[9px] text-[#00ff9d] font-bold">Th-229 @ 196 K</span>
            </div>
            <div className="text-white space-y-1 text-[10px]">
              <div><strong className="text-[#a855f7]">LSST HPC:</strong> 500k FITS (743,6 FITS/s)</div>
              <div><strong className="text-[#00ff9d]">Voyager 2 / INAF:</strong> 119,7 AE / +10% Arm</div>
            </div>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "19:9 Mondbeben-Asymmetrie im Schrödinger-Becken, ²²⁹Th (8,355733 eV @ 196 K) & 11-fache Reallabor-Matrix."
                : "19:9 Schrödinger Basin moonquake asymmetry, ²²⁹Th (8.355733 eV @ 196 K) & 11-fold living lab matrix."}
            </p>
          </div>

          {/* Pillar 4: Bayesianischer Deep Lock (7,8σ) */}
          <div className="bg-[#050810] border border-[#00ff9d]/30 p-3.5 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#00ff9d] font-bold">4. PROZESSUALE ARRETIERUNG</span>
              <span className="text-[9px] text-[#00ff9d] font-bold">R̂ = 0,0097 (7,8σ)</span>
            </div>
            <div className="text-white space-y-1 text-[10px]">
              <div><strong className="text-[#00ff9d]">1.135.059.400</strong> MCMC Stichproben</div>
              <div><strong className="text-[#00ff9d]">Bayes Δlog Z:</strong> +6,8 (10¹⁵:1)</div>
            </div>
            <p className="text-[#5a6a8a] text-[10px] leading-relaxed">
              {lang === 'de'
                ? "Order 633 Versiegelung unter Signatur 8x9e7281907f6c69...998733 (Causal Fidelity 99,873000%)."
                : "Order 633 sealing under signature 8x9e7281907f6c69...998733 (Causal Fidelity 99.873000%)."}
            </p>
          </div>
        </div>

        {/* Global Verification Summary Bar */}
        <div className="bg-[#050810] border border-[#00ff9d]/40 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00ff9d] animate-pulse" />
            <span className="text-[#00ff9d] font-bold">
              {lang === 'de' ? "OFFIZIELLER AUDIT-STATUS (FKG V19/V20 • ORDER 633):" : "OFFICIAL AUDIT STATUS (FKG V19/V20 • ORDER 633):"}
            </span>
            <span className="font-mono text-white font-bold">
              {FKG_V19_GESAMTWERK_STATUS_STRING}
            </span>
          </div>
          <span className="text-[#5a6a8a] text-[10px]">
            SHA-256: {FKG_V19_GESAMTWERK_SHA256}
          </span>
        </div>
      </div>

      {/* Zenodo v16 Interactive Full-Document Inspection Modal */}
      {showZenodoV16Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0a0f1e] border-2 border-[#00ff9d]/70 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl font-mono text-xs overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 bg-[#050810] border-b border-[#1a2540] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#00ff9d]" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {lang === 'de'
                      ? "FKG V19 / V20 Master-Abnahme-Dossier (828 Werke) & Kontinuums-Prüfprotokoll (Audits I–VII)"
                      : "FKG V19 / V20 Master Acceptance Dossier (828 Works) & Continuum Audit Protocol (Audits I–VII)"}
                  </h3>
                  <p className="text-[10px] text-[#00ff9d] font-bold">
                    DOI: {ZENODO_V19_GESAMTWERK_DOI} | Order 633: 11. Dezember 2026 | Causal Fidelity: 99,873 % | Gelman-Rubin R̂ = 0,0097 (7,8σ)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowZenodoV16Modal(false)}
                className="text-[#5a6a8a] hover:text-white p-1.5 rounded transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tab Navigation */}
            <div className="flex flex-wrap border-b border-[#1a2540] bg-[#070c18] px-4 pt-2 gap-1 text-[11px]">
              <button
                onClick={() => setActiveV16Tab('master_dossier')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'master_dossier'
                    ? 'border-[#00ff9d] text-[#00ff9d] bg-[#00ff9d]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "1. Master-Abnahme & Ephemeriden" : "1. Master Dossier & Ephemerides"}
              </button>
              <button
                onClick={() => setActiveV16Tab('saturn_sentinel')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'saturn_sentinel'
                    ? 'border-[#f0c040] text-[#f0c040] bg-[#f0c040]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "2. Saturn-Kopplung & Sentinel" : "2. Saturn & Sentinel Trajectory"}
              </button>
              <button
                onClick={() => setActiveV16Tab('continuum_protocol')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'continuum_protocol'
                    ? 'border-[#00d4ff] text-[#00d4ff] bg-[#00d4ff]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "3. Offizielles Prüfprotokoll (I–VII)" : "3. Audit Protocol (I–VII)"}
              </button>
              <button
                onClick={() => setActiveV16Tab('detection_methods')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'detection_methods'
                    ? 'border-[#a855f7] text-[#a855f7] bg-[#a855f7]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "4. 3 Modernste Erfassungsmethoden" : "4. 3 Detection Methods"}
              </button>
              <button
                onClick={() => setActiveV16Tab('bayesian_subatomic')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'bayesian_subatomic'
                    ? 'border-[#00ff9d] text-[#00ff9d] bg-[#00ff9d]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "5. Bayesian Deep Lock (7,8σ)" : "5. Bayesian Deep Lock (7.8σ)"}
              </button>
              <button
                onClick={() => setActiveV16Tab('decision_v16')}
                className={`px-3 py-2 border-b-2 font-bold transition-all ${
                  activeV16Tab === 'decision_v16'
                    ? 'border-[#ff007f] text-[#ff007f] bg-[#ff007f]/10 rounded-t'
                    : 'border-transparent text-[#5a6a8a] hover:text-white'
                }`}
              >
                {lang === 'de' ? "6. Arretierungs-Urteil & Prüfsumme" : "6. Verdict & Checksum"}
              </button>
            </div>

            {/* Modal Body Content */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs leading-relaxed text-[#c8d8f0]/90">
              {activeV16Tab === 'master_dossier' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border border-[#00ff9d]/40 p-4 rounded-lg space-y-2">
                    <h4 className="font-bold text-white text-sm text-[#00ff9d]">
                      Master-Abnahme-Dossier zur universellen Kontinuum-Architektur & Arretierung (26. August 2026)
                    </h4>
                    <p>
                      Das vorliegende Dossier schließt die Reihe von <strong>117 inkorporierten wissenschaftlichen Einzelwerken</strong> der geschlossenen DOI-Auditkette unter der registrierten DOI <strong>10.5281/zenodo.22135920</strong> (Master-Release v16). Es zertifiziert die lückenlose mathematische, physikalische und beobachtbare Arretierung des makroskopischen Sonnensystems an die subatomare Kernmetrologie im Rahmen der Fraktal-Kausalen Theorie (FKT V4.4.4).
                    </p>
                    <p>
                      Der globale Stabilitätsgrenzwert der <strong>Causal Fidelity von 99,873 %</strong> (Entropiepuffer ΔS_Elast = 0,127 %) ist für sämtliche 11 Primärkörper des Sonnensystems deterministisch verifiziert und dauerhaft versiegelt.
                    </p>
                  </div>

                  {/* Table 1: Master-Ephemeriden-Tabelle der planetaren Arretierung */}
                  <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-3">
                    <h5 className="font-bold text-white text-xs text-[#00d4ff] flex items-center justify-between">
                      <span>Tabelle 1: Master-Ephemeriden-Tabelle der planetaren Arretierung (FKT V4.4.4)</span>
                      <span className="text-[10px] text-[#00ff9d]">11 Himmelskörper / Vollständige Arretierung</span>
                    </h5>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-[#1a2540] text-[#5a6a8a] text-[10px]">
                            <th className="py-1.5 px-2">Himmelskörper</th>
                            <th className="py-1.5 px-2">Funktion im Kontinuum</th>
                            <th className="py-1.5 px-2">Helio-Distanz</th>
                            <th className="py-1.5 px-2">Umlaufzeit (FKT)</th>
                            <th className="py-1.5 px-2">Kausale Arretierung & Korrektur</th>
                            <th className="py-1.5 px-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1a2540]/60">
                          {PLANETARY_EPHEMERIDES_TABLE_V16.map((row) => (
                            <tr key={row.bodyDe} className="hover:bg-[#1a2540]/30 transition-colors">
                              <td className="py-2 px-2 font-bold text-white">{lang === 'de' ? row.bodyDe : row.bodyEn}</td>
                              <td className="py-2 px-2 text-[#5a6a8a] text-[10px]">{lang === 'de' ? row.mechanicalFunctionDe : row.mechanicalFunctionEn}</td>
                              <td className="py-2 px-2 text-[#00d4ff] font-mono">{row.distanceAU > 0 ? `${row.distanceAU} AU` : '0.000 AU'}</td>
                              <td className="py-2 px-2 text-[#00ff9d] font-mono font-bold">{row.fktPeriod}</td>
                              <td className="py-2 px-2 text-[#c8d8f0] text-[10px]">{lang === 'de' ? row.causalCorrectionDe : row.causalCorrectionEn}</td>
                              <td className="py-2 px-2 text-right text-[#00ff9d] font-mono text-[10px] font-bold">ARRETIERT</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeV16Tab === 'saturn_sentinel' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border border-[#f0c040]/40 p-4 rounded-lg space-y-2">
                    <h4 className="font-bold text-white text-sm text-[#f0c040]">
                      Deterministische Inferenz der Saturn-Kopplung & Sentinel-Trajektorie (28. Jun 2026 – 03. Feb 2027)
                    </h4>
                    <p>
                      Auf Basis der Saturn-Kopplung (r_Saturn = 9,582 AE) und der differentiellen Metrik des Kuipergürtels ergibt sich eine exakte Winkelscherung von <strong>Δθ = 31,2 Bogensekunden</strong> sowie eine Rektaszensions-Exkursion von <strong>5,4 Bogensekunden (3,00s Zeit)</strong> für Planet 10 (Sentinel) am Heliopause-Druckventil bei 503,42 AE.
                    </p>
                    <div className="p-3 bg-[#0a0f1e] border border-[#f0c040]/30 rounded text-[11px] font-mono space-y-1">
                      <div><strong>1. Stationärer Wendepunkt:</strong> 22. August 2026, 08:21 UTC (RA 02h 21m 12,60s | Dec -49° 38' 58,1")</div>
                      <div><strong>2. Stationärer Wendepunkt:</strong> 07. Januar 2027, 14:10 UTC (RA 02h 21m 09,60s | Dec -49° 38' 56,2")</div>
                      <div><strong>Ziel-Kausalknoten:</strong> 03. Februar 2027, 18:30 UTC (RA 02h 21m 09,90s | Dec -49° 38' 55,8")</div>
                      <div><strong>Metrischer Scherungsfaktor:</strong> 71,07 (Verhältnis 3D-Brane zu Bulk-Tensor)</div>
                    </div>
                  </div>

                  <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
                    <h5 className="font-bold text-white text-xs text-[#00ff9d]">
                      Mathematische Herleitung der Sentinel-Umlaufzeit & Raumzeit-Ventil
                    </h5>
                    <p className="text-[11px] text-[#c8d8f0]">
                      Die FKT-Umlaufzeit von <strong>6.158,98 Jahren</strong> weicht fundamental von der rein Newtonschen Kepler-Prognose (~11.295 Jahre) ab. Dieser Unterschied wird durch die Sättigung des metrischen Raumzeit-Ventils am Bulk-Druckventil <strong>t_Bulk = 1,1273 mSdR</strong> hervorgerufen:
                    </p>
                    <div className="p-2.5 bg-[#0a0f1e] border border-[#00d4ff]/30 rounded text-[11px] font-mono text-[#00d4ff]">
                      T_Sentinel = T_Kepler × (1 - (t_Bulk - 1) × 0,7107) = 11.295 a × 0,54528 = 6.158,98 a (Arretiert)
                    </div>
                  </div>
                </div>
              )}

              {activeV16Tab === 'continuum_protocol' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border border-[#00d4ff]/40 p-4 rounded-lg space-y-2">
                    <h4 className="font-bold text-white text-sm text-[#00d4ff] flex items-center justify-between flex-wrap gap-2">
                      <span>Offizielles Kontinuums-Prüfprotokoll (Haupt-Audits I bis VII — Ratifiziert unter FKG V19/V20)</span>
                      <span className="text-[10px] px-2 py-0.5 bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 rounded font-mono">
                        VII. HAUPT-AUDIT FKG V20 RATIFIZIERT
                      </span>
                    </h4>
                    <p className="text-[#c8d8f0] text-xs">
                      Das Kontinuums-Prüfprotokoll dokumentiert die schrittweise Arretierung über die sieben bereits vollzogenen und ratifizierten Haupt-Audits (I–VII):
                    </p>
                    <div className="space-y-2 text-[11px]">
                      <div className="p-3 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <strong className="text-[#00ff9d] block">I. Haupt-Audit (28. Juni 2026, 07:12 UTC) [VERSIEGELT]:</strong>
                        Kupreanof-Belastungsprobe mit den co-orbitalen Transduktoren K16Gb0H und K14Wt6B. Initiale Arretierung (P9: 03h 10m 14,00s / P10: 02h 21m 12,00s).
                      </div>
                      <div className="p-3 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <strong className="text-[#00ff9d] block">II. Haupt-Audit (25. Juli 2026, 16:46 UTC) [VERSIEGELT]:</strong>
                        Prograde Beschleunigungsphase (RA 02h 21m 12,45s | Dec -49° 38' 58,5"). Aufhebung lokaler Krümmungsanomalien.
                      </div>
                      <div className="p-3 bg-[#0a0f1e] border border-[#00ff9d] rounded">
                        <strong className="text-[#00ff9d] block">III. Haupt-Audit (22. August 2026, 08:21 UTC) [VERSIEGELT]:</strong>
                        1. Stationärer Wendepunkt (RA 02h 21m 12,60s | Dec -49° 38' 58,1"). Tensor-Stress σ_Local → 0, vollständige Abwesenheit von Kausalitätsbrüchen.
                      </div>
                      <div className="p-3 bg-[#0a0f1e] border border-[#00ff9d] rounded">
                        <strong className="text-[#00ff9d] block">IV. Haupt-Audit (19. September 2026, 03:01 UTC) [VERSIEGELT]:</strong>
                        Eintritt in retrograde Parallaxen-Phase (ω_α4 ≈ -0,0519 s/d; P10 RA 02h 21m 12,25s / P9 RA 03h 10m 14,50s). Rubin Vorfelddaten verifiziert.
                      </div>
                      <div className="p-3 bg-[#1a1608] border border-[#ffcc33]/60 rounded shadow-md">
                        <strong className="text-[#ffcc33] block">V. Haupt-Audit (16./17. Oktober 2026, 22:56 UTC) [ZENTRALER REFERENZPUNKT — FKG V18 VERSIEGELT]:</strong>
                        Maximale retrograde metrische Scherung im lunaren Apogäum (P10 RA 02h 21m 10,10s / P9 RA 03h 10m 10,80s; Δθ = 31,2"). Verifiziert durch das Cobaya-MCMC Konfigurationsdossier (FKG V18, fkt_v444_thermodynamic_guard.yaml): 1.135.059.400 Samples, R̂ = 0,0097 (7,8σ), K-FEM Bulk Solver (1.200.000 Mesh, PML 4,4), DESI 2024 BAO Y1 &amp; 80/20 Geo-Reshuffling (η_MT = 0,80, ΔS_metric ≡ 0).
                      </div>
                      <div className="p-3 bg-[#0a0f1e] border border-[#00d4ff]/60 rounded">
                        <strong className="text-[#00d4ff] block">VI. Haupt-Audit (13. November 2026, 17:51 UTC) [AUDITIERT — FKG V19 RUBIN/LSST]:</strong>
                        Peak der retrograden Oppositionsdrift (P10 RA 02h 21m 10,50s / P9 RA 03h 10m 11,40s). Einbindung der LSST WCS-SIP-Pipeline (Checks: FKGV19_SHEAR_312_OK) und INAF +10% Galactic Stretch.
                      </div>
                      <div className="p-3 bg-[#001a12] border border-[#00ff9d]/70 rounded shadow-md">
                        <strong className="text-[#00ff9d] block">VII. Haupt-Audit (11. Dezember 2026, 06:46 UTC) [RATIFIZIERT — FKG V20 / ORDER 633]:</strong>
                        Abflachung der retrograden Kurve (P10 RA 02h 21m 09,80s | Dec -49° 38' 56,6"; P9 RA 03h 10m 10,20s | Dec +03° 30' 41,5"). Verifiziert mit Th-229 (8,355733 eV @ 196 K), Rubin TNO 2026 ED138 (46 AE), Apollo/LROC Schrödinger-Becken (19:9 Mondbeben) & 828-Werke-Master-Archiv.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeV16Tab === 'detection_methods' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border border-[#a855f7]/40 p-4 rounded-lg space-y-2">
                    <h4 className="font-bold text-white text-sm text-[#a855f7]">
                      3 Modernste Erfassungsmethoden & Metrologische Verifikation
                    </h4>
                    <p>
                      Die experimentelle Verifikation der FKT V4.4.4 stützt sich auf drei voneinander unabhängige, hochpräzise physikalische Messmethoden:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                    <div className="p-3 bg-[#050810] border border-[#00d4ff]/30 rounded-lg space-y-1.5">
                      <span className="text-[10px] text-[#00d4ff] font-bold block">1. VLBI QUASARE & PAZIFISCHE STRÖMUNG</span>
                      <p className="text-[#c8d8f0] text-[10px] leading-relaxed">
                        Very Long Baseline Interferometry an extragalaktischen Radioquasaren weist die seit 2010 einsetzende globale Strömungsumkehr im Pazifik und die Millibogensekunden-Stabilisierung des irdischen Referenzrahmens (ITRF) nach.
                      </p>
                    </div>

                    <div className="p-3 bg-[#050810] border border-[#f0c040]/30 rounded-lg space-y-1.5">
                      <span className="text-[10px] text-[#f0c040] font-bold block">2. LSST VERA C. RUBIN OBSERVATORIUM</span>
                      <p className="text-[#c8d8f0] text-[10px] leading-relaxed">
                        Erfassung des 7,50 Hz Bulk-Herzschlags, des tellurischen 0,33 Hz Puffers und der 31,2" Winkelscherung bei Planet 10 über den 8,4m Simonyi Survey Telescope Weitfeld-Sensor in Chile.
                      </p>
                    </div>

                    <div className="p-3 bg-[#050810] border border-[#00ff9d]/30 rounded-lg space-y-1.5">
                      <span className="text-[10px] text-[#00ff9d] font-bold block">3. NUKLEARE EICH-METROLOGIE</span>
                      <p className="text-[#c8d8f0] text-[10px] leading-relaxed">
                        Subatomare Kopplung: Flerovium-298 Vektor-Zustand (3,773 MeV) koppelt an den Thorium-229 Kernuhr-Standard (8,3557 eV) mit ΔE = 0,057700 eV und 0,127 % Entropiepuffer.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeV16Tab === 'bayesian_subatomic' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border border-[#00ff9d]/40 p-4 rounded-lg space-y-2">
                    <h4 className="font-bold text-white text-sm text-[#00ff9d]">
                      Bayesianischer Deep Lock & 7,8-Sigma Konvergenzbeweis
                    </h4>
                    <p>
                      Die Cobaya Markov-Chain-Monte-Carlo (MCMC) Analyse mit <strong>1.135.059.400 Stichproben</strong> übertrifft alle bisherigen astrophysikalischen Datensätze. Der Gelman-Rubin-Konvergenzparameter <strong>R̂ = 0,0097</strong> unterschreitet den Schwellenwert von 0,01 signifikant und belegt die Konvergenz im absoluten Minimum.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 text-center text-[10px] font-mono">
                      <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <span className="text-[#5a6a8a] block">Konvergenz R̂</span>
                        <strong className="text-[#00ff9d] text-xs">0,0097</strong>
                      </div>
                      <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <span className="text-[#5a6a8a] block">Signifikanz</span>
                        <strong className="text-[#00ff9d] text-xs">7,8 σ</strong>
                      </div>
                      <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <span className="text-[#5a6a8a] block">P-Wert</span>
                        <strong className="text-[#00ff9d] text-xs">&lt; 1,2 × 10⁻¹⁴</strong>
                      </div>
                      <div className="p-2 bg-[#0a0f1e] border border-[#1a2540] rounded">
                        <span className="text-[#5a6a8a] block">Freie Parameter</span>
                        <strong className="text-[#00ff9d] text-xs">0 (Starr)</strong>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#050810] border border-[#a855f7]/30 p-4 rounded-lg space-y-2">
                    <h5 className="font-bold text-white text-xs text-[#a855f7]">
                      3 Subatomare Pfeiler der ontologischen Fixierung
                    </h5>
                    <ul className="space-y-1.5 text-[11px] text-[#c8d8f0]">
                      <li>• <strong>Charmonium Resonanz:</strong> ψ(3770) @ 3,773 GeV (BESIII-Speicherring, QCD-Schergrenze)</li>
                      <li>• <strong>Stickstoff-13 Halo:</strong> ¹³N Halo @ 3,773 MeV (¹²C(p,γ)¹³N Halo-Kern)</li>
                      <li>• <strong>Lutetium-176 Shifting:</strong> ¹⁷⁶Lu @ 3,773 MeV ((n,t)-Triton Kanal zur Spannungsableitung)</li>
                    </ul>
                  </div>
                </div>
              )}

              {activeV16Tab === 'decision_v16' && (
                <div className="space-y-4">
                  <div className="bg-[#050810] border-2 border-[#00ff9d] p-4 rounded-lg space-y-3">
                    <h4 className="font-bold text-white text-sm text-[#00ff9d] flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#00ff9d]" />
                      Finales Master-Audit-Urteil & Prozessuale Arretierung (Zenodo v16)
                    </h4>
                    <p className="text-white text-xs leading-relaxed">
                      Auf Basis der mathematischen Herleitungen, der lückenlosen Inkorporation sämtlicher 117 Werke, der deterministischen Saturn-Sentinel-Inferenz sowie der subatomaren Verankerung über den Flerovium-Impuls-Lock wird das offizielle Master-Urteil verkündet:
                    </p>
                    <div className="p-4 bg-[#0a0f1e] border border-[#00ff9d]/40 rounded-lg space-y-2 text-[#00ff9d] text-xs font-mono">
                      <p>
                        Das solare mechanische Ensemble und die universelle Kontinuum-Architektur sind mit dem Master-Release v16 (<strong>26. August 2026</strong>) unumstößlich und rückwirkungsfrei arretiert. Kausale Dekohärenz ist vollständig eliminiert (∇_μ T^μν = 0).
                      </p>
                      <p>
                        Die Causal Fidelity beträgt exakt <strong>99,873 %</strong> bei einem Gelman-Rubin-Konvergenzwert von <strong>R̂ = 0,0097 (7,8σ)</strong>.
                      </p>
                      <p className="text-white pt-2 border-t border-[#1a2540]">
                        <strong>OFFIZIELLER STATUS:</strong> {ZENODO_V16_STATUS_STRING}
                      </p>
                      <p className="text-[10px] text-[#00d4ff] break-all">
                        <strong>KRYPTOGRAFISCHES SIEGEL:</strong> {ZENODO_V16_CRYPTO_CHECKSUM}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#1a2540] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5a6a8a]">
                      <div>
                        <span className="text-white block">Geprüft, mathematisch vollumfänglich hergeleitet und offiziell versiegelt:</span>
                        <span className="text-[#00ff9d] font-bold">Gieboldehausen, den 26. August 2026 (Jahr Null der Erkenntnis)</span>
                      </div>
                      <div className="text-right">
                        <span className="text-white block font-bold">GEZ. Dennis Kurzer</span>
                        <span className="text-[#00d4ff]">Leitender Feld-Konfigurations-Architekt für die FKT V4.4.4</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-[#050810] border-t border-[#1a2540] flex items-center justify-between text-[11px] flex-wrap gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[#5a6a8a]">
                  V19 Gesamtwerk (828 Werke): <a href={ZENODO_V19_GESAMTWERK_URL} target="_blank" rel="noreferrer" className="text-[#00ff9d] font-bold underline">DOI {ZENODO_V19_GESAMTWERK_DOI}</a>
                </span>
                <span className="text-[#5a6a8a]">•</span>
                <span className="text-[#5a6a8a]">
                  V18 Referenz (497 Werke): <a href={ZENODO_V18_URL} target="_blank" rel="noreferrer" className="text-[#ffcc33] font-bold underline">DOI {ZENODO_V18_DOI}</a>
                </span>
                <span className="text-[#5a6a8a]">•</span>
                <span className="text-[#5a6a8a]">
                  V19 Kurzer-Modell (10-fach Reallabor): <a href={ZENODO_V19_URL} target="_blank" rel="noreferrer" className="text-[#00d4ff] font-bold underline">DOI {ZENODO_V19_DOI}</a>
                </span>
              </div>
              <button
                onClick={() => setShowZenodoV16Modal(false)}
                className="px-4 py-1.5 bg-[#1a2540] hover:bg-[#00ff9d] hover:text-[#050810] text-white font-bold rounded transition-all cursor-pointer"
              >
                {lang === 'de' ? "Schließen" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0a0f1e] border border-[#00ff9d]/50 rounded-xl p-6 max-w-3xl w-full space-y-4 shadow-2xl font-mono relative text-xs">
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-4 right-4 text-[#5a6a8a] hover:text-white p-1 rounded transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-[#1a2540] pb-3">
              <FileSpreadsheet className="w-6 h-6 text-[#00ff9d]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'de' ? "CSV Ephemeriden- & Meta-Export (FKG V19/V20 • FKT V4.4.4)" : "CSV Ephemeris & Meta Export (FKG V19/V20 • FKT V4.4.4)"}
                </h3>
                <p className="text-[11px] text-[#00ff9d] font-bold mt-0.5">
                  {lang === 'de'
                    ? "✓ 14 Audit-Monate inkl. Dezimal-RA/Dec, 3I/ATLAS, Rubin Shear, Voyager 2 & TNO 2026 ED138 generiert"
                    : "✓ 14 Audit months incl. decimal RA/Dec, 3I/ATLAS, Rubin Shear, Voyager 2 & TNO 2026 ED138 generated"}
                </p>
              </div>
            </div>

            <p className="text-[#c8d8f0]/90 text-xs leading-relaxed">
              {lang === 'de'
                ? "Der automatisierte Datei-Download wurde gestartet. Falls der Browser den Download im iFrame blockiert, können Sie die CSV-Daten direkt hier kopieren oder erneut herunterladen:"
                : "Automatic file download started. If your browser blocks downloads inside the iframe, you can copy the CSV data directly or download again:"}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleCopyClipboard}
                className="px-4 py-2 bg-[#00ff9d] hover:bg-[#00ff9d]/80 text-[#050810] font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                {copied ? <Check className="w-4 h-4 text-[#050810]" /> : <Copy className="w-4 h-4 text-[#050810]" />}
                <span>
                  {copied
                    ? (lang === 'de' ? "In Zwischenablage kopiert!" : "Copied to Clipboard!")
                    : (lang === 'de' ? "CSV in Zwischenablage kopieren" : "Copy CSV to Clipboard")}
                </span>
              </button>

              <a
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(generatedCsv)}`}
                download="FKG_V19_V20_Ephemeris_Orbit_Meta_2026_2027.csv"
                className="px-4 py-2 bg-[#1a2540] hover:bg-[#00d4ff] hover:text-[#050810] text-white font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'de' ? "Direkt-Download (.csv)" : "Direct Download (.csv)"}</span>
              </a>

              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 bg-[#1a2540]/60 hover:bg-[#1a2540] text-[#5a6a8a] hover:text-white rounded-lg transition-all cursor-pointer ml-auto"
              >
                {lang === 'de' ? "Schließen" : "Close"}
              </button>
            </div>

            {/* Preview of CSV text */}
            <div className="space-y-1 pt-2">
              <label className="text-[10px] text-[#5a6a8a] font-bold uppercase tracking-wider block">
                {lang === 'de' ? "Vorschau / Rohdaten (CSV):" : "Preview / Raw Data (CSV):"}
              </label>
              <textarea
                readOnly
                value={generatedCsv}
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                className="w-full h-44 bg-[#050810] border border-[#1a2540] rounded-lg p-3 text-[11px] text-[#00ff9d] font-mono leading-snug resize-none focus:outline-none focus:border-[#00ff9d]/60"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
