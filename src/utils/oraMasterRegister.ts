export const ORA_MASTER_REGISTER_CSV_URL = '/assets/aistudio/fkg_werke_master_register_ab3a148f.csv';
export const ORA_MASTER_REGISTER_FILENAME = 'fkg_werke_master_register_ab3a148f.csv';
export const ORA_MASTER_REGISTER_STORAGE_KEY = 'fkg_ora_master_register_override_v1';

export const ORA_REQUIRED_HEADERS = [
  'Werk_Nr',
  'Titel',
  'Version',
  'Kategorie',
  'Status',
  'Datum',
  'Spanner_ID',
  'DOI_Link',
  'Cloud_Ordner_Link',
  'Pruefsumme',
  'Dokumentations_Typ',
  'Kernergebnis',
  'Pruef_Notiz',
] as const;

export const ORA_MASTER_REGISTER_META = {
  entries: 735,
  minWerkNr: 1,
  maxWerkNr: 839,
  gapsCount: 104,
  latestDate: '2026-12-19',
  latestDateDe: '19.12.2026',
  verifiedCount: 735,
  explicitChecksumCount: 501,
  errataCount: 14,
  categoryCount: 41,
} as const;

export type OraVersionGroup =
  | 'V20'
  | 'V19 Cloud-Nachtrag'
  | 'V19'
  | 'V18'
  | 'V17'
  | 'FKT V4.x'
  | 'Historisch / Sonstige';

export interface OraMasterRecord {
  werkNr: number;
  werkNrRaw: string;
  titel: string;
  version: string;
  versionGroup: OraVersionGroup;
  kategorie: string;
  status: string;
  datum: string;
  dateSortValue: number;
  spannerId: string;
  doiLink: string;
  doiLinks: string[];
  cloudOrdnerLink: string;
  cloudLinks: string[];
  pruefsumme: string;
  dokumentationsTyp: string;
  kernergebnis: string;
  pruefNotiz: string;
  hasChecksum: boolean;
  hasErrata: boolean;
  searchBlob: string;
}

export interface OraRegisterStats {
  total: number;
  minWerkNr: number;
  maxWerkNr: number;
  gapCount: number;
  verifiedCount: number;
  explicitChecksumCount: number;
  errataCount: number;
  categoryCount: number;
  latestIsoDate: string;
  earliestIsoDate: string;
  categories: { name: string; count: number }[];
  versionGroups: { name: string; count: number }[];
  docTypes: { name: string; count: number }[];
}

export interface OraStoredOverride {
  fileName: string;
  importedAt: string;
  csvText: string;
}

export interface OraParseResult {
  records: OraMasterRecord[];
  headers: string[];
  missingHeaders: string[];
}

export function classifyVersionGroup(version: string): OraVersionGroup {
  if (/V20/i.test(version)) return 'V20';
  if (/Cloud-Nachtrag/i.test(version)) return 'V19 Cloud-Nachtrag';
  if (/V19/i.test(version)) return 'V19';
  if (/V18/i.test(version)) return 'V18';
  if (/V17/i.test(version)) return 'V17';
  if (/V4\.4\.4|V4\./i.test(version)) return 'FKT V4.x';
  return 'Historisch / Sonstige';
}

export function extractSafeLinks(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/\s+\/\s+/)
    .map((part) => part.trim())
    .filter((part) => /^https?:\/\//i.test(part));
}

function parseDateSortValue(datum: string): number {
  const trimmed = datum.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const ms = Date.parse(`${trimmed}T00:00:00Z`);
    return Number.isNaN(ms) ? Number.NEGATIVE_INFINITY : ms;
  }
  const bcMatch = trimmed.match(/(\d+)\s*v\.\s*Chr\./i);
  if (bcMatch) {
    const year = parseInt(bcMatch[1], 10);
    return -year * 365.25 * 24 * 60 * 60 * 1000;
  }
  return Number.NEGATIVE_INFINITY;
}

/**
 * Strict RFC4180 CSV parser handling UTF-8 BOM, CRLF/LF newlines, quoted commas,
 * embedded newlines inside quotes, and escaped double quotes ("").
 */
