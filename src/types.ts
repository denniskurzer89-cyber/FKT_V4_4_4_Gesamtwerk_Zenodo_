export type Language = 'de' | 'en';

export type ViewTab = 
  | 'fkg_v20_order633'
  | 'doi_overview'
  | 'statements_roadmap'
  | 'thermodynamic' 
  | 'fkg_lab'
  | 'causal' 
  | 'eryq' 
  | 'planetary' 
  | 'solarsystem' 
  | 'matrix' 
  | 'reader' 
  | 'ledger' 
  | 'assistant' 
  | 'localization' 
  | 'volcano' 
  | 'drive' 
  | 'kfem' 
  | 'historic_mcmc' 
  | 'desi_bao';

export interface FKTMetrics {
  gelman_rubin_rhat: number;
  statistical_significance: string;
  causal_fidelity: number;
  effective_samples: number;
  h0_best_fit: number;
  t_bulk_pressure: number;
  delta_log_z_evid: number;
  muon_branch: string;
}

export type FKGMetrics = FKTMetrics;

export interface FKTAxioms {
  F_c: number;
  E_p: number;
  nu_bulk_heartbeat: number;
  r_hat_target: number;
  flerovium_anchor: number;
  nu_earth_schumann: number;
  puffer_delta: number;
  nu_xlayer_target: number;
  shift_target: number;
  elf_micro: number;
  sigma_stability: number;
  lock_cycles: number;
  elf_macro: number;
  phi_squared: number;
  t_bulk_pressure: number;
  delta_befl_limit: number;
  kappa_toroidal: number;
  nabla_t_limit: number;
  k_infinity_target: number;
  muon_anchor_status: string;
  thermodynamic_mode: string;
  waste_heat_limit: number;
  active_h2_sync: number;
  schumann_neutralizer: number;
}

export type FKGAxioms = FKTAxioms;

export interface FkgLabBreakthrough {
  id: string;
  titleDe: string;
  titleEn: string;
  categoryDe: string;
  categoryEn: string;
  imageFileName: string;
  summaryDe: string;
  summaryEn: string;
  experimentalParams: { labelDe: string; labelEn: string; value: string; unit?: string }[];
  mathematicalLaw: string;
  verificationVerdictDe: string;
  verificationVerdictEn: string;
  status: 'VERIFIED' | 'CALIBRATED' | 'SEALED' | 'CERN_SUBMITTED' | 'RATIFIED' | 'ORDER_633_SEALED' | string;
}

export interface AuditRecord {
  id: string;
  titleDe: string;
  titleEn: string;
  category: 'Kosmologie' | 'Kernphysik' | 'Geophysik' | 'Geodynamik' | 'Hardware' | 'Mathematik' | 'System' | 'Historie' | 'Astrophysik & Ephemeriden';
  date: string;
  period?: string;
  status: 'SEALED' | 'VERIFIED' | 'SATURATED' | 'ARRETIERT' | 'HISTORISCH' | string;
  summaryDe: string;
  summaryEn: string;
  keyFindingsDe: string[];
  keyFindingsEn: string[];
  referenceDoi?: string;
  referenceUrl?: string;
  githubCommit?: string;
  imageUrl?: string;
  imageCaptionDe?: string;
  imageCaptionEn?: string;
  mathematicalFormulas?: string[];
}

export interface SCMComparisonData {
  scenarioDe: string;
  scenarioEn: string;
  standardMLAccuracy: number;
  causalFidelityAccuracy: number;
  interventionShift: number;
  observationalErr: number;
}

export interface PlanetaryResonance {
  locationDe: string;
  locationEn: string;
  bulkCouplingFactor: number;
  frequencyHz: number;
  seismicAnomalyPct: number;
  riskLevel: 'Nominal' | 'Elevated' | 'Resonant';
}

export interface ORANomenclatureItem {
  forbiddenIT: string;
  permittedPhysicsDe: string;
  permittedPhysicsEn: string;
  functionalRoleDe: string;
  permittedRoleEn: string;
}

export interface EphemerisRecord {
  date: string;
  utcTime: string;
  p9RaDec: string;
  p10RaDec: string;
  phaseDe: string;
  phaseEn: string;
}
