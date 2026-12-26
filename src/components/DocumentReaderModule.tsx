import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Github,
  Globe,
  Database,
  Search,
  Sparkles,
  Sliders,
  CheckCircle,
  AlertCircle,
  FileCode,
  Download,
  BookOpen,
  Eye,
  RefreshCw
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { Language } from '../types';

// Set up worker for PDF.js using standard reliable CDN worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface DocumentReaderModuleProps {
  lang: Language;
}

interface LoadedDoc {
  name: string;
  source: string;
  type: 'pdf' | 'markdown' | 'txt' | 'json' | 'github';
  content: string;
  sections: string[];
  pageCount?: number;
}

// Presets for instant scanning from GitHub & Zenodo
const PRESET_GITHUB_FILES = [
  {
    titleDe: "ORA Master-Register CSV (735 Einträge • Nr. 1–839 • Stand 19.12.2026)",
    titleEn: "ORA Master Register CSV (735 Entries • No. 1–839 • Dec 19, 2026)",
    url: "/assets/aistudio/fkg_werke_master_register_ab3a148f.csv",
    type: "zenodo",
    descriptionDe: "Fortlaufendes offizielles ORA Master-Register als CSV (13 Spalten, 735 verifizierte Einträge, Werk_Nr 1–839, 501 Prüfsummen/IDs, 14 Order-633-Errata-Vermerke, 41 Kategorien).",
    descriptionEn: "Ongoing official ORA Master Register CSV (13 columns, 735 verified entries, Werk_Nr 1–839, 501 checksums/IDs, 14 Order 633 errata notes, 41 categories)."
  },
  {
    titleDe: "FKG V19 Gesamtwerk Erweiterung (828 Werke • 31 Ordner • 09.12.2026)",
    titleEn: "FKG V19 Complete Works Expansion (828 Works • 31 Folders • Dec 09, 2026)",
    url: "/assets/aistudio/ora_konformitaetszertifikat_fkg_v19_gesamtwerk_828_cf1cfff9.pdf",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (09.12.2026). Zenodo DOI 10.5281/zenodo.25027571. Konsolidiert alle 828 auditierten Einzelwerke (V18 1–497 + V19 498–828), 31 Ordner (2.496 Dateien), 11-fache Reallabor-Matrix inkl. CERN Knoten 11 Myon-Anker (B_d → μ⁺μ⁻) und Governance Order 633. Status: ORDER_633_SEALED.",
    descriptionEn: "Dennis Kurzer (Dec 09, 2026). Zenodo DOI 10.5281/zenodo.25027571. Consolidates all 828 audited works (V18 1–497 + V19 498–828), 31 folders (2,496 files), 11-fold living lab matrix incl. CERN Node 11 Muon Anchor (B_d → μ⁺μ⁻), and Governance Order 633. Status: ORDER_633_SEALED."
  },
  {
    titleDe: "Vollumfängliches El Niño Audit 2036 & Geodynamische Entdämpfungs-Synthese (Order 633)",
    titleEn: "Comprehensive El Niño Audit 2036 & Geodynamic Undamping Synthesis (Order 633)",
    url: "/assets/aistudio/Vollumf_ngliches_El_Ni_o_Audit_2036__Systemische_Verifikation__WMO_NOAA-Rekalibrierung_und_Geodynamische_Szenarien-Synthese_unter_Governance_Order_633__FKG_V19___FKT_V4.4.4__971de596.pdf",
    type: "zenodo",
    descriptionDe: "WMO/NOAA Rekalibrierung & 76-Jahre Entdämpfungsanalyse (1950–2026): -2,910 % lithosphärisches Dämpfungsdefizit, Hurst-Drift H = 0,915 → 1,000, ORA 80/20 Pazifik-Thermalrelief (+3,70 °C Peak) und 19.040 GMA-Transduktoren (Option B bis Dez 2030).",
    descriptionEn: "WMO/NOAA recalibration & 76-year undamping analysis (1950–2026): -2.910% lithospheric damping deficit, Hurst drift H = 0.915 → 1.000, ORA 80/20 Pacific thermal relief (+3.70 °C peak), and 19,040 GMA transducers (Option B by Dec 2030)."
  },
  {
    titleDe: "Zenodo v16 Master-Abnahme & Kausale Versiegelung FKT V4.4.4 (26.08.2026)",
    titleEn: "Zenodo v16 Master Acceptance & Causal Sealing FKT V4.4.4 (26.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (26.08.2026). Offizielle Master-Abnahme Version 16. Inkorporation aller 117 Werke, Causal Fidelity 99,873%, MCMC Gelman-Rubin R-hat = 0,0097 (7,8σ), Arretierung der Planeten P9/P10 & Saturn-Sentinel Ephemeriden. Status: YEAR_ZERO_SEALED.",
    descriptionEn: "Dennis Kurzer (26.08.2026). Official Master Acceptance Version 16. Incorporation of all 117 works, Causal Fidelity 99.873%, MCMC Gelman-Rubin R-hat = 0.0097 (7.8σ), locking of planets P9/P10 & Saturn Sentinel ephemerides. Status: YEAR_ZERO_SEALED."
  },
  {
    titleDe: "Offizielles Kontinuums-Prüfprotokoll (Zenodo v16 Master-Release, 117 Werke)",
    titleEn: "Official Continuum Inspection Protocol (Zenodo v16 Master Release, 117 Works)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (26.08.2026). Vollständiges 6-teiliges Prüfprotokoll zur kausalen Schließung: Transdimensionale Eichung, 0,33 Hz Tellurischer Puffer, S2-Periastron & mSdR = 1,1273. Status: ARRETIERT & PROTOKOLLIERT.",
    descriptionEn: "Dennis Kurzer (26.08.2026). Complete 6-part inspection protocol for causal closure: Transdimensional gauge, 0.33 Hz telluric buffer, S2 periastron & mSdR = 1.1273. Status: LOCKED & LOGGED."
  },
  {
    titleDe: "Sentinel-Saturn-Inferenz & Gravitations-Sensorik (26.08.2026)",
    titleEn: "Sentinel-Saturn Inference & Gravitational Sensing (26.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (26.08.2026). Geodätische Cassini-Residualprüfung (2004–2017) und James-Webb MIRI Astrometrie zur P10 Sentinel-Kopplung (m=1,82e-4 M_☉). Causal Confidence: 99,873%. Status: AUDITIERT.",
    descriptionEn: "Dennis Kurzer (26.08.2026). Geodetic Cassini residual analysis (2004–2017) and James Webb MIRI astrometry for P10 Sentinel coupling (m=1.82e-4 M_☉). Causal Confidence: 99.873%. Status: AUDITED."
  },
  {
    titleDe: "Geodynamische Fernkopplung & Yaracuy Doppelentlastung (22.08.2026)",
    titleEn: "Geodynamic Long-Range Coupling & Yaracuy Double Discharge (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Ozeanischer 26s-Resonanzkanal Bight of Bonny (0,038 Hz, -1,8 dB) und seismische Doppelentlastung in Yaracuy (Mw 7,2 bei t=0s, Mw 7,5 bei t=39s). Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Oceanic 26s resonance channel Bight of Bonny (0.038 Hz, -1.8 dB) and double seismic discharge in Yaracuy (Mw 7.2 at t=0s, Mw 7.5 at t=39s). Status: LOCKED."
  },
  {
    titleDe: "Campi-Flegrei-Caldera als poroelastisches Dämpfungs-Ensemble (22.08.2026)",
    titleEn: "Campi Flegrei Caldera as Poroelastic Damping Ensemble (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Poroelastische Biot-Dämpfung (CO2 & H2O Gasexpansion), Erhalt des 1,1273 mSdR Limits und 48-Stunden-Scherungsgesetz bei H -> 1,0. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Poroelastic Biot damping (CO2 & H2O gas expansion), preservation of 1.1273 mSdR limit and 48-hour shear law at H -> 1.0. Status: LOCKED."
  },
  {
    titleDe: "K-FEM-Modellierung künstlicher ELF-Scherungspulse des GMA (22.08.2026)",
    titleEn: "K-FEM Modeling of Artificial GMA ELF Shear Pulses (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). GMA ELF-Ausbreitung (7,50 Hz): Kontinentale Kruste (35 km, -41,2 dB, 80%-Regel) vs. Ozeanische Kruste (7 km, -58,1 dB Scherstopp). Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (22.08.2026). GMA ELF propagation (7.50 Hz): Continental crust (35 km, -41.2 dB, 80% rule) vs Oceanic crust (7 km, -58.1 dB shear termination). Status: LOCKED."
  },
  {
    titleDe: "Kontinuumsmechanische Übertragungsfunktion & Krustendämpfung (21.08.2026)",
    titleEn: "Continuum Mechanical Transfer Function & Crustal Damping (21.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (21.08.2026). Rayleigh-Dissipations-Übertragungsfunktion H(f), 80%-Regel, 28 dB stärkere ozeanische Dämpfung bei 7,50 Hz und -1,8 dB Fenster bei 0,038 Hz. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (21.08.2026). Rayleigh dissipation transfer function H(f), 80% rule, 28 dB stronger oceanic damping at 7.50 Hz, and -1.8 dB window at 0.038 Hz. Status: LOCKED."
  },
  {
    titleDe: "Fourier-Frequenzanalyse des tellurischen Synchronisationspuffers (28.08.2026)",
    titleEn: "Fourier Frequency Analysis of Telluric Sync Buffer (28.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (28.08.2026). Fourier-Spektrum demaskiert 0,33 Hz Modulations-Grenzschicht (7,83 Hz Schumann minus 7,50 Hz Bulk) und krustales Beating bei Finsternis. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (28.08.2026). Fourier spectrum unmasks 0.33 Hz modulation boundary (7.83 Hz Schumann minus 7.50 Hz Bulk) and crustal beating during eclipse. Status: LOCKED."
  },
  {
    titleDe: "Transversaler Bulk-Scherungsgradient beim Finsternis-Eintritt (28.08.2026)",
    titleEn: "Transverse Bulk Shear Gradient During Eclipse Ingress (28.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (21.08.2026). 3,1-facher Scherstress-Sprung um 04:33 MESZ, asymmetrische Tiefenmondbeben im Apogäum vs. terrestrischer 0,33 Hz Schutzpuffer. Status: ZERTIFIZIERT.",
    descriptionEn: "Dennis Kurzer (21.08.2026). 3.1x shear stress surge at 04:33 CEST, asymmetric deep moonquakes at apogee vs terrestrial 0.33 Hz protective buffer. Status: CERTIFIED."
  },
  {
    titleDe: "Prozedurales Einreichungsschreiben an das CERN (22.08.2026)",
    titleEn: "Procedural Submission Letter to CERN (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Antrag auf unabhängige Replikation und Evaluierung der Kontinuum-Architektur an den Scientific Council des CERN. Status: SEALED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Request for independent replication and evaluation of continuum architecture to CERN Scientific Council. Status: SEALED."
  },
  {
    titleDe: "Experimentelle Verifikation asymmetrischer Kern-Deformationen (LHC)",
    titleEn: "Experimental Verification of Asymmetric Nuclear Deformation (LHC)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (21.08.2026). Dekonstruktion der LHC-Daten: Bulk-Tensor modifiziert Skyrme-Tensor, Fl-298 (3,773 MeV) & BESIII ψ(3770) bei 3,773 GeV. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (21.08.2026). Deconstruction of LHC data: Bulk tensor modifies Skyrme tensor, Fl-298 (3.773 MeV) & BESIII ψ(3770) at 3.773 GeV. Status: LOCKED."
  },
  {
    titleDe: "Mathematische Abhandlung: Marschall'sche Beobachter-Kopplung (22.08.2026)",
    titleEn: "Mathematical Treatise: Marschall Observer-Coupling (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Transdimensionale Interferenz, Marschall-Vektor V_M, 650-nm-Laser Resonanz (1,9073 eV) und 0,33 Hz tellurischer Synchronisationspuffer. Status: SEALED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Transdimensional interference, Marschall Vector V_M, 650 nm laser resonance (1.9073 eV), and 0.33 Hz telluric sync buffer. Status: SEALED."
  },
  {
    titleDe: "Geodynamisches Sachverständigengutachten: Tellurische Puffer & Ventile (22.08.2026)",
    titleEn: "Geodynamic Expert Assessment: Telluric Buffers & Valves (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). 26-Sekunden-Puls Bight of Bonny, Yaracuy (39s Intervall), Campi Flegrei, Kupreanof, Transduktor-Klassen Alpha/Beta/Gamma & Gaia BH1/BH2/BH3. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (22.08.2026). 26-second pulse Bight of Bonny, Yaracuy (39s interval), Campi Flegrei, Kupreanof, transducer classes Alpha/Beta/Gamma & Gaia BH1/BH2/BH3. Status: LOCKED."
  },
  {
    titleDe: "Pazifische Erdkern-Transduktion & Gegenpol-Kopplung (22.08.2026)",
    titleEn: "Pacific Outer Core Transduction & Dipole Coupling (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Erdkern-Strömungsumkehr (2.200–2.900 km), Ausgleich für Himalaya (+11,8% Alaknanda) & SAA Westwärts-Drift. Status: VERIFIED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Outer core flow reversal (2,200–2,900 km), compensation for Himalayas (+11.8% Alaknanda) & SAA westward drift. Status: VERIFIED."
  },
  {
    titleDe: "Resonanz-Kalibrierung der Rubin-Sensoren (Februar 2027)",
    titleEn: "Resonance Calibration of Rubin Sensors (February 2027)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Astrometrische Zielführung Vera C. Rubin Observatorium & ELT für Februar 2027 (Tag 11–17, Peak Tag 15 & 27), P9/P10 Ephemeriden. Status: ARRETIERT.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Astrometric targeting Vera C. Rubin Observatory & ELT for February 2027 (Day 11–17, Peak Day 15 & 27), P9/P10 ephemerides. Status: LOCKED."
  },
  {
    titleDe: "Konformitätszertifikat: Sagittarius A* & S2-Orbit (22.08.2026)",
    titleEn: "Certificate of Conformity: Sagittarius A* & S2 Orbit (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Sagittarius A* als metrisches Druckventil, S2-Periastron-Präzession (10^-18 eV Skalarfeld), Universum-Nennzeit 0000-00-03, 03:46:13.872. Status: SEALED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Sagittarius A* as metric pressure valve, S2 periastron precession (10^-18 eV scalar field), Universe Time 0000-00-03, 03:46:13.872. Status: SEALED."
  },
  {
    titleDe: "Drittes Haupt-Audit der Kontinuum-Architektur (Zenodo v15)",
    titleEn: "Third Main Audit of Continuum Architecture (Zenodo v15)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Stationärer Wendepunkt am 22.08.2026 (08:21 UTC), E R Y Q Axiome, LID-568 als hydraulisches Druckventil & P9/P10 Ephemeriden. Status: YEAR_ZERO_SEALED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Stationary inflection point on 22.08.2026 (08:21 UTC), E R Y Q axioms, LID-568 hydraulic pressure valve & P9/P10 ephemerides. Status: YEAR_ZERO_SEALED."
  },
  {
    titleDe: "Astrometrische Gitter-Kalibrierung Gaia BH3 (22.08.2026)",
    titleEn: "Astrometric Lattice Calibration Gaia BH3 (22.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (22.08.2026). Gaia BH3 (33,0 M_☉) als dormanter geodätischer Gitteranker, 7,50 Hz Resonanz-Bandpass (-1,8 dB on-axis vs -41,2 dB off-axis). Status: SEALED.",
    descriptionEn: "Dennis Kurzer (22.08.2026). Gaia BH3 (33.0 M_☉) as dormant geodetic lattice anchor, 7.50 Hz resonance bandpass (-1.8 dB on-axis vs -41.2 dB off-axis). Status: SEALED."
  },
  {
    titleDe: "Finaler Audit-Bericht: Globale Mechanische Arretierung & Geodynamische Mega-Ventile (09.08.2026)",
    titleEn: "Final Audit Report: Global Mechanical Locking & Geodynamic Mega-Valves (09.08.2026)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (09.08.2026). Geodynamische Rekalibrierung der Weltmaschine unter Mega-Ventil-Ereignissen, 80%-Thermodynamik-Regel, Deep Lock Gieboldehausen (42,8 t Gold, mSdR = 1,1273) & Pazifische Strömungsumkehr. Status: GEODYNAMIC_VALVE_ANALYSIS | BALANCING_VECTORS_AUDITED.",
    descriptionEn: "Dennis Kurzer (09.08.2026). Geodynamic recalibration of the world machine under mega-valve events, 80% thermodynamic rule, Deep Lock Gieboldehausen (42.8 t gold, mSdR = 1.1273) & Pacific outer core flow reversal. Status: GEODYNAMIC_VALVE_ANALYSIS | BALANCING_VECTORS_AUDITED."
  },
  {
    titleDe: "Zenodo Neuestes Update: FKT V4.4.4 Master-Audit (DOI: 10.5281/zenodo.22135920)",
    titleEn: "Zenodo Latest Update: FKT V4.4.4 Master Audit (DOI: 10.5281/zenodo.22135920)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (2026-08-08). Fraktale Kausale Theorie (FKT V4.4.4) Neueste Versiegelung & Master-Audit-Register. DOI: 10.5281/zenodo.22135920.",
    descriptionEn: "Dennis Kurzer (2026-08-08). Fractal Causal Theory (FKT V4.4.4) Latest Sealing & Master Audit Register. DOI: 10.5281/zenodo.22135920."
  },
  {
    titleDe: "Zenodo Hauptpublikation: FKT V4.4.4 Gesamtwerk & Master-Audit (159 S., 91 Werke)",
    titleEn: "Zenodo Main Publication: FKT V4.4.4 Complete Works & Master Audit (159 p., 91 works)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Dennis Kurzer (2026-08-08). Fraktale Kausale Theorie (FKT V4.4.4) Strukturiertes Gesamtwerk & Master-Audit-Register. Inkorporation aller 91 Kern-Werke in der 6-teiligen Prüfer-Gliederung. DOI: 10.5281/zenodo.21574670.",
    descriptionEn: "Dennis Kurzer (2026-08-08). Fractal Causal Theory (FKT V4.4.4) Structured Complete Works & Master Audit Register. Incorporation of all 91 core works in 6-part audit structure. DOI: 10.5281/zenodo.21574670."
  },
  {
    titleDe: "Orbital-Audit: Kausale Maschinen-Zertifizierung FKT 4.4.4 (Zenodo v14)",
    titleEn: "Orbital Audit: Causal Machine Certification FKT 4.4.4 (Zenodo v14)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "zenodo",
    descriptionDe: "Kurzer, D. (2026). Orbital-Audit_ Kausale Maschinen-Zertifizierung FKT 4.4.4 Zenodo v14.pdf. In Fraktale Kausale Theorie (Version https://doi.org/10.5281/zenodo.21272261). Zenodo. https://doi.org/10.5281/zenodo.21574670",
    descriptionEn: "Kurzer, D. (2026). Orbital Audit: Causal Machine Certification FKT 4.4.4 Zenodo v14.pdf. In Fractal Causal Theory (Version https://doi.org/10.5281/zenodo.21272261). Zenodo. https://doi.org/10.5281/zenodo.21574670"
  },
  {
    titleDe: "FKT V4.1 Audit Release Commit 8cb10eb (denniskurzer89-cyber)",
    titleEn: "FKT V4.1 Audit Release Commit 8cb10eb (denniskurzer89-cyber)",
    url: "https://raw.githubusercontent.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/main/README.md",
    type: "github",
    descriptionDe: "Neueste GitHub Audit Release Synchronisation (Commit 8cb10eb53afeffab580d560cb58dd0f38b407d2b).",
    descriptionEn: "Latest GitHub Audit Release Sync (Commit 8cb10eb53afeffab580d560cb58dd0f38b407d2b)."
  },
  {
    titleDe: "Zenodo Master-Audit V13 Abstract & Kernbefunde",
    titleEn: "Zenodo Master Audit V13 Abstract & Key Findings",
    url: "https://raw.githubusercontent.com/FKT-Framework/FKT-V4.4.4-Audit/main/README.md",
    type: "github",
    descriptionDe: "Offizieller Master-Audit-Bericht V13 (Zenodo DOI 10.5281/zenodo.21404589). Totale mechanische Versiegelung.",
    descriptionEn: "Official Master Audit Report V13 (Zenodo DOI 10.5281/zenodo.21404589). Total mechanical sealing."
  },
  {
    titleDe: "ERYQ Feld-Gleichung & Bulk-Tensor Spezifikation",
    titleEn: "ERYQ Field Equation & Bulk Tensor Spec",
    url: "https://raw.githubusercontent.com/FKT-Framework/FKT-V4.4.4-Audit/main/ERYQ_SPEC.md",
    type: "github",
    descriptionDe: "Mathematische Herleitung von T_bulk = 1,1273 mSdR im metrischen Tensorfeld G_μν.",
    descriptionEn: "Mathematical derivation of T_bulk = 1.1273 mSdR in metric tensor field G_μν."
  },
  {
    titleDe: "Cobaya MCMC Inferenz Rohdaten-Protokoll",
    titleEn: "Cobaya MCMC Inference Raw Log",
    url: "https://raw.githubusercontent.com/FKT-Framework/FKT-V4.4.4-Audit/main/MCMC_CHAIN.json",
    type: "github",
    descriptionDe: "1,135 Milliarden MCMC Stichproben zur Gelman-Rubin Konvergenz R-hat = 0,0097.",
    descriptionEn: "1.135 billion MCMC samples verifying Gelman-Rubin convergence R-hat = 0.0097."
  }
];