export function parseRfc4180Csv(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else if (c === '\n') {
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return rows;
}

export function parseOraMasterRegisterCsv(csvText: string): OraParseResult {
  const rows = parseRfc4180Csv(csvText);
  if (rows.length === 0) {
    return { records: [], headers: [], missingHeaders: [...ORA_REQUIRED_HEADERS] };
  }

  const headers = rows[0].map((h) => h.trim());
  const headerIndex: Record<string, number> = {};
  headers.forEach((h, i) => {
    headerIndex[h] = i;
  });

  const missingHeaders = ORA_REQUIRED_HEADERS.filter((h) => !(h in headerIndex));
  if (missingHeaders.length > 0) {
    return { records: [], headers, missingHeaders };
  }

  const get = (row: string[], key: (typeof ORA_REQUIRED_HEADERS)[number]) =>
    (row[headerIndex[key]] ?? '').trim();

  const records: OraMasterRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const werkNrRaw = get(row, 'Werk_Nr');
    const parsedNr = Number(werkNrRaw);
    const titel = get(row, 'Titel');
    const version = get(row, 'Version');
    const kategorie = get(row, 'Kategorie');
    const status = get(row, 'Status');
    const datum = get(row, 'Datum');
    const spannerId = get(row, 'Spanner_ID');
    const doiLink = get(row, 'DOI_Link');
    const cloudOrdnerLink = get(row, 'Cloud_Ordner_Link');
    const pruefsumme = get(row, 'Pruefsumme');
    const dokumentationsTyp = get(row, 'Dokumentations_Typ');
    const kernergebnis = get(row, 'Kernergebnis');
    const pruefNotiz = get(row, 'Pruef_Notiz');

    const hasChecksum =
      pruefsumme.length > 0 && pruefsumme.toUpperCase() !== 'NICHT_IM_AUSZUG_AUSGEWIESEN';
    const hasErrata = /errata/i.test(pruefNotiz);

    records.push({
      werkNr: Number.isFinite(parsedNr) ? parsedNr : i,
      werkNrRaw,
      titel,
      version,
      versionGroup: classifyVersionGroup(version),
      kategorie,
      status,
      datum,
      dateSortValue: parseDateSortValue(datum),
      spannerId,
      doiLink,
      doiLinks: extractSafeLinks(doiLink),
      cloudOrdnerLink,
      cloudLinks: extractSafeLinks(cloudOrdnerLink),
      pruefsumme,
      dokumentationsTyp,
      kernergebnis,
      pruefNotiz,
      hasChecksum,
      hasErrata,
      searchBlob: [
        werkNrRaw,
        titel,
        version,
        kategorie,
        status,
        datum,
        spannerId,
        doiLink,
        pruefsumme,
        dokumentationsTyp,
        kernergebnis,
        pruefNotiz,
      ]
        .join(' ')
        .toLowerCase(),
    });
  }

  return { records, headers, missingHeaders: [] };
}

export function computeOraRegisterStats(records: OraMasterRecord[]): OraRegisterStats {
  const catMap = new Map<string, number>();
  const verMap = new Map<string, number>();
  const docMap = new Map<string, number>();
  const uniqueNrs = new Set<number>();

  let minWerkNr = records.length > 0 ? Number.POSITIVE_INFINITY : 0;
  let maxWerkNr = records.length > 0 ? Number.NEGATIVE_INFINITY : 0;
  let verifiedCount = 0;
  let explicitChecksumCount = 0;
  let errataCount = 0;
  const isoDates: string[] = [];

  for (const r of records) {
    if (Number.isFinite(r.werkNr) && /^\d+$/.test(r.werkNrRaw)) {
      uniqueNrs.add(r.werkNr);
      if (r.werkNr < minWerkNr) minWerkNr = r.werkNr;
      if (r.werkNr > maxWerkNr) maxWerkNr = r.werkNr;
    }
    if (/VERIFIZIERT/i.test(r.status)) verifiedCount++;
    if (r.hasChecksum) explicitChecksumCount++;
    if (r.hasErrata) errataCount++;
    if (/^\d{4}-\d{2}-\d{2}$/.test(r.datum)) isoDates.push(r.datum);

    catMap.set(r.kategorie || '—', (catMap.get(r.kategorie || '—') || 0) + 1);
    verMap.set(r.versionGroup, (verMap.get(r.versionGroup) || 0) + 1);
    docMap.set(r.dokumentationsTyp || '—', (docMap.get(r.dokumentationsTyp || '—') || 0) + 1);
  }

  if (!Number.isFinite(minWerkNr)) minWerkNr = 0;
  if (!Number.isFinite(maxWerkNr)) maxWerkNr = 0;

  const span = maxWerkNr >= minWerkNr && uniqueNrs.size > 0 ? maxWerkNr - minWerkNr + 1 : 0;
  const gapCount = Math.max(0, span - uniqueNrs.size);

  isoDates.sort();

  const sortMap = (m: Map<string, number>) =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'de'));

  return {
    total: records.length,
    minWerkNr,
    maxWerkNr,
    gapCount,
    verifiedCount,
    explicitChecksumCount,
    errataCount,
    categoryCount: catMap.size,
    earliestIsoDate: isoDates[0] ?? '—',
    latestIsoDate: isoDates[isoDates.length - 1] ?? '—',
    categories: sortMap(catMap),
    versionGroups: sortMap(verMap),
    docTypes: sortMap(docMap),
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeOraRecordsToCsv(records: OraMasterRecord[]): string {
  const headerLine = ORA_REQUIRED_HEADERS.join(',');
  const bodyLines = records.map((r) =>
    [
      r.werkNrRaw,
      r.titel,
      r.version,
      r.kategorie,
      r.status,
      r.datum,
      r.spannerId,
      r.doiLink,
      r.cloudOrdnerLink,
      r.pruefsumme,
      r.dokumentationsTyp,
      r.kernergebnis,
      r.pruefNotiz,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function loadStoredOraOverride(): OraStoredOverride | null {
  try {
    const raw = localStorage.getItem(ORA_MASTER_REGISTER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OraStoredOverride>;
    if (
      typeof parsed.csvText === 'string' &&
      typeof parsed.fileName === 'string' &&
      typeof parsed.importedAt === 'string'
    ) {
      return parsed as OraStoredOverride;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredOraOverride(override: OraStoredOverride): boolean {
  try {
    localStorage.setItem(ORA_MASTER_REGISTER_STORAGE_KEY, JSON.stringify(override));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredOraOverride(): void {
  try {
    localStorage.removeItem(ORA_MASTER_REGISTER_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}

export function formatIsoDateDe(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}.${m[2]}.${m[1]}`;
}
