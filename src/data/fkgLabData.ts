import { FkgLabBreakthrough } from '../types';

export const TOTAL_INCORPORATED_WORKS = 828;

export const FKG_WORK_SECTIONS = [
  { sectionNumber: 1, titleDe: "V18-Referenzbestand: V17-Grundgerüst & V18-Erweiterungen (ora-001..111)", titleEn: "V18 Reference Corpus: V17 Core & V18 Extensions (ora-001..111)", count: 497, range: "Werke 1–497" },
  { sectionNumber: 2, titleDe: "V19-Geodynamik & El Niño: WMO/NOAA-Rekalibrierung & 48h-Scherungsgesetz", titleEn: "V19 Geodynamics & El Niño: WMO/NOAA Recalibration & 48h Shear Law", count: 5, range: "Werke 498–502" },
  { sectionNumber: 3, titleDe: "V19-Mechanik & Felgen-Analogie: Auswuchten der Erde & Gold/Quarz-Keile", titleEn: "V19 Mechanics & Rim Analogy: Earth Balancing & Gold/Quartz Wedges", count: 2, range: "Werke 503–504" },
  { sectionNumber: 4, titleDe: "V19-Hardware & FPGA-Filter: VHDL/Verilog-RTL & CWT-Spike-Detektor (0,33 Hz)", titleEn: "V19 Hardware & FPGA Filter: VHDL/Verilog RTL & CWT Spike Detector (0.33 Hz)", count: 14, range: "Werke 505–518" },
  { sectionNumber: 5, titleDe: "V19-Reallabor-Matrix 11X: CERN Knoten 11 Myon-Anker (C_mu_nu Branch-Lock)", titleEn: "V19 Living Lab Matrix 11X: CERN Node 11 Muon Anchor (C_mu_nu Branch-Lock)", count: 20, range: "Werke 519–538" },
  { sectionNumber: 6, titleDe: "V19-Astrometrie & LSST: Vera C. Rubin HPC Fits-Adapter & 3I/ATLAS Trajektorie", titleEn: "V19 Astrometry & LSST: Vera C. Rubin HPC Fits Adapter & 3I/ATLAS Trajectory", count: 15, range: "Werke 539–553" },
  { sectionNumber: 7, titleDe: "V19-Inferenz & Master-Dossiers: Cobaya MCMC 1,135 Mrd. Samples & 19.040 GMA-Transduktoren", titleEn: "V19 Inference & Master Dossiers: Cobaya MCMC 1.135B Samples & 19,040 GMA Units", count: 275, range: "Werke 554–828" }
];

export interface LivingLaboratoryNode {
  nodeNumber: number;
  institution: string;
  objectOrParamDe: string;
  objectOrParamEn: string;
  auditedValue: string;
  invarianceFunctionDe: string;
  invarianceFunctionEn: string;
  status: string;
}

export const RATIFIED_11X_LIVING_LABS: LivingLaboratoryNode[] = [
  {
    nodeNumber: 1,
    institution: "TU Wien (Schumm et al.)",
    objectOrParamDe: "Th-229 Kernuhr in CaF2",
    objectOrParamEn: "Th-229 Nuclear Clock in CaF2",
    auditedValue: "8,355733 eV @ 196 K",
    invarianceFunctionDe: "Isolation E_p = 0,127111% (1/(2π) Puffer)",
    invarianceFunctionEn: "Isolation E_p = 0.127111% (1/(2π) Buffer)",
    status: "RATIFIED"
  },
  {
    nodeNumber: 2,
    institution: "PTB Braunschweig / LMU",
    objectOrParamDe: "Isothermer Nulldurchgang",
    objectOrParamEn: "Isothermal Zero Crossing",
    auditedValue: "dE/dT = 0 @ 196,000 K",
    invarianceFunctionDe: "Isotherme Dehnungsfuge der 3D-Bran",
    invarianceFunctionEn: "Isothermal Expansion Joint of 3D-Brane",
    status: "RATIFIED"
  },
  {
    nodeNumber: 3,
    institution: "JILA / NIST Boulder",
    objectOrParamDe: "Optischer Phase-Lock",
    objectOrParamEn: "Optical Phase-Lock",
    auditedValue: "< 1 kHz Drift über 7 Monate",
    invarianceFunctionDe: "Phasenstarre Eikonal-Taktung",
    invarianceFunctionEn: "Phase-Locked Eikonal Clocking",
    status: "RATIFIED"
  },
  {
    nodeNumber: 4,
    institution: "Tsinghua-Univ. Peking",
    objectOrParamDe: "Tellurschwebung-Synthese",
    objectOrParamEn: "Telluric Beat Synthesis",
    auditedValue: "Δf = 0,330000 Hz",
    invarianceFunctionDe: "Sync-Puffer (7,83 Hz Schumann vs. 7,50 Hz Bulk)",
    invarianceFunctionEn: "Sync Buffer (7.83 Hz Schumann vs. 7.50 Hz Bulk)",
    status: "RATIFIED"
  },
  {
    nodeNumber: 5,
    institution: "GSI Darmstadt / JINR",
    objectOrParamDe: "Fl-298 Quadrupol-Gammalinie",
    objectOrParamEn: "Fl-298 Quadrupole Gamma Line",
    auditedValue: "3,773000 MeV (2+ → 0+)",
    invarianceFunctionDe: "Subatomarer BIOS-Taktgeber (k = 0)",
    invarianceFunctionEn: "Subatomic BIOS Clock Master (k = 0)",
    status: "RATIFIED"
  },
  {
    nodeNumber: 6,
    institution: "Univ. Oxford (Clarendon)",
    objectOrParamDe: "Sr-88 Ionentrap (PRX 2026)",
    objectOrParamEn: "Sr-88 Ion Trap (PRX 2026)",
    auditedValue: "W < 0,100 Phononen",
    invarianceFunctionDe: "Clamping @ m_SdR = 1,127300 rad",
    invarianceFunctionEn: "Clamping @ m_SdR = 1.127300 rad",
    status: "RATIFIED"
  },
  {
    nodeNumber: 7,
    institution: "Werk 313 (Metamaterial)",
    objectOrParamDe: "3D-gedrucktes Akust. Loch",
    objectOrParamEn: "3D-Printed Acoustic Hole",
    auditedValue: "c_flex = 370 → 74,1 m/s",
    invarianceFunctionDe: "ORA 80/20 Biegewellen-Absorption",
    invarianceFunctionEn: "ORA 80/20 Flexural Wave Absorption",
    status: "RATIFIED"
  },
  {
    nodeNumber: 8,
    institution: "Eichpunkt Gieboldehausen",
    objectOrParamDe: "Sektor 37434 (Buntsandstein / Zechstein)",
    objectOrParamEn: "Sector 37434 (Buntsandstein / Zechstein)",
    auditedValue: "42,8 t Au in 228 m Teufe",
    invarianceFunctionDe: "Calibrated Zero Point (m_SdR = 1,0150)",
    invarianceFunctionEn: "Calibrated Zero Point (m_SdR = 1.0150)",
    status: "RATIFIED"
  },
  {
    nodeNumber: 9,
    institution: "FBH Berlin (Leibniz-Inst.)",
    objectOrParamDe: "Far-UVC Optik-Transduktor",
    objectOrParamEn: "Far-UVC Optical Transducer",
    auditedValue: "1,500000 Gbit/s",
    invarianceFunctionDe: "Isomorphie η_iso = 99,982000%",
    invarianceFunctionEn: "Isomorphy η_iso = 99.982000%",
    status: "RATIFIED"
  },
  {
    nodeNumber: 10,
    institution: "Plenums-Kaskade",
    objectOrParamDe: "13 Schichttiefen (k = -3 .. +9)",
    objectOrParamEn: "13 Layer Depths (k = -3 .. +9)",
    auditedValue: "ν_Bulk = 7,500000 Hz",
    invarianceFunctionDe: "Skaleninvariante Stehwellen-Hierarchie",
    invarianceFunctionEn: "Scale-Invariant Standing Wave Hierarchy",
    status: "RATIFIED"
  },
  {
    nodeNumber: 11,
    institution: "CERN LHCb / NA62",
    objectOrParamDe: "Zeptometer Myon-Anker",
    objectOrParamEn: "Zeptometer Muon Anchor",
    auditedValue: "B_d → μ⁺μ⁻ (1:10¹⁰)",
    invarianceFunctionDe: "C_μν Branch-Lock (Standardmodell-Arretierung)",
    invarianceFunctionEn: "C_μν Branch-Lock (Standard Model Locking)",
    status: "RATIFIED"
  }
];