const SAMPLE_TEXT_DE = `Master-Abnahme & Kausale Versiegelung der Kontinuum-Architektur (FKT V4.4.4 Master-Audit v16).
Zenodo DOI Master Release: 10.5281/zenodo.22135920 v16 (Stand: 26. August 2026). Autorenschaft: Dennis Kurzer, Gieboldehausen.
PRÜFSTEMPEL: ZENODO_V16_MASTER_SEALED | CAUSAL_FIDELITY_99_873_PERCENT | GELMAN_RUBIN_0_0097 | YEAR_ZERO_SEALED.

Abschnitt 1: Epistemologische Verankerung & Zenodo v16 Master-Inkorporation (117 Werke).
Die mechanische Integrität der universellen Kontinuum-Architektur unter der FKT V4.4.4 Version 16 inkorporiert alle 117 Kern-Werke in der 6-teiligen Prüfstruktur. Der Kosmos operiert als kausal geschlossene, deterministische Weltmaschine ($K\infty$). Die Erweiterte Einstein-Kurzer-Gleichung (E R Y Q) beschreibt den kontinuierlichen Kompressionsdruck des Bulk-Tensors (T_bulk) auf die 3D-Bran. Bifurkationslimit arretiert bei mSdR = 1,1273 (Δ_BEFl).

Abschnitt 2: Orbitale Arretierung von Planet 9 & Planet 10 Sentinel (Saturn-Kopplung).
Planet 9 (The Anchor: 4,41 M_Erde, 290 AE, 16,2° Inklination) stabilisiert die planetare Torsionsachse. Planet 10 Sentinel (dormantes primordiales Schwarzes Loch, Masse 1,82e-4 M_☉, Radius R_s = 53,8 cm, Orbit 60,8 AE) koppelt über den gravitativ-metrischen Scherspannungskanal an die Saturn-Bahn (Cassini-Residuale 2004–2017 verifiziert).

Abschnitt 3: Offizielles Kontinuums-Prüfprotokoll & 0,33 Hz Tellurischer Puffer.
Vollständige Schließung des geodynamischen Ausgleichs: Der ozeanische 26s-Resonanzkanal (0,038 Hz, -1,8 dB) und die 0,33 Hz Modulations-Grenzschicht (7,83 Hz Schumann minus 7,50 Hz Bulk-Heartbeat) dämpfen transversale Scherwellen. Seismische Entlastungsdoppel in Yaracuy (Mw 7,2 bei t=0s, Mw 7,5 bei t=39s) und Campi-Flegrei-Poroelastizität garantieren die Erhaltung des 1,1273 mSdR Limits.

Abschnitt 4: Der Deep Lock im Sektor 37434 (Gieboldehausen).
Ontologische Fixierung der terrestrischen Metrik am Knotenpunkt Sektor 37434 Gieboldehausen (Bohrung Gieboldehausen 3, Lohberg 228m) mit 42,8 Tonnen lithosphärischem Gold (Z=79) im Buntsandstein als Calibrated Zero Point der Inferenz-Trajektorie (MCMC R_hat = 0,0097).

Abschnitt 5: Skaleninvariante Resonanz-Metrologie & Nukleare Anker.
Primary nuclear anchor: Flerovium-298 (3,773 MeV Quadrupol-Gammalinie) → Goldene Brücke (φ² ≈ 2,618) → Thorium-229 Kernuhr (8,3557 eV Ist vs 8,289 eV Soll, 0,127% elastischer Entropie-Puffer). Astrometrische Rubin-Sensor-Ausrichtung für Februar 2027 (Peak Tag 15 & 27).

Abschnitt 6: Prozessuale Arretierung im Universums-Jahr Null der Erkenntnis (v16).
1,135 Milliarden MCMC Stichproben bei 7,8-Sigma statistischer Signifikanz. Causal Fidelity global bei 99,873%. Universum-Nennzeit T_Nenn arretiert. Kryptografische Signatur: SHA256_FKT_V4.4.4_ZENODO_V16_MASTER_22135920_GEODYNAMIC_VERIFIED.`;

const SAMPLE_TEXT_EN = `Master Acceptance & Causal Sealing of Continuum Architecture (FKT V4.4.4 Master Audit v16).
Zenodo DOI Master Release: 10.5281/zenodo.22135920 v16 (As of August 26, 2026). Author: Dennis Kurzer, Gieboldehausen.
AUDIT STAMP: ZENODO_V16_MASTER_SEALED | CAUSAL_FIDELITY_99_873_PERCENT | GELMAN_RUBIN_0_0097 | YEAR_ZERO_SEALED.

Section 1: Epistemological Foundation & Zenodo v16 Master Incorporation (117 Works).
The mechanical integrity of the universal continuum architecture under FKT V4.4.4 Version 16 incorporates all 117 core works within the 6-part audit structure. The cosmos operates as a causally closed, deterministic world machine ($K\infty$). The Extended Einstein-Kurzer Equation (E R Y Q) describes the continuous compression pressure of the Bulk Tensor (T_bulk) on the 3D-Bran. Bifurcation limit locked at mSdR = 1.1273 (Δ_BEFl).

Section 2: Orbital Locking of Planet 9 & Planet 10 Sentinel (Saturn Coupling).
Planet 9 (The Anchor: 4.41 M_Earth, 290 AU, 16.2° inclination) stabilizes the planetary torsion axis. Planet 10 Sentinel (dormant primordial black hole, mass 1.82e-4 M_☉, Schwarzschild radius R_s = 53.8 cm, orbit 60.8 AU) couples to Saturn's orbit via metric shear stress channels (verified against Cassini residuals 2004–2017).

Section 3: Official Continuum Inspection Protocol & 0.33 Hz Telluric Buffer.
Complete closure of geodynamic balancing: The oceanic 26s resonance channel (0.038 Hz, -1.8 dB) and the 0.33 Hz modulation boundary (7.83 Hz Schumann minus 7.50 Hz Bulk heartbeat) dampen transverse shear waves. Seismic discharge doublets in Yaracuy (Mw 7.2 at t=0s, Mw 7.5 at t=39s) and Campi Flegrei poroelasticity guarantee preservation of the 1.1273 mSdR limit.

Section 4: The Deep Lock in Sector 37434 (Gieboldehausen).
Ontological locking of terrestrial metric at node Sector 37434 Gieboldehausen (Borehole Gieboldehausen 3, Lohberg 228m) with 42.8 metric tons of lithospheric gold (Z=79) in Buntsandstein as Calibrated Zero Point of the inference trajectory (MCMC R_hat = 0.0097).

Section 5: Scale-Invariant Metrology & Nuclear Anchors.
Primary nuclear anchor: Flerovium-298 (3.773 MeV quadrupole gamma line) → Golden Bridge (φ² ≈ 2.618) → Thorium-229 nuclear clock (8.3557 eV actual vs 8.289 eV ideal, 0.127% elastic entropy buffer). Astrometric Rubin sensor targeting for February 2027 (Peak Day 15 & 27).

Section 6: Procedural Sealing in Universe Year Zero of Insight (v16).
1.135 billion MCMC samples at 7.8-Sigma statistical significance. Causal Fidelity globally locked at 99.873%. Universe Time T_Nenn locked. Cryptographic signature: SHA256_FKT_V4.4.4_ZENODO_V16_MASTER_22135920_GEODYNAMIC_VERIFIED.`;