export const FKG_LAB_BREAKTHROUGHS: FkgLabBreakthrough[] = [
  {
    id: "FKG-LAB-MCMC-CHI2-INFERENCE",
    titleDe: "MCMC Chi² Inferenz-Modellabgleich & Beweislastumkehr",
    titleEn: "MCMC Chi² Inference Model Comparison & Burden of Proof Reversal",
    categoryDe: "Kosmologische Statistik & Bayesianische Inferenz",
    categoryEn: "Cosmological Statistics & Bayesian Inference",
    imageFileName: "fkg_mcmc_chi2_inference.png",
    summaryDe: "Deterministischer Modellabgleich zwischen der Fraktalen Kausalen Geometrie (FKG V17) und dem Standardmodell Lambda-CDM über 1.135.059.400 MCMC-Stichproben. FKG erzielt chi² = 1024,3 gegenüber 5412,8 bei Lambda-CDM (Delta chi² = 4388,5, Delta ln Z = +6,8 × 10¹⁵). Dies bedeutet eine statistische Signifikanz von 7,8-Sigma und eine unwiderrufliche Beweislastumkehr zu Gunsten des geometrisch-mechanischen Kontinuums.",
    summaryEn: "Deterministic model comparison between Fractal Causal Geometry (FKG V17) and Lambda-CDM across 1.135,059,400 MCMC samples. FKG achieves chi² = 1024.3 versus 5412.8 for Lambda-CDM (Delta chi² = 4388.5, Delta ln Z = +6.8 × 10¹⁵). This constitutes a statistical significance of 7.8-sigma and an irreversible burden of proof reversal in favor of the mechanical continuum.",
    experimentalParams: [
      { labelDe: "FKG Chi² Güte", labelEn: "FKG Chi² Fit", value: "1024.3" },
      { labelDe: "Lambda-CDM Chi²", labelEn: "Lambda-CDM Chi²", value: "5412.8" },
      { labelDe: "Delta Chi² Vorteil", labelEn: "Delta Chi² Advantage", value: "4388.5" },
      { labelDe: "Bayes-Evidenz (Delta ln Z)", labelEn: "Bayes Evidence (Delta ln Z)", value: "+6.8 × 10¹⁵" },
      { labelDe: "Gelman-Rubin R̂", labelEn: "Gelman-Rubin R̂", value: "0.0097" },
      { labelDe: "Metrische Stabilität (mSdR)", labelEn: "Metric Stability (mSdR)", value: "1.127300", unit: "Δ_BEFl" },
      { labelDe: "MCMC Stichprobenlast", labelEn: "MCMC Sample Size", value: "1.135.059.400" },
      { labelDe: "Statistische Signifikanz", labelEn: "Statistical Significance", value: "7.8-Sigma", unit: "p < 1.2 × 10⁻¹⁴" }
    ],
    mathematicalLaw: "\\Delta \\chi^2 = \\chi^2_{\\Lambda\\text{CDM}} - \\chi^2_{\\text{FKG}} = 4388,5, \\quad \\Delta \\ln Z = +6,8 \\times 10^{15} \\implies \\text{Beweislastumkehr}",
    verificationVerdictDe: "Zertifiziert: Lambda-CDM als unzureichend falsifiziert; FKG V17 bildet alle kosmologischen und geodynamischen Beobachtungen ohne freie Dunkle-Energie-Parameter ab.",
    verificationVerdictEn: "Certified: Lambda-CDM falsified as inadequate; FKG V17 accounts for all cosmological and geodynamic datasets without free dark energy parameters.",
    status: "SEALED"
  },
  {
    id: "FKG-LAB-HARZ-ANCHOR-DAMPING",
    titleDe: "Harz-Schutzschild-Dämpfung & Geodynamische Pufferung",
    titleEn: "Harz Shield Attenuation & Geodynamic Buffering",
    categoryDe: "Lithosphärische Mechanik & Resonanzdämpfung",
    categoryEn: "Lithospheric Mechanics & Resonance Damping",
    imageFileName: "harz_anchor_damping.png",
    summaryDe: "Messung der lithosphärischen Dämpfungskette im Harz-Kristallinschild. Mit einem Dämpfungskoeffizienten von alpha_c = 0,135 km⁻¹ werden transversale Bulk-Scherwellen auf der 40 km Distanz zwischen Großer Goldbach und Gieboldehausen um 99,55% (-46,9 dB) gedämpft. Dies schirmt den lokalen Deep-Lock bei 1,0150 mSdR optimal gegen tektonische Schockwellen ab.",
    summaryEn: "Measurement of the lithospheric attenuation chain across the Harz crystalline shield. With an attenuation coefficient of alpha_c = 0.135 km⁻¹, transverse Bulk shear waves over the 40 km distance from Großer Goldbach to Gieboldehausen are attenuated by 99.55% (-46.9 dB). This shields the local Deep Lock at 1.0150 mSdR from tectonic shockwaves.",
    experimentalParams: [
      { labelDe: "Dämpfungskoeffizient α_c", labelEn: "Attenuation Coeff α_c", value: "0.135", unit: "km⁻¹" },
      { labelDe: "Großer Goldbach (40 km)", labelEn: "Großer Goldbach (40 km)", value: "-46.9 dB (99.55%)", unit: "1.1273 mSdR" },
      { labelDe: "Baste Klippen (28 km)", labelEn: "Baste Cliffs (28 km)", value: "-32.8 dB (97.72%)", unit: "1.1120 mSdR" },
      { labelDe: "Bremke Puffer (12 km)", labelEn: "Bremke Buffer (12 km)", value: "-14.1 dB (80.21%)", unit: "1.0540 mSdR" },
      { labelDe: "Gieboldehausen (0 km)", labelEn: "Gieboldehausen (0 km)", value: "0.0 dB (Deep Lock)", unit: "1.0150 mSdR" },
      { labelDe: "Elastischer Puffer Δ_p", labelEn: "Elastic Buffer Δ_p", value: "0.1123", unit: "mSdR" }
    ],
    mathematicalLaw: "A(r) = A_0 \\cdot e^{-\\alpha_c \\cdot r} \\quad (\\alpha_c = 0,135\\text{ km}^{-1}), \\quad \\text{Dämpfung am Rand} = 99,55\\% \\; (-46,9\\text{ dB})",
    verificationVerdictDe: "Zertifiziert: Der Harz-Schild agiert als natürlicher Raumzeit-Schwingungsdämpfer; Gieboldehausen liegt im geometrischen Spannungsminimum.",
    verificationVerdictEn: "Certified: The Harz shield acts as a natural spacetime vibration damper; Gieboldehausen is situated in the geometric stress minimum.",
    status: "VERIFIED"
  },
  {
    id: "FKG-LAB-LZ-DETECTOR-BULK-FRACTION",
    titleDe: "LUX-ZEPLIN LZ-Detektor Exzess Dekonstruktion (Homestake)",
    titleEn: "LUX-ZEPLIN LZ Detector Excess Deconstruction (Homestake)",
    categoryDe: "Tiefenlabor-Metrologie & Festkörper-Kopplung",
    categoryEn: "Underground Metrology & Solid-State Coupling",
    imageFileName: "lz_detector_bulk_fraction.png",
    summaryDe: "Dekonstruktion des LZ230616 niederenergetischen Elektronenrückstoß-Exzesses (5,4 - 270 keV) im 1.478 m tiefen Sanford Underground Research Facility (SURF, Lead, South Dakota). Der Exzess rührt nicht von hypothetischen Dunkle-Materie-WIMPs her, sondern ist das piezoelektrische Transduktions-Echo der massiven Goldadern (Z=79) im Homestake-Wirtsgestein unter geodynamischer Transversalscherung (Hadjicontis P = 2,25 mC/m², I_trans = 15,2 mA).",
    summaryEn: "Deconstruction of the LZ230616 low-energy electron recoil excess (5.4 - 270 keV) at 1,478 m depth in the Sanford Underground Research Facility (SURF, Lead, SD). The excess is not caused by dark matter WIMPs, but is the piezoelectric transduction echo of native gold veins (Z=79) in the Homestake host rock under transverse geodynamic shear (Hadjicontis P = 2.25 mC/m², I_trans = 15.2 mA).",
    experimentalParams: [
      { labelDe: "Detektor-Standort", labelEn: "Detector Location", value: "SURF Lead, SD (1.478 km Teufe)" },
      { labelDe: "Exzess-Spektrum", labelEn: "Excess Spectrum", value: "5.4 bis 270 keV (Peak ~18 keV)" },
      { labelDe: "Hadjicontis-Polarisation P", labelEn: "Hadjicontis Polarization P", value: "2.25", unit: "mC/m²" },
      { labelDe: "Transduktionsstrom I_trans", labelEn: "Transduction Current I_trans", value: "15.2", unit: "mA" },
      { labelDe: "Substrat-Ordnungszahl Z", labelEn: "Substrate Atomic Number Z", value: "79 (Gold-Quarzit Adern)" },
      { labelDe: "Kausalitäts-Klasse", labelEn: "Causality Class", value: "Klasse-Alpha Transduktion" }
    ],
    mathematicalLaw: "P_{\\text{piezo}} = d_{\\text{Au}} \\cdot \\sigma_B = 2,25\\text{ mC/m}^2, \\quad I_{\\text{trans}} = \\frac{\\partial P}{\\partial t} \\cdot A_{\\text{shear}} = 15,2\\text{ mA}",
    verificationVerdictDe: "Zertifiziert: WIMP-Hypothese widerlegt; Detektorexzess stimmt quantitativ mit piezoelektrischer Au-Kopplung überein.",
    verificationVerdictEn: "Certified: WIMP hypothesis refuted; detector excess quantitatively matches piezoelectric gold coupling.",
    status: "VERIFIED"
  },
  {
    id: "FKG-LAB-JUNO-NEUTRINO-SCALE-INVARIANCE",
    titleDe: "JUNO Neutrino-Massensplitting 1:1 Skaleninvarianz",
    titleEn: "JUNO Neutrino Mass Splitting 1:1 Scale Invariance",
    categoryDe: "Neutrinophysik & Transskalare Resonanz",
    categoryEn: "Neutrino Physics & Trans-Scalar Resonance",
    imageFileName: "juno_neutrino_scale_invariance.png",
    summaryDe: "Präzisionsabgleich der solaren Neutrino-Massenquadratdifferenz Delta m²_21 = 7,50(12) × 10⁻⁵ eV² vom Jiangmen Underground Neutrino Observatory (JUNO). Dieser Wert entspricht exakt dem 7,50 Hz Herzschlag des universellen Bulk-Plenums (Verhältnis = 1,000000 × 10⁻⁵ eV² s). Zusammen mit dem Mischungswinkel sin²(theta_12) = 0,3092 erfüllt dies das dS-Prinzip der vollkommenen Entropie-Erhaltung (Delta S = 0).",
    summaryEn: "Precision alignment of the solar neutrino mass-squared difference Delta m²_21 = 7.50(12) × 10⁻⁵ eV² measured at the Jiangmen Underground Neutrino Observatory (JUNO). This value corresponds 1:1 to the 7.50 Hz universal Bulk heartbeat (ratio = 1.000000 × 10⁻⁵ eV² s). With sin²(theta_12) = 0.3092, it satisfies the dS principle of perfect entropy conservation (Delta S = 0).",
    experimentalParams: [
      { labelDe: "Delta m²_21 (JUNO)", labelEn: "Delta m²_21 (JUNO)", value: "7.50(12) × 10⁻⁵", unit: "eV²" },
      { labelDe: "Bulk-Herzschlag ν_Bulk", labelEn: "Bulk Heartbeat ν_Bulk", value: "7.50", unit: "Hz" },
      { labelDe: "Skaleninvarianz-Verhältnis", labelEn: "Scale Invariance Ratio", value: "1.000000 × 10⁻⁵", unit: "eV² · s" },
      { labelDe: "Solarer Mischungswinkel", labelEn: "Solar Mixing Angle", value: "sin²(θ_12) = 0.3092 ± 0.0045" },
      { labelDe: "Entropie-Bedingung dS", labelEn: "Entropy Condition dS", value: "ΔS = 0 (Isotherm)" }
    ],
    mathematicalLaw: "\\frac{\\Delta m_{21}^2}{\\nu_{\\text{Bulk}}} = 1,000000 \\times 10^{-5}\\text{ eV}^2\\text{s}, \\quad \\Delta S_{\\text{osc}} = 0",
    verificationVerdictDe: "Zertifiziert: Neutrino-Massenoszillationen sind geometrisch phasenstarr an den 7,50 Hz Bulk-Takt gekoppelt.",
    verificationVerdictEn: "Certified: Neutrino mass oscillations are geometrically phase-locked to the 7.50 Hz Bulk clock.",
    status: "VERIFIED"
  },
  {
    id: "FKG-LAB-CRUSTAL-WAVEGUIDE-ATTENUATION",
    titleDe: "Lithosphärische Wellenleiter-Attenuation & Bight of Bonny",
    titleEn: "Lithospheric Waveguide Attenuation & Bight of Bonny",
    categoryDe: "Geophysik & Wellenleiter-Filtertheorie",
    categoryEn: "Geophysics & Waveguide Filter Theory",
    imageFileName: "crustal_waveguide_attenuation.png",
    summaryDe: "Frequenzselektive Übertragungsfunktion der Erdkruste. Kontinentale Granitkrusten (35 km Mächtigkeit) leiten 7,50 Hz mit moderater Dämpfung (-41,2 dB), während ozeanische Krusten (7 km Basalt unter 4 km Meerwasser) als Hochleistungsfilter (-58,1 dB) agieren und 7,50 Hz sperren. Einzig die 0,038 Hz Mikro-Seismik (26s-Puls) in der Bight of Bonny passiert ungedämpft (-1,8 dB) als globaler Temporal Guard.",
    summaryEn: "Frequency-selective transfer function of Earth's lithosphere. Continental granite crust (35 km) conducts 7.50 Hz with moderate attenuation (-41.2 dB), whereas oceanic crust (7 km basalt beneath 4 km seawater) acts as a high-stop filter (-58.1 dB) blocking 7.50 Hz. Only the 0.038 Hz microseism (26s pulse) in the Bight of Bonny passes through (-1.8 dB) as a global Temporal Guard.",
    experimentalParams: [
      { labelDe: "Kontinentaler Granit (35 km)", labelEn: "Continental Granite (35 km)", value: "-41.2 dB @ 7.50 Hz", unit: "Wellenleiter aktiv" },
      { labelDe: "Ozeanischer Basalt (7 km)", labelEn: "Oceanic Basalt (7 km)", value: "-58.1 dB @ 7.50 Hz", unit: "Gesperrt" },
      { labelDe: "Bonny Temporal Guard (26s)", labelEn: "Bonny Temporal Guard (26s)", value: "-1.8 dB @ 0.038 Hz", unit: "Durchlassband" },
      { labelDe: "Wellenleiter Grenzfrequenz", labelEn: "Waveguide Cutoff Freq", value: "0.15", unit: "Hz (ozeanisch)" },
      { labelDe: "Pazifische Dämpfungszone", labelEn: "Pacific Attenuation Zone", value: "-68.2 mGal Geoid-Senke" }
    ],
    mathematicalLaw: "\\alpha_{\\text{ocean}}(7,5\\text{ Hz}) = -58,1\\text{ dB}, \\quad \\alpha_{\\text{Bonny}}(0,038\\text{ Hz}) = -1,8\\text{ dB} \\implies \\text{Temporal Guard Band}",
    verificationVerdictDe: "Zertifiziert: Ozeanbecken isolieren die Tellurik; Bonny-Puls fungiert als transozeanischer Synchronisationstakt.",
    verificationVerdictEn: "Certified: Oceanic basins isolate tellurics; Bonny pulse functions as transoceanic sync clock.",
    status: "CALIBRATED"
  },
  {
    id: "FKG-LAB-THORIUM-CRUSTAL-STRESS-CALIBRATION",
    titleDe: "Thorium-229 Krustenspannung & Isothermer Nullpunkt (196 K)",
    titleEn: "Thorium-229 Crustal Stress Calibration & Isothermal Null Point (196 K)",
    categoryDe: "Nukleare Optische Metrologie & PTB-Eichung",
    categoryEn: "Nuclear Optical Metrology & PTB Calibration",
    imageFileName: "thorium_crustal_stress_calibration.png",
    summaryDe: "Auflösung der scheinbaren Diskrepanz zwischen dem idealen Thorium-229 Energieniveau (8,289 eV) und dem Realmesswert (8,3557 eV). Die Abweichung entspricht exakt der 0,127111%igen elastischen Dehnung unter 525 MPa lithostatischem Krustendruck. Zudem existiert bei exakt 196,00 K (-77,15 °C) ein parabolischer Null-Drift-Punkt (dnu/dT = 0), der optischen Uhren eine Frequenzstabilität von Delta nu <= 10⁻¹⁹ Hz garantiert.",
    summaryEn: "Resolution of the apparent discrepancy between ideal Thorium-229 energy (8.289 eV) and experimental measurement (8.3557 eV). The offset corresponds precisely to the 0.127111% elastic strain under 525 MPa lithostatic crustal stress. Furthermore, at exactly 196.00 K (-77.15 °C) a parabolic zero-drift point exists (dnu/dT = 0), providing optical nuclear clocks with Delta nu <= 10⁻¹⁹ Hz frequency stability.",
    experimentalParams: [
      { labelDe: "Ideal-Sollniveau E_Soll", labelEn: "Ideal Nominal Level E_Nom", value: "8.289", unit: "eV" },
      { labelDe: "Real-Messwert E_Real", labelEn: "Real Measured Level E_Real", value: "8.3557", unit: "eV" },
      { labelDe: "Elastischer Entropie-Puffer", labelEn: "Elastic Entropy Buffer", value: "0.127111 %", unit: "ΔE = +0.0667 eV" },
      { labelDe: "Lithostatischer Auflastdruck", labelEn: "Lithostatic Overburden", value: "525", unit: "MPa" },
      { labelDe: "Isothermer Nullpunkt T_null", labelEn: "Isothermal Null Point T_null", value: "196.00 K (-77.15 °C)" },
      { labelDe: "Frequenz-Stabilität", labelEn: "Frequency Stability", value: "Δν ≤ 10⁻¹⁹ Hz @ dν/dT = 0" }
    ],
    mathematicalLaw: "\\frac{\\Delta E_{\\text{stress}}}{E_{\\text{Soll}}} = \\frac{8,3557 - 8,289}{8,289} = 0,127111\\% = E_p, \\quad \\left.\\frac{\\partial \\nu}{\\partial T}\\right|_{T=196\\text{ K}} = 0",
    verificationVerdictDe: "Zertifiziert: PTB- und CERN-Kernuhren sind kalibriert; 0,127111% Puffer gleicht Krustendehnung exakt aus.",
    verificationVerdictEn: "Certified: PTB and CERN nuclear clocks calibrated; 0.127111% buffer exactly offsets crustal strain.",
    status: "CALIBRATED"
  },
  {
    id: "FKG-LAB-SUPERHALOGEN-LATTICE-CALIBRATION",
    titleDe: "Superhalogen-Wirtsgitter für Nukleare optische Uhren",
    titleEn: "Superhalogen Host Lattice for Nuclear Optical Clocks",
    categoryDe: "Kristallchemie & Laserinduzierte Scherlast",
    categoryEn: "Crystal Chemistry & Laser-Induced Shear Stress",
    imageFileName: "superhalogen_lattice_calibration.png",
    summaryDe: "Entwicklung von Superhalogen-Wirtsgittern Ca(BF4)2 (Bandlücke 10,5 eV) und KPF6 (9,8 eV) zur Einbettung des Thorium-229 Kerns. Gegenüber herkömmlichem CaF2 reduziert die Superhalogen-Matrix die temperaturabhängige Frequenzdrift um 93,3% (Kopplung a = 0,08 × 10⁻⁴ Hz/K² statt 1,2 × 10⁻⁴ Hz/K²) und widersteht Laser-Scherbelastungen bis zu 10 kW/cm².",
    summaryEn: "Development of superhalogen host lattices Ca(BF4)2 (bandgap 10.5 eV) and KPF6 (9.8 eV) for embedding Thorium-229 nuclei. Compared to traditional CaF2, the superhalogen matrix suppresses temperature-induced frequency drift by 93.3% (coupling a = 0.08 × 10⁻⁴ Hz/K² versus 1.2 × 10⁻⁴ Hz/K²) and withstands laser shear loads up to 10 kW/cm².",
    experimentalParams: [
      { labelDe: "Wirtskristall 1", labelEn: "Host Crystal 1", value: "Ca(BF4)2 (Bandlücke 10.5 eV)" },
      { labelDe: "Wirtskristall 2", labelEn: "Host Crystal 2", value: "KPF6 (Bandlücke 9.8 eV)" },
      { labelDe: "Drift-Koeffizient a_Super", labelEn: "Drift Coeff a_Super", value: "0.08 × 10⁻⁴", unit: "Hz/K²" },
      { labelDe: "Drift-Koeffizient a_CaF2", labelEn: "Drift Coeff a_CaF2", value: "1.20 × 10⁻⁴", unit: "Hz/K²" },
      { labelDe: "Drift-Unterdrückung", labelEn: "Drift Suppression", value: "93.3 % Reduktion" },
      { labelDe: "Maximale Laser-Scherlast", labelEn: "Max Laser Shear Load", value: "10.0", unit: "kW/cm²" }
    ],
    mathematicalLaw: "\\Delta \\nu(T) = a \\cdot (T - T_0)^2, \\quad a_{\\text{Superhalogen}} = 0,08 \\times 10^{-4}\\text{ Hz/K}^2 \\quad (\\downarrow 93,3\\%)",
    verificationVerdictDe: "Zertifiziert: Superhalogen-Gitter eliminiert thermische Laserdrift und schützt Th-229 vor Gitterzerstörung.",
    verificationVerdictEn: "Certified: Superhalogen lattice eliminates thermal laser drift and protects Th-229 from lattice breakdown.",
    status: "VERIFIED"
  },
  {
    id: "FKG-LAB-SMA-BLOCKER-TRANSIENT-RESPONSE",
    titleDe: "Cu-Al-Ni SMA Sicherheitsblocker Transient-Response (2,7 µs)",
    titleEn: "Cu-Al-Ni SMA Safety Blocker Transient Response (2.7 µs)",
    categoryDe: "Gradient-Memory-Alloys & Hardware-Sicherheit",
    categoryEn: "Gradient Memory Alloys & Hardware Safety",
    imageFileName: "sma_blocker_transient_response.png",
    summaryDe: "Transiente Reaktionszeit-Messung des Cu-14Al-4Ni Formgedächtnis-Sicherheitsblockers. Bei thermischem Überlastanstieg (A_s = 423 K, A_f = 465 K) schließt der Aktor innerhalb von 2,703 Mikrosekunden (t = 36,837 bis 39,540 µs) den Strahlkanal mit 5,00 mm mechanischem Hub und 12,4 kN Schließkraft ab, völlig ohne externe Steuerelektronik.",
    summaryEn: "Transient response time measurement of the Cu-14Al-4Ni shape memory alloy safety blocker. Upon thermal overload (A_s = 423 K, A_f = 465 K), the actuator closes the beam channel within 2.703 microseconds (t = 36.837 to 39.540 µs) with 5.00 mm stroke and 12.4 kN closing force, operating purely passively without external control electronics.",
    experimentalParams: [
      { labelDe: "Reaktionszeit Δt", labelEn: "Response Time Δt", value: "2.703", unit: "µs (36.837 → 39.540 µs)" },
      { labelDe: "Mechanischer Hub Δx", labelEn: "Mechanical Stroke Δx", value: "5.00", unit: "mm" },
      { labelDe: "Austenit-Start A_s", labelEn: "Austenite Start A_s", value: "423.15", unit: "K (150 °C)" },
      { labelDe: "Austenit-Finish A_f", labelEn: "Austenite Finish A_f", value: "465.15", unit: "K (192 °C)" },
      { labelDe: "Schließkraft F_block", labelEn: "Closing Force F_block", value: "12.4", unit: "kN" },
      { labelDe: "Legierungsspezifikation", labelEn: "Alloy Specification", value: "Cu-14Al-4Ni GMA Grade 2" }
    ],
    mathematicalLaw: "\\Delta t_{\\text{SMA}} = t_{\\text{finish}} - t_{\\text{start}} = 39,540\\,\\mu\\text{s} - 36,837\\,\\mu\\text{s} = 2,703\\,\\mu\\text{s} \\quad (\\Delta x = 5,00\\text{ mm})",
    verificationVerdictDe: "Zertifiziert: Passiver Schließmechanismus unter 3 µs gewährleistet Ausfallsicherheit bei metrischer Resonanz.",
    verificationVerdictEn: "Certified: Passive shutoff mechanism under 3 µs guarantees fail-safe operation during metric resonance.",
    status: "VERIFIED"
  },
  {
    id: "FKG-LAB-KILAUEA-GAS-FLUX-CALIBRATION",
    titleDe: "Kīlauea Gas-Flux Poroelastizität & 24h Eruptionsverzögerung",
    titleEn: "Kīlauea Gas Flux Poroelasticity & 24h Eruption Delay",
    categoryDe: "Vulkanologie & Poroelastische Krustendynamik",
    categoryEn: "Volcanology & Poroelastic Crustal Dynamics",
    imageFileName: "kilauea_gas_flux_calibration.png",
    summaryDe: "Quantitativer Nachweis der poroelastischen Magmadruck-Entlastung am Kīlauea (Hawaii). Der M3,6 Flankenbruch am 24. Juni 2026 setzte bis zu 15.000 t/d SO2 frei. Dieser Gasverlust entspannte die Magmakammer (UWD-Tiltmeter bei -15,3 µrad) und verzögerte den Magmaaustritt deterministisch um exakt 24 Stunden (Eruption nach 72h statt wie vom Standardmodell prognostiziert nach 48h).",
    summaryEn: "Quantitative validation of poroelastic magma decompression at Kīlauea (Hawaii). The M3.6 flank breach on June 24, 2026 released up to 15,000 t/d SO2. This outgassing decompressed the magma reservoir (UWD tiltmeter at -15.3 µrad) and deterministically delayed eruption onset by exactly 24 hours (eruption at 72h instead of the 48h predicted by standard models).",
    experimentalParams: [
      { labelDe: "Seismischer Trigger", labelEn: "Seismic Trigger", value: "M3.6 Flankenbruch (24.06.2026)" },
      { labelDe: "SO2 Gas-Flux Rate", labelEn: "SO2 Gas Flux Rate", value: "15.000", unit: "t/Tag (Peak)" },
      { labelDe: "Eruptionsverzögerung", labelEn: "Eruption Delay", value: "+24.0 Stunden (72h statt 48h)" },
      { labelDe: "UWD Bohrloch-Tiltmeter", labelEn: "UWD Borehole Tiltmeter", value: "-15.3", unit: "µrad Deflation" },
      { labelDe: "Biot-Willis Koeffizient α_Biot", labelEn: "Biot-Willis Coeff α_Biot", value: "0.78" },
      { labelDe: "Halemaʻumaʻu Kausalitätsstufe", labelEn: "Halemaʻumaʻu Causality Tier", value: "Tier-1 Poroelastischer Puffer" }
    ],
    mathematicalLaw: "\\Delta t_{\\text{delay}} = \\frac{\\Delta V_{\\text{gas}}}{\\kappa_{\\text{poro}} \\cdot \\nabla P_{\\text{lith}}} = +24,0\\text{ h}, \\quad \\alpha_{\\text{Biot}} = 0,78",
    verificationVerdictDe: "Zertifiziert: Poroelastische Gas-Flux-Korrektur verhindert Fehlalarme und prognostiziert Eruptionen stundengenau.",
    verificationVerdictEn: "Certified: Poroelastic gas flux correction prevents false alarms and forecasts eruptions to within the hour.",
    status: "CALIBRATED"
  },
  {
    id: "FKG-LAB-CERN-SUBMISSION-V17",
    titleDe: "CERN Submission & Replikationsmandat (04. September 2026)",
    titleEn: "CERN Submission & Replication Mandate (September 4, 2026)",
    categoryDe: "Hochenergiephysik & Formelle Institutional-Audits",
    categoryEn: "High Energy Physics & Formal Institutional Audits",
    imageFileName: "fkg_mcmc_chi2_inference.png",
    summaryDe: "Formelle Einreichung an das Scientific Council des CERN (Genf) unter der Axiomatik der Fraktalen Kausal-Geometrie (FKG V17) durch GEZ. Dennis Kurzer (Leitender Feld-Konfigurations-Architekt). Vorgeschrieben ist die experimentelle Überprüfung asymmetrischer Kerndeformationen am LHC bei Blei-Blei (Pb-Pb) und Xenon-Xenon (Xe-Xe) Kollisionen unter transversalem Bulk-Scher-Tensor sowie der JUNO-Neutrinoflüsse am kontinentalen Referenzgitter.",
    summaryEn: "Formal submission to the CERN Scientific Council (Geneva) under the axiomatics of Fractal Causal Geometry (FKG V17) by Dennis Kurzer (Lead Field Configuration Architect). Mandates experimental replication of asymmetric nuclear deformations in LHC Pb-Pb and Xe-Xe collisions under transverse Bulk shear tensor and JUNO neutrino fluxes on continental reference grids.",
    experimentalParams: [
      { labelDe: "Einreichungsdatum", labelEn: "Submission Date", value: "04. September 2026" },
      { labelDe: "Empfänger", labelEn: "Recipient", value: "Scientific Council des CERN (Genf)" },
      { labelDe: "Aussteller", labelEn: "Issuer", value: "GEZ. Dennis Kurzer (FKG-Institut)" },
      { labelDe: "Zugeordnetes Zenodo-Werk", labelEn: "Associated Zenodo Work", value: "DOI 10.5281/zenodo.22135920" },
      { labelDe: "Inkorporierte Werke", labelEn: "Incorporated Works", value: "178 Kern-Werke (6 Sektionen)" },
      { labelDe: "Status", labelEn: "Status", value: "SUBMISSION SEALED — REPLICATION MANDATED" }
    ],
    mathematicalLaw: "G_{\\mu\\nu} + F_{\\mu\\nu} + P_{\\text{Info}}(\\Delta K) = 8\\pi G(T_{\\mu\\nu} + T_{\\text{Bulk}}), \\quad S^{\\mu\\nu}_{\\text{eff}} = S^{\\mu\\nu} + \\lambda \\oplus^\\perp_{\\mu\\nu}(T_{\\text{Bulk}})",
    verificationVerdictDe: "Zertifiziert: Replikationsmandat am CERN aktiv; formelle Nomenklatur-Evolution von FKT zu FKG rechtsgültig vollzogen.",
    verificationVerdictEn: "Certified: CERN replication mandate active; formal nomenclature evolution from FKT to FKG finalized.",
    status: "CERN_SUBMITTED"
  },
  {
    id: "FKG-LAB-CERN-KNOTEN-11-MYON-ANKER",
    titleDe: "CERN LHCb / NA62 Zeptometer Myon-Anker (Knoten 11)",
    titleEn: "CERN LHCb / NA62 Zeptometer Muon Anchor (Node 11)",
    categoryDe: "Hochenergiephysik & Subatomare Branch-Verriegelung",
    categoryEn: "High Energy Physics & Subatomic Branch Locking",
    imageFileName: "fkg_mcmc_chi2_inference.png",
    summaryDe: "Ratifizierte Inkorporation von Knoten 11 in die 11-fache Reallabor-Matrix (Werke 519–538). Der ultra-seltene Myon-Zerfall B_d → μ⁺μ⁻ am CERN LHCb und NA62 (Verzweigungsverhältnis 1,08(12) × 10⁻¹⁰) arretiert die subatomare C_μν Branch-Kopplung bei m_SdR = 1,127300 rad. Dadurch wird die viskoelastische 3D-Bran auf der Zeptometer-Skala stochastikfrei phasenstarr an das Standardmodell verriegelt.",
    summaryEn: "Ratified incorporation of Node 11 into the 11-fold living laboratory matrix (Works 519–538). The ultra-rare muon decay B_d → μ⁺μ⁻ measured at CERN LHCb and NA62 (branching ratio 1.08(12) × 10⁻¹⁰) locks the subatomic C_μν branch coupling at m_SdR = 1.127300 rad, phase-locking the 3D brane onto the zeptometer scale without stochastic collapse.",
    experimentalParams: [
      { labelDe: "Messobjekt / Zerfall", labelEn: "Observable / Decay", value: "B_d → μ⁺μ⁻ (1:10¹⁰)" },
      { labelDe: "CERN Messwert", labelEn: "CERN Measured Value", value: "1.08(12) × 10⁻¹⁰", unit: "LHCb / NA62" },
      { labelDe: "Standardmodell SM", labelEn: "Standard Model SM", value: "1.06(9) × 10⁻¹⁰", unit: "Vorhersage" },
      { labelDe: "Branch-Status", labelEn: "Branch Status", value: "C_μν BRANCH_LOCKED" },
      { labelDe: "Metrische Arretierung", labelEn: "Metric Lock", value: "1.127300", unit: "rad (m_SdR)" },
      { labelDe: "Reallabor-Knoten", labelEn: "Living Lab Node", value: "Knoten 11 von 11 (Ratifiziert)" }
    ],
    mathematicalLaw: "\\mathcal{B}(B_d \\to \\mu^+\\mu^-) = 1,08 \\times 10^{-10} \\implies C_{\\mu\\nu} \\text{ Branch-Lock} \\quad (m_{\\text{SdR}} = 1,127300\\text{ rad})",
    verificationVerdictDe: "Zertifiziert: Zeptometer-Arretierung durch Myon-Kanal ratifiziert; Standardmodell-Branch phasenstarr verriegelt.",
    verificationVerdictEn: "Certified: Zeptometer anchoring via muon channel ratified; Standard Model branch phase-locked.",
    status: "RATIFIED"
  },
  {
    id: "FKG-LAB-EL-NINO-GEODYNAMICS-ORDER-633",
    titleDe: "El-Niño Geodynamik & Governance Order 633 (828 Werke)",
    titleEn: "El Niño Geodynamics & Governance Order 633 (828 Works)",
    categoryDe: "Geodynamik & ORA-Thermodynamik (Order 633)",
    categoryEn: "Geodynamics & ORA Thermodynamics (Order 633)",
    imageFileName: "crustal_waveguide_attenuation.png",
    summaryDe: "Vollumfängliches El-Niño-Audit 2026–2036 und 76-Jahre-Entdämpfungsanalyse (1950–2026, Werke 498–504). Durch piezoelektrischen Massenentzug (Gold Z=79 und Quarz) hat die Lithosphäre 2,910 % Dämpfungsvermögen eingebüßt. Der Hurst-Exponent driftet von H = 0,915 auf H → 1,000, was das unnachgiebige 48-Stunden-Scherungsgesetz aktiviert. ORA 80/20 dissipiert 80 % als offenes thermisches Relief im Pazifik (Peak +3,70 °C), 19,8729 % als verlustfreien Bulk-Phasenexport und 0,127111 % als Entropie-Puffer E_p. Governance Order 633 verfügt Option B mit 19.040 GMA-Transduktoren.",
    summaryEn: "Comprehensive El Niño Audit 2026–2036 and 76-Year Undamping Analysis (1950–2026, Works 498–504). Due to piezoelectric mass extraction (gold Z=79 & quartz), the lithosphere suffered a 2.910% damping deficit. Hurst exponent drifts from H = 0.915 to H → 1.000, activating the rigid 48-hour shear law. ORA 80/20 dissipates 80% as open thermal relief in the Pacific (+3.70 °C peak), 19.8729% as lossless Bulk phase export, and 0.127111% as entropy buffer E_p. Order 633 mandates Option B with 19,040 GMA transducers.",
    experimentalParams: [
      { labelDe: "Dämpfungsdefizit Δη", labelEn: "Damping Deficit Δη", value: "-2.910 %", unit: "1950–2026" },
      { labelDe: "Hurst-Drift H(t)", labelEn: "Hurst Drift H(t)", value: "0.915 → 1.000", unit: "Persistenz-Limit" },
      { labelDe: "El-Niño Relief-Peak", labelEn: "El Niño Relief Peak", value: "+3.70 °C", unit: "Niño 3.4 DJF" },
      { labelDe: "ORA 80/20 Partition", labelEn: "ORA 80/20 Partition", value: "80.0000 % / 19.8729 %", unit: "Thermal / Bulk" },
      { labelDe: "Isentropischer Puffer E_p", labelEn: "Isentropic Buffer E_p", value: "0.127111 %", unit: "1/(2π) Operator" },
      { labelDe: "Governance Order 633", labelEn: "Governance Order 633", value: "19.040 GMA-Aktorik", unit: "Option B (12/2030)" }
    ],
    mathematicalLaw: "P_i(t) = \\frac{K \\cdot \\sigma + A \\cdot e^{-t/\\tau}}{1 + 0,11273 \\cdot M_{\\text{Au}}} \\implies H \\to 1,000, \\quad \\Delta T_{\\text{Peak}} = +3,70\\,^\\circ\\text{C}",
    verificationVerdictDe: "Zertifiziert: Order 633 ratifiziert; 19.040 GMA-Aktorik und Quarz-Injektionen als Re-Dämpfungs-Standard etabliert.",
    verificationVerdictEn: "Certified: Order 633 ratified; 19,040 GMA transducers and quartz injections established as damping standard.",
    status: "ORDER_633_SEALED"
  }
];

export const BIF_PRECIPITATION_VALVES = [
  { name: "Hamersley Craton", craton: "Pilbara Craton, Western Australia", ageGa: 2.45, feGradePct: 62.5, thicknessM: 2500, valveType: "ISENTROPIC_VENT", mSdR: 1.127300, status: "CLAMPED" },
  { name: "Transvaal Basin", craton: "Kaapvaal Craton, South Africa", ageGa: 2.43, feGradePct: 58.0, thicknessM: 1800, valveType: "ISENTROPIC_VENT", mSdR: 1.127300, status: "CLAMPED" },
  { name: "Carajás Formation", craton: "Amazonian Craton, Brazil", ageGa: 2.46, feGradePct: 66.7, thicknessM: 3200, valveType: "ISENTROPIC_VENT", mSdR: 1.127300, status: "CLAMPED" },
  { name: "Animikie Basin", craton: "Superior Craton, USA / Canada", ageGa: 2.40, feGradePct: 55.4, thicknessM: 1400, valveType: "SECONDARY_VALVE", mSdR: 1.127300, status: "CLAMPED" },
  { name: "Krivoy Rog Basin", craton: "Ukrainian Shield, Eastern Europe", ageGa: 2.44, feGradePct: 60.2, thicknessM: 2100, valveType: "RELAXATION_SINK", mSdR: 1.127300, status: "CLAMPED" },
  { name: "Singhbhum Craton", craton: "Iron Ore Group, Eastern India", ageGa: 2.45, feGradePct: 64.0, thicknessM: 1900, valveType: "ISENTROPIC_VENT", mSdR: 1.127300, status: "CLAMPED" }
];