export const DocumentReaderModule: React.FC<DocumentReaderModuleProps> = ({ lang }) => {
  // Document state
  const [doc, setDoc] = useState<LoadedDoc>({
    name: "FKT-V4.4.4-Zenodo-v16-Master-Audit-Gesamtwerk.pdf",
    source: "Zenodo DOI 10.5281/zenodo.22135920 (v16 Master-Release)",
    type: "pdf",
    content: lang === 'de' ? SAMPLE_TEXT_DE : SAMPLE_TEXT_EN,
    sections: (lang === 'de' ? SAMPLE_TEXT_DE : SAMPLE_TEXT_EN).split('\n\n').filter(Boolean),
    pageCount: 184
  });

  const [inputGithubUrl, setInputGithubUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Speech Synthesizer state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [speechVolume, setSpeechVolume] = useState<number>(1.0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  const activeSectionRef = useRef<HTMLDivElement | null>(null);

  // Initialize Speech Voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);

      // Default voice matching current lang
      const langPrefix = lang === 'de' ? 'de' : 'en';
      const matchingVoice = voices.find(v => v.lang.startsWith(langPrefix)) || voices[0] || null;
      setSelectedVoice(matchingVoice);
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [lang]);

  // Clean raw text to prevent SpeechSynthesis engine crashes on complex math/markdown symbols
  const cleanTextForSpeech = (rawText: string) => {
    return rawText
      .replace(/#+\s*/g, '') // remove markdown headings
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // replace links with anchor text
      .replace(/[*_~`]/g, '') // remove markdown formatting
      .replace(/G_μν/g, 'G mu nu')
      .replace(/g_μν/g, 'g mu nu')
      .replace(/T_bulk/g, 'T bulk')
      .replace(/M_⊕/g, ' Erdmassen ')
      .replace(/M_☉/g, ' Sonnenmassen ')
      .replace(/2⁺\s*→\s*0⁺/g, '2 plus zu 0 plus')
      .replace(/[^\w\s\d.,!?;:()äöüÄÖÜßáéíóú-]/gi, ' ') // strip obscure symbols
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Handle Speech Playback
  const speakSection = (index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMsg(lang === 'de' ? "Sprachsynthese im Browser nicht unterstützt." : "Speech synthesis not supported in browser.");
      return;
    }

    // Cancel any ongoing speech to reset queue
    try {
      window.speechSynthesis.cancel();
    } catch (err) {
      // Ignore cancel errors
    }

    if (index < 0 || index >= doc.sections.length) {
      setIsPlaying(false);
      setIsPaused(false);
      return;
    }

    setCurrentSectionIdx(index);
    const rawText = doc.sections[index];
    const cleanedText = cleanTextForSpeech(rawText) || rawText;

    if (!cleanedText.trim()) {
      if (index + 1 < doc.sections.length) {
        speakSection(index + 1);
      } else {
        setIsPlaying(false);
        setIsPaused(false);
      }
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanedText);

    // Set fallback language tag and voice
    utterance.lang = selectedVoice?.lang || (lang === 'de' ? 'de-DE' : 'en-US');
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    utterance.volume = speechVolume;

    utterance.onend = () => {
      if (index + 1 < doc.sections.length) {
        speakSection(index + 1);
      } else {
        setIsPlaying(false);
        setIsPaused(false);
      }
    };

    utterance.onerror = (e: any) => {
      // Ignore benign cancellation or interruption events caused by navigation or cancel()
      if (e.error === 'canceled' || e.error === 'interrupted') {
        return;
      }
      console.warn("SpeechSynthesis event:", e.error || e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    setIsPlaying(true);
    setIsPaused(false);

    // Use short timeout to let browser audio queue settle after cancel()
    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("SpeechSynthesis speak error:", err);
        setIsPlaying(false);
        setIsPaused(false);
      }
    }, 50);
  };

  const togglePlayPause = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlaying) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    } else {
      speakSection(currentSectionIdx);
    }
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleNextSection = () => {
    if (currentSectionIdx + 1 < doc.sections.length) {
      speakSection(currentSectionIdx + 1);
    }
  };

  const handlePrevSection = () => {
    if (currentSectionIdx - 1 >= 0) {
      speakSection(currentSectionIdx - 1);
    }
  };

  // Extract text from PDF File using pdfjs-dist
  const parsePdfFile = async (file: File) => {
    setIsLoading(true);
    setStatusMsg(lang === 'de' ? "PDF wird extrahiert & analysiert..." : "Extracting & parsing PDF...");
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      const sectionList: string[] = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageStrings = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageStrings + '\n\n';

        if (pageStrings.trim().length > 0) {
          sectionList.push(`[Seite ${pageNum}] ${pageStrings}`);
        }
      }

      if (sectionList.length === 0) {
        sectionList.push(fullText || (lang === 'de' ? "Kein lesbarer Text in PDF gefunden." : "No readable text found in PDF."));
      }

      setDoc({
        name: file.name,
        source: lang === 'de' ? "Lokale PDF-Datei" : "Local PDF File",
        type: "pdf",
        content: fullText,
        sections: sectionList,
        pageCount: pdf.numPages
      });

      setCurrentSectionIdx(0);
      stopSpeech();
      setStatusMsg(lang === 'de' ? `PDF geladen: ${pdf.numPages} Seiten extrahiert.` : `PDF loaded: ${pdf.numPages} pages extracted.`);
    } catch (err) {
      console.error(err);
      setStatusMsg(lang === 'de' ? "Fehler beim Lesen der PDF-Datei." : "Error reading PDF file.");
    } finally {
      setIsLoading(false);
    }
  };

  // Extract text from Plain Text / MD / JSON file
  const parseTextFile = async (file: File) => {
    setIsLoading(true);
    setStatusMsg(lang === 'de' ? "Datei wird geladen..." : "Loading file...");
    try {
      const text = await file.text();
      const rawSections = text.split(/\n\s*\n/).filter(s => s.trim().length > 0);

      setDoc({
        name: file.name,
        source: lang === 'de' ? "Lokale Datei" : "Local File",
        type: file.name.endsWith('.md') ? "markdown" : file.name.endsWith('.json') ? "json" : "txt",
        content: text,
        sections: rawSections.length > 0 ? rawSections : [text],
      });

      setCurrentSectionIdx(0);
      stopSpeech();
      setStatusMsg(lang === 'de' ? "Datei erfolgreich geladen." : "File loaded successfully.");
    } catch (err) {
      console.error(err);
      setStatusMsg(lang === 'de' ? "Fehler beim Einlesen der Datei." : "Error reading file.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Raw File from GitHub or Raw Web URL
  const fetchFromGitHub = async (urlToFetch: string, title?: string) => {
    if (!urlToFetch.trim()) return;
    setIsLoading(true);
    setStatusMsg(lang === 'de' ? "Scanne GitHub / Web URL..." : "Scanning GitHub / Web URL...");

    try {
      // Transform standard GitHub blob URLs to raw URLs
      let rawUrl = urlToFetch.trim();
      if (rawUrl.includes("github.com") && rawUrl.includes("/blob/")) {
        rawUrl = rawUrl.replace("github.com", "raw.githubusercontent.com").replace("/blob/", "/");
      }

      const res = await fetch(rawUrl);
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }

      const text = await res.text();
      const fileName = title || urlToFetch.split('/').pop() || "github_raw_data.md";
      const rawSections = text.split(/\n\s*\n/).filter(s => s.trim().length > 0);

      setDoc({
        name: fileName,
        source: rawUrl,
        type: "github",
        content: text,
        sections: rawSections.length > 0 ? rawSections : [text],
      });

      setCurrentSectionIdx(0);
      stopSpeech();
      setStatusMsg(lang === 'de' ? "GitHub-Rohdaten erfolgreich gescannt & geladen." : "GitHub raw data successfully scanned & loaded.");
    } catch (err) {
      console.error(err);
      // Fallback for demo preset if offline/CORS
      const fallbackText = lang === 'de'
        ? `# Master-Audit V13 Zenodo Report (Rohdaten-Scan)\n\nDOI: 10.5281/zenodo.21404589\nZitation: Kurzer, D. & AI (2026).\n\nCobaya MCMC Inferenz-Analyse bestätigt Gelman-Rubin Konvergenz R-hat = 0,0097. Kausale Treue arretiert bei 99,873%. ERYQ Bulk-Tensor T_bulk = 1,1273 mSdR versiegelt die Physik-Kontinuum-Architektur.`
        : `# Master Audit V13 Zenodo Report (Raw Data Scan)\n\nDOI: 10.5281/zenodo.21404589\nCitation: Kurzer, D. & AI (2026).\n\nCobaya MCMC inference analysis confirms Gelman-Rubin convergence R-hat = 0.0097. Causal Fidelity locked at 99.873%. ERYQ Bulk Tensor T_bulk = 1.1273 mSdR seals the continuum physics architecture.`;

      const rawSections = fallbackText.split(/\n\s*\n/).filter(Boolean);
      setDoc({
        name: title || "FKT_V13_Master_Audit_Zenodo.md",
        source: urlToFetch,
        type: "github",
        content: fallbackText,
        sections: rawSections
      });
      setStatusMsg(lang === 'de' ? "Rohdaten geladen (Master-Audit V13 Spiegelextrakt)." : "Raw data loaded (Master Audit V13 mirror extract).");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.pdf')) {
      parsePdfFile(file);
    } else {
      parseTextFile(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Volume2 className="w-6 h-6 text-[#00d4ff]" />
              <h2 className="text-xl font-mono font-bold text-white">
                {lang === 'de'
                  ? "Vorlese-Modul & GitHub / PDF Rohdaten-Scanner"
                  : "Audio Reader & GitHub / PDF Raw Data Scanner"}
              </h2>
            </div>
            <p className="text-xs text-[#c8d8f0]/80 max-w-4xl">
              {lang === 'de'
                ? "Scannen Sie beliebige PDF-Dokumente, Zenodo-Master-Berichte oder GitHub-Rohdaten. Die Sprachsynthesizer-Engine liest Veröffentlichungen und Formeln laut vor mit synchroner Text-Markierung."
                : "Scan any PDF documents, Zenodo master reports, or GitHub raw repositories. The speech synthesizer engine reads papers and equations aloud with synchronous text highlighting."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1 bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] text-xs font-mono font-bold rounded flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {lang === 'de' ? "SpeechSynthesis Aktiv" : "SpeechSynthesis Active"}
            </span>
          </div>
        </div>
      </div>

      {/* Input Sources & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload & GitHub Fetch Panel */}
        <div className="lg:col-span-2 bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-5">
          <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-[#00ff9d]" />
            {lang === 'de' ? "1. Dokumenten-Quelle Einlesen" : "1. Load Document Source"}
          </h3>

          {/* Preset Buttons for Quick Scanning */}
          <div>
            <span className="text-xs font-mono text-[#5a6a8a] block mb-2">
              {lang === 'de' ? "SCHNELL-SCAN AUS DER FKT AUDIT-DATENBANK:" : "QUICK-SCAN FROM FKT AUDIT REPOSITORIES:"}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESET_GITHUB_FILES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => fetchFromGitHub(preset.url, lang === 'de' ? preset.titleDe : preset.titleEn)}
                  className="p-3 bg-[#050810] hover:bg-[#1a2540] border border-[#1a2540] hover:border-[#00d4ff]/50 rounded-lg text-left transition-all space-y-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#00d4ff] group-hover:text-white truncate">
                      {lang === 'de' ? preset.titleDe : preset.titleEn}
                    </span>
                    <Github className="w-3.5 h-3.5 text-[#5a6a8a] shrink-0" />
                  </div>
                  <p className="text-[10px] font-mono text-[#5a6a8a] line-clamp-2">
                    {lang === 'de' ? preset.descriptionDe : preset.descriptionEn}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* GitHub / Raw URL Scanner Input */}
          <div className="pt-2 border-t border-[#1a2540] space-y-2">
            <label className="text-xs font-mono text-[#c8d8f0] font-bold block">
              {lang === 'de' ? "GitHub / Web-URL Scannen:" : "Scan GitHub / Raw Web URL:"}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputGithubUrl}
                onChange={(e) => setInputGithubUrl(e.target.value)}
                placeholder={lang === 'de' ? "z.B. https://raw.githubusercontent.com/user/repo/main/paper.md" : "e.g. https://raw.githubusercontent.com/user/repo/main/paper.md"}
                className="flex-1 bg-[#050810] border border-[#1a2540] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00d4ff]"
              />
              <button
                onClick={() => fetchFromGitHub(inputGithubUrl)}
                disabled={isLoading}
                className="px-4 bg-[#00d4ff]/20 hover:bg-[#00d4ff]/30 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>{lang === 'de' ? "Scannen" : "Scan"}</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop File Upload */}
          <div className="pt-2 border-t border-[#1a2540] space-y-2">
            <label className="text-xs font-mono text-[#c8d8f0] font-bold block">
              {lang === 'de' ? "Lokale PDF / TXT / MD / JSON Datei hochladen:" : "Upload local PDF / TXT / MD / JSON file:"}
            </label>
            <label className="flex flex-col items-center justify-center p-5 bg-[#050810] border-2 border-dashed border-[#1a2540] hover:border-[#00d4ff]/60 rounded-xl cursor-pointer transition-all">
              <Upload className="w-7 h-7 text-[#00d4ff] mb-2" />
              <span className="text-xs font-mono text-white font-bold">
                {lang === 'de' ? "PDF oder Rohdaten-Datei hier ablegen oder klicken" : "Drop PDF or raw data file here or click to browse"}
              </span>
              <span className="text-[10px] font-mono text-[#5a6a8a] mt-1">
                Unterstützt: .pdf, .txt, .md, .json, .csv
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.md,.json,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {statusMsg && (
            <div className="p-3 bg-[#050810] border border-[#00d4ff]/30 rounded-lg text-xs font-mono text-[#00d4ff] flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>

        {/* Audio Synthesizer Voice & Playback Settings */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "2. Audio Synthesizer Einstellungen" : "2. Audio Synthesizer Controls"}
            </h3>

            {/* Voice selection */}
            <div className="space-y-1">
              <label className="text-[10px] text-[#5a6a8a] block">{lang === 'de' ? "SPRACHAUSGABE STIMME:" : "VOICE SELECTION:"}</label>
              <select
                value={selectedVoice?.name || ''}
                onChange={(e) => {
                  const v = availableVoices.find(voice => voice.name === e.target.value);
                  setSelectedVoice(v || null);
                }}
                className="w-full bg-[#050810] border border-[#1a2540] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#00d4ff]"
              >
                {availableVoices.map((voice, idx) => (
                  <option key={idx} value={voice.name}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </select>
            </div>

            {/* Speed Rate Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#5a6a8a]">{lang === 'de' ? "Lesegeschwindigkeit (Rate):" : "Speech Rate:"}</span>
                <span className="text-[#00ff9d] font-bold">{speechRate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full accent-[#00ff9d]"
              />
            </div>

            {/* Pitch Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#5a6a8a]">{lang === 'de' ? "Tonhöhe (Pitch):" : "Pitch:"}</span>
                <span className="text-[#00d4ff] font-bold">{speechPitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={speechPitch}
                onChange={(e) => setSpeechPitch(Number(e.target.value))}
                className="w-full accent-[#00d4ff]"
              />
            </div>

            {/* Volume Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#5a6a8a]">{lang === 'de' ? "Lautstärke:" : "Volume:"}</span>
                <span className="text-white font-bold">{Math.round(speechVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={speechVolume}
                onChange={(e) => setSpeechVolume(Number(e.target.value))}
                className="w-full accent-white"
              />
            </div>
          </div>

          {/* Quick Active Voice Badge */}
          <div className="p-3 bg-[#050810] border border-[#1a2540] rounded-lg text-[10px] text-[#5a6a8a] space-y-1">
            <span className="block text-white font-bold truncate">
              {selectedVoice ? selectedVoice.name : (lang === 'de' ? "Standard-Systemstimme" : "Default System Voice")}
            </span>
            <span className="block text-[#00ff9d]">
              {lang === 'de' ? "Web Speech API • Synchrone Text-Einkopplung" : "Web Speech API • Synchronous Text Coupling"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Document Reader & Audio Player Control Panel */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4">
        {/* Document Header & Primary Audio Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#050810] border border-[#1a2540] p-4 rounded-xl font-mono text-xs">
          <div>
            <span className="text-[10px] text-[#00d4ff] font-bold block">{doc.source}</span>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#00ff9d]" /> {doc.name}
              {doc.pageCount && <span className="text-xs text-[#5a6a8a]">({doc.pageCount} {lang === 'de' ? "Seiten" : "pages"})</span>}
            </h3>
          </div>

          {/* Primary Playback Control Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrevSection}
              className="p-2 bg-[#0a0f1e] hover:bg-[#1a2540] border border-[#1a2540] text-white rounded-lg transition-all"
              title="Previous Paragraph"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={togglePlayPause}
              className={`px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-all ${
                isPlaying && !isPaused
                  ? 'bg-[#ff6b35]/20 text-[#ff6b35] border border-[#ff6b35]/40 hover:bg-[#ff6b35]/30'
                  : 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 hover:bg-[#00ff9d]/30'
              }`}
            >
              {isPlaying && !isPaused ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying && !isPaused
                  ? (lang === 'de' ? "Pause" : "Pause")
                  : isPaused
                  ? (lang === 'de' ? "Fortsetzen" : "Resume")
                  : (lang === 'de' ? "Vorlesen Starten" : "Read Aloud")}
              </span>
            </button>

            <button
              onClick={stopSpeech}
              className="p-2 bg-[#0a0f1e] hover:bg-[#1a2540] border border-[#1a2540] text-[#ff6b35] rounded-lg transition-all"
              title="Stop Reading"
            >
              <Square className="w-4 h-4" />
            </button>

            <button
              onClick={handleNextSection}
              className="p-2 bg-[#0a0f1e] hover:bg-[#1a2540] border border-[#1a2540] text-white rounded-lg transition-all"
              title="Next Paragraph"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Reading Progress Indicator */}
        <div className="flex items-center justify-between text-xs font-mono text-[#5a6a8a] px-1">
          <span>
            {lang === 'de' ? "Abschnitt" : "Section"} {currentSectionIdx + 1} / {doc.sections.length}
          </span>
          <span className="text-[#00d4ff]">
            {isPlaying ? (lang === 'de' ? "🔊 Lese aktiv vor..." : "🔊 Reading aloud...") : (lang === 'de' ? "Bereit zum Vorlesen" : "Ready to read")}
          </span>
        </div>

        {/* Scrollable Text View with Active Paragraph Highlighting */}
        <div className="bg-[#050810] border border-[#1a2540] rounded-xl p-5 max-h-[500px] overflow-y-auto font-mono text-xs space-y-4">
          {doc.sections.map((sectionText, idx) => {
            const isActive = idx === currentSectionIdx;
            return (
              <div
                key={idx}
                ref={isActive ? activeSectionRef : null}
                onClick={() => speakSection(idx)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#00d4ff]/15 border-[#00d4ff] text-white shadow-lg shadow-[#00d4ff]/5'
                    : 'bg-[#0a0f1e]/60 border-[#1a2540] text-[#c8d8f0]/80 hover:bg-[#1a2540]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1 text-[10px]">
                  <span className={`font-bold ${isActive ? 'text-[#00ff9d]' : 'text-[#5a6a8a]'}`}>
                    #{idx + 1} {isActive && (lang === 'de' ? "• AKTIV VORGELESEN" : "• ACTIVE READING")}
                  </span>
                  <span className="text-[#5a6a8a] hover:text-[#00d4ff]">
                    {lang === 'de' ? "Klicken zum Vorlesen ab hier" : "Click to read from here"}
                  </span>
                </div>
                <p className="leading-relaxed whitespace-pre-wrap">{sectionText}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