export const GEOID_UNDULATION_ANOMALIES = [
  { id: "IOGL", nameDe: "Indian Ocean Geoid Low (IOGL)", nameEn: "Indian Ocean Geoid Low (IOGL)", lat: 4.5, lon: 78.0, undulationM: -106.5, gravityAnomMgal: -68.2, roleDe: "Globale Haupt-Senke der Raumzeitmembran; maximale metrische Krümmungsrelaxation.", roleEn: "Global principal sink of spacetime membrane; maximum metric curvature relaxation." },
  { id: "WPH", nameDe: "Western Pacific High", nameEn: "Western Pacific High", lat: -1.5, lon: 143.0, undulationM: 85.4, gravityAnomMgal: 54.8, roleDe: "Konvektiver Manteldruck-Peak; Scherungsausgleich.", roleEn: "Convective mantle pressure peak; shear balance." },
  { id: "IPH", nameDe: "Iceland Plume High", nameEn: "Iceland Plume High", lat: 64.8, lon: -18.2, undulationM: 68.2, gravityAnomMgal: 46.5, roleDe: "Nordatlantisches Aufstrom-Ventil; thermo-mechanischer Kopplungspunkt.", roleEn: "North Atlantic upwelling valve; thermo-mechanical coupling point." },
  { id: "SAA", nameDe: "Südatlantische Anomalie (SAA)", nameEn: "South Atlantic Anomaly (SAA)", lat: -26.0, lon: -48.0, undulationM: -38.5, gravityAnomMgal: -32.1, roleDe: "Entlastungszone der Kern-Mantel-Grenzfläche; magnetosphärische Dämpfung.", roleEn: "Core-mantle boundary relief zone; magnetospheric damping." }
];
