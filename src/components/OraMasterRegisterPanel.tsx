import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  Info,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../types';
import {
  ORA_MASTER_REGISTER_CSV_URL,
  ORA_MASTER_REGISTER_FILENAME,
  OraMasterRecord,
  OraStoredOverride,
  clearStoredOraOverride,
  computeOraRegisterStats,
  formatIsoDateDe,
  loadStoredOraOverride,
  parseOraMasterRegisterCsv,
  saveStoredOraOverride,
  serializeOraRecordsToCsv,
  triggerCsvDownload,
} from '../utils/oraMasterRegister';

interface OraMasterRegisterPanelProps {
  lang: Language;
}

type SortKey = 'werkNr_asc' | 'werkNr_desc' | 'date_desc' | 'date_asc' | 'title_asc';

const PAGE_SIZE = 50;

export const OraMasterRegisterPanel: React.FC<OraMasterRegisterPanelProps> = ({ lang }) => {
  const [records, setRecords] = useState<OraMasterRecord[]>([]);
  const [rawCsvText, setRawCsvText] = useState<string>('');
  const [sourceInfo, setSourceInfo] = useState<{
    kind: 'bundled' | 'custom';
    fileName: string;
    importedAt?: string;
    persisted?: boolean;
  }>({
    kind: 'bundled',
    fileName: ORA_MASTER_REGISTER_FILENAME,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Filters & sorting
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedVersionGroup, setSelectedVersionGroup] = useState<string>('ALL');
  const [selectedDocType, setSelectedDocType] = useState<string>('ALL');
  const [onlyErrata, setOnlyErrata] = useState<boolean>(false);
  const [onlyChecksum, setOnlyChecksum] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>('werkNr_desc');
  const [page, setPage] = useState<number>(1);
  const [showGapInfo, setShowGapInfo] = useState<boolean>(false);

  // Selected record detail drawer/modal
  const [selectedRecord, setSelectedRecord] = useState<OraMasterRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadBundledCsv = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(ORA_MASTER_REGISTER_CSV_URL, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const text = await res.text();
      const parsed = parseOraMasterRegisterCsv(text);
      if (parsed.missingHeaders.length > 0) {
        throw new Error(
          lang === 'de'
            ? `Fehlende Pflichtspalten in CSV: ${parsed.missingHeaders.join(', ')}`
            : `Missing required CSV columns: ${parsed.missingHeaders.join(', ')}`
        );
      }
      setRecords(parsed.records);
      setRawCsvText(text);
      setSourceInfo({ kind: 'bundled', fileName: ORA_MASTER_REGISTER_FILENAME });
    } catch (err) {
      setErrorMsg(
        lang === 'de'
          ? `Fehler beim Laden des ORA Master-Registers (${err instanceof Error ? err.message : 'Unbekannter Fehler'}).`
          : `Failed to load ORA Master Register (${err instanceof Error ? err.message : 'Unknown error'}).`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = loadStoredOraOverride();
    if (stored) {
      const parsed = parseOraMasterRegisterCsv(stored.csvText);
      if (parsed.missingHeaders.length === 0 && parsed.records.length > 0) {
        setRecords(parsed.records);
        setRawCsvText(stored.csvText);
        setSourceInfo({
          kind: 'custom',
          fileName: stored.fileName,
          importedAt: stored.importedAt,
          persisted: true,
        });
        setLoading(false);
        return;
      }
      clearStoredOraOverride();
    }
    void loadBundledCsv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => computeOraRegisterStats(records), [records]);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = records.filter((r) => {
      if (selectedCategory !== 'ALL' && r.kategorie !== selectedCategory) return false;
      if (selectedVersionGroup !== 'ALL' && r.versionGroup !== selectedVersionGroup) return false;
      if (selectedDocType !== 'ALL' && r.dokumentationsTyp !== selectedDocType) return false;
      if (onlyErrata && !r.hasErrata) return false;
      if (onlyChecksum && !r.hasChecksum) return false;
      if (q && !r.searchBlob.includes(q)) return false;
      return true;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'werkNr_asc':
          return a.werkNr - b.werkNr;
        case 'werkNr_desc':
          return b.werkNr - a.werkNr;
        case 'date_desc': {
          if (a.dateSortValue !== b.dateSortValue) return b.dateSortValue - a.dateSortValue;
          return b.werkNr - a.werkNr;
        }
        case 'date_asc': {
          if (a.dateSortValue !== b.dateSortValue) return a.dateSortValue - b.dateSortValue;
          return a.werkNr - b.werkNr;
        }
        case 'title_asc':
          return a.titel.localeCompare(b.titel, 'de');
        default:
          return b.werkNr - a.werkNr;
      }
    });

    return list;
  }, [records, searchTerm, selectedCategory, selectedVersionGroup, selectedDocType, onlyErrata, onlyChecksum, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRecords = useMemo(
    () => filteredRecords.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredRecords, currentPage]
  );

  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedCategory, selectedVersionGroup, selectedDocType, onlyErrata, onlyChecksum, sortBy]);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setNoticeMsg(null);

    try {
      const text = await file.text();
      const parsed = parseOraMasterRegisterCsv(text);
      if (parsed.missingHeaders.length > 0) {
        setErrorMsg(
          lang === 'de'
            ? `Import abgelehnt: Es fehlen folgende Pflichtspalten: ${parsed.missingHeaders.join(', ')}`
            : `Import rejected: Missing required columns: ${parsed.missingHeaders.join(', ')}`
        );
        return;
      }
      if (parsed.records.length === 0) {
        setErrorMsg(
          lang === 'de'
            ? 'Import abgelehnt: Die CSV-Datei enthält keine Datenzeilen.'
            : 'Import rejected: The CSV file contains no data rows.'
        );
        return;
      }

      const importedAt = new Date().toLocaleString('de-DE');
      const override: OraStoredOverride = {
        fileName: file.name,
        importedAt,
        csvText: text,
      };
      const persisted = saveStoredOraOverride(override);

      setRecords(parsed.records);
      setRawCsvText(text);
      setSourceInfo({
        kind: 'custom',
        fileName: file.name,
        importedAt,
        persisted,
      });
      setSelectedCategory('ALL');
      setSelectedVersionGroup('ALL');
      setSelectedDocType('ALL');
      setOnlyErrata(false);
      setOnlyChecksum(false);
      setSearchTerm('');
      setPage(1);

      setNoticeMsg(
        lang === 'de'
          ? `Neues Master-Register "${file.name}" übernommen (${parsed.records.length} Einträge)${persisted ? ' und lokal gespeichert.' : ' (nur für diese Sitzung aktiv, da Browser-Speicherlimit erreicht).'}`
          : `Imported new master register "${file.name}" (${parsed.records.length} entries)${persisted ? ' and saved locally.' : ' (active for this session only; browser storage limit reached).'}`
      );
    } catch (err) {
      setErrorMsg(
        lang === 'de'
          ? `Fehler beim Einlesen der CSV-Datei (${err instanceof Error ? err.message : 'Unbekannt'}).`
          : `Error reading CSV file (${err instanceof Error ? err.message : 'Unknown'}).`
      );
    }
  };

  const handleResetToBundled = async () => {
    clearStoredOraOverride();
    setNoticeMsg(null);
    setSelectedRecord(null);
    await loadBundledCsv();
    setNoticeMsg(
      lang === 'de'
        ? 'Auf das eingebundene offizielle ORA Master-Register zurückgesetzt.'
        : 'Reset to the bundled official ORA Master Register.'
    );
  };

  const handleDownloadActiveCsv = () => {
    const content = rawCsvText || serializeOraRecordsToCsv(records);
    const bomContent = content.charCodeAt(0) === 0xfeff ? content : '\uFEFF' + content;
    triggerCsvDownload(bomContent, sourceInfo.fileName || ORA_MASTER_REGISTER_FILENAME);
  };

  const handleDownloadFilteredCsv = () => {
    const content = serializeOraRecordsToCsv(filteredRecords);
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerCsvDownload(content, `fkg_ora_master_register_filter_${filteredRecords.length}_${dateTag}.csv`);
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedCategory !== 'ALL' ||
    selectedVersionGroup !== 'ALL' ||
    selectedDocType !== 'ALL' ||
    onlyErrata ||
    onlyChecksum;

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSelectedVersionGroup('ALL');
    setSelectedDocType('ALL');
    setOnlyErrata(false);
    setOnlyChecksum(false);
  };

  return (
    <div className="space-y-4 font-mono text-xs">
      {/* Header & Ongoing Maintenance Actions */}
      <div className="bg-[#0a0f1e] border border-[#00ff9d]/40 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <FileSpreadsheet className="w-5 h-5 text-[#00ff9d]" />
              <h3 className="text-lg font-bold text-white">
                {lang === 'de'
                  ? 'ORA Master-Register (Fortlaufende CSV-Quelle)'
                  : 'ORA Master Register (Ongoing CSV Source)'}
              </h3>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  sourceInfo.kind === 'custom'
                    ? 'bg-[#ffcc33]/20 border-[#ffcc33]/50 text-[#ffdb66]'
                    : 'bg-[#00ff9d]/15 border-[#00ff9d]/40 text-[#00ff9d]'
                }`}
              >
                {sourceInfo.kind === 'custom'
                  ? lang === 'de'
                    ? `Lokal aktualisiert: ${sourceInfo.fileName}`
                    : `Locally updated: ${sourceInfo.fileName}`
                  : lang === 'de'
                    ? `Standard-Register • Stand ${formatIsoDateDe(stats.latestIsoDate)}`
                    : `Official Register • As of ${stats.latestIsoDate}`}
              </span>
            </div>
            <p className="text-[11px] text-[#c8d8f0]/80 max-w-4xl leading-relaxed">
              {lang === 'de'
                ? 'Direkt aus der offiziellen CSV-Masterdatei geladen — sämtliche 13 Spalten, DOI- & Drive-Links, Prüfsummen und Order-633-Errata-Vermerke werden unverändert abgebildet. Zukünftige Stände können per CSV-Import fortlaufend eingelesen werden.'
                : 'Loaded directly from the official CSV master file — all 13 columns, DOI & Drive links, checksums, and Order 633 errata notes are displayed verbatim. Future revisions can be imported continuously via CSV upload.'}
            </p>
            {sourceInfo.importedAt && (
              <p className="text-[10px] text-[#ffcc33]">
                {lang === 'de'
                  ? `Importiert am ${sourceInfo.importedAt} • ${sourceInfo.persisted ? 'Im Browser gespeichert' : 'Temporär aktiv'}`
                  : `Imported ${sourceInfo.importedAt} • ${sourceInfo.persisted ? 'Saved in browser' : 'Active temporarily'}`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsv}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-[#00d4ff]/20 hover:bg-[#00d4ff]/30 border border-[#00d4ff]/50 text-[#00d4ff] rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title={
                lang === 'de'
                  ? 'Neuere Revision der ORA Master-Register-CSV laden'
                  : 'Load a newer revision of the ORA Master Register CSV'
              }
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? 'Neue CSV einlesen' : 'Import Newer CSV'}</span>
            </button>

            <button
              onClick={handleDownloadActiveCsv}
              className="px-3 py-1.5 bg-[#00ff9d] hover:bg-[#00ff9d]/85 text-[#050810] rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? 'Master-CSV' : 'Master CSV'}</span>
            </button>

            {hasActiveFilters && (
              <button
                onClick={handleDownloadFilteredCsv}
                className="px-3 py-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] border border-[#00ff9d]/40 text-[#00ff9d] rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {lang === 'de'
                    ? `Auswahl (${filteredRecords.length})`
                    : `Filtered (${filteredRecords.length})`}
                </span>
              </button>
            )}

            {sourceInfo.kind === 'custom' && (
              <button
                onClick={handleResetToBundled}
                className="px-3 py-1.5 bg-[#ffcc33]/15 hover:bg-[#ffcc33]/25 border border-[#ffcc33]/40 text-[#ffcc33] rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? 'Standard laden' : 'Reset Default'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">
              {lang === 'de' ? 'Verifizierte Einträge' : 'Verified Entries'}
            </span>
            <span className="text-lg font-bold text-[#00ff9d]">{stats.total}</span>
            <span className="text-[10px] text-[#5a6a8a] block">
              {stats.verifiedCount} VERIFIZIERT
            </span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#5a6a8a] uppercase">
                {lang === 'de' ? 'Werk-Nummernkreis' : 'Work Number Span'}
              </span>
              <button
                onClick={() => setShowGapInfo((prev) => !prev)}
                className="text-[#00d4ff] hover:text-white cursor-pointer"
                title={lang === 'de' ? 'Hinweis zu Nummern-Lücken anzeigen' : 'Show numbering gap note'}
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-lg font-bold text-white">
              {stats.minWerkNr}–{stats.maxWerkNr}
            </span>
            <span className="text-[10px] text-[#ffcc33] block">
              {stats.gapCount} {lang === 'de' ? 'offene Lücken' : 'open gaps'}
            </span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">
              {lang === 'de' ? 'Mit Prüfsumme / ID' : 'With Checksum / ID'}
            </span>
            <span className="text-lg font-bold text-[#00d4ff]">{stats.explicitChecksumCount}</span>
            <span className="text-[10px] text-[#5a6a8a] block">
              {Math.max(0, stats.total - stats.explicitChecksumCount)}{' '}
              {lang === 'de' ? 'ohne Auszug-Hash' : 'not in extract'}
            </span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">
              {lang === 'de' ? 'Errata-Vermerke' : 'Errata Notes'}
            </span>
            <span className="text-lg font-bold text-[#ffcc33]">{stats.errataCount}</span>
            <span className="text-[10px] text-[#5a6a8a] block">Order 633</span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">
              {lang === 'de' ? 'Kategorien' : 'Categories'}
            </span>
            <span className="text-lg font-bold text-white">{stats.categoryCount}</span>
            <span className="text-[10px] text-[#5a6a8a] block">
              {stats.versionGroups.length} {lang === 'de' ? 'Versionsgruppen' : 'version groups'}
            </span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">
              {lang === 'de' ? 'Letzter Stand' : 'Latest Date'}
            </span>
            <span className="text-lg font-bold text-[#00ff9d]">
              {formatIsoDateDe(stats.latestIsoDate)}
            </span>
            <span className="text-[10px] text-[#5a6a8a] block">
              {lang === 'de' ? `ab ${formatIsoDateDe(stats.earliestIsoDate)}` : `from ${stats.earliestIsoDate}`}
            </span>
          </div>
        </div>

        {/* Transparent explanation about gaps */}
        {showGapInfo && (
          <div className="bg-[#050810] border border-[#00d4ff]/40 rounded-lg p-3 flex items-start gap-2.5 text-[11px] text-[#c8d8f0]">
            <Info className="w-4 h-4 text-[#00d4ff] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-white">
                {lang === 'de'
                  ? `Hinweis zum Nummernkreis (${stats.minWerkNr}–${stats.maxWerkNr})`
                  : `Note on Number Range (${stats.minWerkNr}–${stats.maxWerkNr})`}
              </p>
              <p className="text-[#c8d8f0]/80 leading-relaxed">
                {lang === 'de'
                  ? `Die offizielle CSV enthält ${stats.total} eindeutig verifizierte Datensätze im Bereich Werk_Nr ${stats.minWerkNr} bis ${stats.maxWerkNr}. Die Differenz von ${stats.gapCount} Nummern entspricht bereinigten Dubletten oder offenen Register-Lücken — es werden keinerlei fehlende Einträge ergänzt oder erfunden.`
                  : `The official CSV contains ${stats.total} uniquely verified rows spanning Werk_Nr ${stats.minWerkNr} to ${stats.maxWerkNr}. The ${stats.gapCount}-number difference reflects removed duplicates or open register gaps — no missing entries are fabricated.`}
              </p>
            </div>
            <button
              onClick={() => setShowGapInfo(false)}
              className="text-[#5a6a8a] hover:text-white ml-auto cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="bg-[#2a1215] border border-[#ff4d6d]/50 rounded-lg p-3 flex items-center gap-2 text-[#ff8fa3]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {noticeMsg && (
          <div className="bg-[#092119] border border-[#00ff9d]/40 rounded-lg p-3 flex items-center gap-2 text-[#00ff9d]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{noticeMsg}</span>
            <button
              onClick={() => setNoticeMsg(null)}
              className="ml-auto text-[#00ff9d]/70 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-5">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5a6a8a]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                lang === 'de'
                  ? 'Suche: Werk_Nr, Titel, Spanner-ID, Prüfsumme, Errata, DOI...'
                  : 'Search: Werk_Nr, title, Spanner ID, checksum, errata, DOI...'
              }
              className="w-full bg-[#050810] border border-[#1a2540] rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff]"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#050810] border border-[#1a2540] rounded-lg px-2.5 py-2 text-xs text-[#c8d8f0] focus:outline-none focus:border-[#00d4ff]"
            >
              <option value="ALL">
                {lang === 'de' ? `Alle Kategorien (${stats.categoryCount})` : `All Categories (${stats.categoryCount})`}
              </option>
              {stats.categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={selectedVersionGroup}
              onChange={(e) => setSelectedVersionGroup(e.target.value)}
              className="w-full bg-[#050810] border border-[#1a2540] rounded-lg px-2.5 py-2 text-xs text-[#c8d8f0] focus:outline-none focus:border-[#00d4ff]"
            >
              <option value="ALL">{lang === 'de' ? 'Alle Versionen' : 'All Versions'}</option>
              {stats.versionGroups.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.count})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-2.5 text-[#5a6a8a] pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="w-full bg-[#050810] border border-[#1a2540] rounded-lg pl-8 pr-2 py-2 text-xs text-[#c8d8f0] focus:outline-none focus:border-[#00d4ff]"
              >
                <option value="werkNr_desc">{lang === 'de' ? 'Werk-Nr. ↓ (Neueste)' : 'Work No. ↓'}</option>
                <option value="werkNr_asc">{lang === 'de' ? 'Werk-Nr. ↑ (1→839)' : 'Work No. ↑'}</option>
                <option value="date_desc">{lang === 'de' ? 'Datum ↓ (Neueste)' : 'Date ↓'}</option>
                <option value="date_asc">{lang === 'de' ? 'Datum ↑ (Älteste)' : 'Date ↑'}</option>
                <option value="title_asc">{lang === 'de' ? 'Titel A–Z' : 'Title A–Z'}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#5a6a8a]" />
            <select
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              className="bg-[#050810] border border-[#1a2540] rounded-lg px-2.5 py-1 text-[11px] text-[#c8d8f0] max-w-[260px] focus:outline-none focus:border-[#00d4ff]"
            >
              <option value="ALL">
                {lang === 'de' ? 'Alle Dokumentations-Typen' : 'All Documentation Types'}
              </option>
              {stats.docTypes.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.count})
                </option>
              ))}
            </select>

            <button
              onClick={() => setOnlyErrata((prev) => !prev)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                onlyErrata
                  ? 'bg-[#ffcc33]/25 border-[#ffcc33] text-[#ffdb66]'
                  : 'bg-[#050810] border-[#1a2540] text-[#7e92b2] hover:text-white'
              }`}
            >
              {lang === 'de' ? `Nur Errata-Vermerke (${stats.errataCount})` : `Errata Only (${stats.errataCount})`}
            </button>

            <button
              onClick={() => setOnlyChecksum((prev) => !prev)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                onlyChecksum
                  ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff]'
                  : 'bg-[#050810] border-[#1a2540] text-[#7e92b2] hover:text-white'
              }`}
            >
              {lang === 'de'
                ? `Nur mit Prüfsumme (${stats.explicitChecksumCount})`
                : `Checksum Only (${stats.explicitChecksumCount})`}
            </button>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-2 py-1 text-[11px] text-[#ff8fa3] hover:text-white cursor-pointer"
              >
                {lang === 'de' ? 'Filter zurücksetzen' : 'Clear filters'}
              </button>
            )}
          </div>

          <span className="text-[11px] text-[#7e92b2]">
            {lang === 'de'
              ? `${filteredRecords.length} von ${stats.total} Einträgen • Seite ${currentPage}/${totalPages}`
              : `${filteredRecords.length} of ${stats.total} entries • Page ${currentPage}/${totalPages}`}
          </span>
        </div>
      </div>

      {/* Paginated Master Register Table */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-10 text-center text-[#00d4ff]">
            {lang === 'de' ? 'ORA Master-Register CSV wird geladen...' : 'Loading ORA Master Register CSV...'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[980px]">
              <thead>
                <tr className="bg-[#050810] border-b border-[#1a2540] text-[10px] uppercase tracking-wider text-[#5a6a8a]">
                  <th className="py-3 px-3 w-20">Werk Nr</th>
                  <th className="py-3 px-3 w-28">{lang === 'de' ? 'Datum' : 'Date'}</th>
                  <th className="py-3 px-3 w-[34%]">{lang === 'de' ? 'Titel & Kernergebnis' : 'Title & Core Result'}</th>
                  <th className="py-3 px-3 w-40">{lang === 'de' ? 'Version / Gruppe' : 'Version / Group'}</th>
                  <th className="py-3 px-3 w-40">{lang === 'de' ? 'Kategorie / Typ' : 'Category / Type'}</th>
                  <th className="py-3 px-3 w-36">{lang === 'de' ? 'Status / Hash' : 'Status / Hash'}</th>
                  <th className="py-3 px-3 text-right w-40">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {pageRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#5a6a8a]">
                      {lang === 'de'
                        ? 'Keine Einträge für die aktuellen Filter gefunden.'
                        : 'No entries match the current filters.'}
                    </td>
                  </tr>
                ) : (
                  pageRecords.map((record) => {
                    const isSelected = selectedRecord?.werkNrRaw === record.werkNrRaw;
                    return (
                      <tr
                        key={`${record.werkNrRaw}-${record.spannerId}`}
                        onClick={() => setSelectedRecord(record)}
                        className={`cursor-pointer transition-colors align-top ${
                          isSelected ? 'bg-[#00d4ff]/10' : 'hover:bg-[#1a2540]/45'
                        }`}
                      >
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="text-[#00d4ff] font-bold text-xs">#{record.werkNrRaw}</span>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap text-[#c8d8f0]">
                          {record.datum}
                        </td>

                        <td className="py-2.5 px-3 space-y-1">
                          <div className="text-white font-bold leading-snug line-clamp-2">
                            {record.titel}
                          </div>
                          {record.kernergebnis && (
                            <p className="text-[11px] text-[#7e92b2] leading-snug line-clamp-2">
                              {record.kernergebnis}
                            </p>
                          )}
                          {record.hasErrata && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#ffcc33]/15 border border-[#ffcc33]/40 text-[#ffdb66] text-[10px] font-bold">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Errata (Order 633)
                            </span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#1a2540] text-[#c8d8f0] text-[10px] font-bold">
                            {record.versionGroup}
                          </span>
                          <div className="text-[10px] text-[#5a6a8a] line-clamp-2">{record.version}</div>
                        </td>

                        <td className="py-2.5 px-3 space-y-1">
                          <div className="text-[#c8d8f0] text-[11px] leading-snug">{record.kategorie}</div>
                          <div className="text-[10px] text-[#5a6a8a] line-clamp-2">
                            {record.dokumentationsTyp}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 space-y-1">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d] text-[10px] font-bold">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            {record.status}
                          </span>
                          <div
                            className={`text-[10px] truncate max-w-[140px] ${
                              record.hasChecksum ? 'text-[#00d4ff]' : 'text-[#5a6a8a]'
                            }`}
                            title={record.pruefsumme}
                          >
                            {record.hasChecksum
                              ? record.pruefsumme
                              : lang === 'de'
                                ? 'Nicht im Auszug'
                                : 'Not in extract'}
                          </div>
                        </td>

                        <td
                          className="py-2.5 px-3 text-right whitespace-nowrap space-y-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-col items-end gap-1">
                            {record.doiLinks.map((url, idx) => (
                              <a
                                key={`${record.werkNrRaw}-doi-${idx}`}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#00d4ff]/10 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/40 text-[#00d4ff] text-[10px] font-bold"
                              >
                                <Database className="w-2.5 h-2.5" />
                                <span>{url.includes('zenodo.') ? `DOI ${url.split('zenodo.')[1]}` : 'DOI'}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                            {record.cloudLinks.slice(0, 1).map((url, idx) => (
                              <a
                                key={`${record.werkNrRaw}-cloud-${idx}`}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4285F4]/15 hover:bg-[#4285F4]/30 border border-[#4285F4]/40 text-[#8ab4f8] text-[10px] font-bold"
                              >
                                <span>Drive</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && filteredRecords.length > 0 && (
          <div className="bg-[#050810] border-t border-[#1a2540] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-[#7e92b2]">
              {lang === 'de'
                ? `Einträge ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredRecords.length)} von ${filteredRecords.length}`
                : `Rows ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredRecords.length)} of ${filteredRecords.length}`}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="px-2.5 py-1 rounded bg-[#1a2540] hover:bg-[#2a3a5a] disabled:opacity-40 text-white flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? 'Zurück' : 'Prev'}</span>
              </button>
              <span className="text-white font-bold px-2">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="px-2.5 py-1 rounded bg-[#1a2540] hover:bg-[#2a3a5a] disabled:opacity-40 text-white flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>{lang === 'de' ? 'Weiter' : 'Next'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Full Verbatim Record Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="bg-[#0a0f1e] border border-[#00d4ff]/50 rounded-xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#1a2540] pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[#00d4ff]/20 text-[#00d4ff] font-bold">
                    Werk #{selectedRecord.werkNrRaw}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#00ff9d]/15 border border-[#00ff9d]/40 text-[#00ff9d] font-bold text-[10px]">
                    {selectedRecord.status}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#1a2540] text-[#c8d8f0] text-[10px]">
                    {selectedRecord.versionGroup}
                  </span>
                  <span className="text-[#7e92b2] text-[11px]">{selectedRecord.datum}</span>
                </div>
                <h4 className="text-base font-bold text-white leading-snug">
                  {selectedRecord.titel}
                </h4>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-[#5a6a8a] hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
                <span className="text-[10px] text-[#5a6a8a] uppercase block">Version</span>
                <span className="text-white break-words">{selectedRecord.version || '—'}</span>
              </div>
              <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
                <span className="text-[10px] text-[#5a6a8a] uppercase block">Kategorie</span>
                <span className="text-white break-words">{selectedRecord.kategorie || '—'}</span>
              </div>
              <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
                <span className="text-[10px] text-[#5a6a8a] uppercase block">Dokumentations_Typ</span>
                <span className="text-white break-words">{selectedRecord.dokumentationsTyp || '—'}</span>
              </div>
              <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#5a6a8a] uppercase">Spanner_ID</span>
                  {selectedRecord.spannerId && (
                    <button
                      onClick={() => handleCopy(selectedRecord.spannerId, 'spanner')}
                      className="text-[#00d4ff] hover:text-white flex items-center gap-1 text-[10px] cursor-pointer"
                    >
                      {copiedKey === 'spanner' ? <Check className="w-3 h-3 text-[#00ff9d]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'spanner' ? 'OK' : 'Copy'}</span>
                    </button>
                  )}
                </div>
                <span className="text-[#00d4ff] break-all">{selectedRecord.spannerId || '—'}</span>
              </div>
            </div>

            <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#5a6a8a] uppercase">Pruefsumme</span>
                {selectedRecord.pruefsumme && (
                  <button
                    onClick={() => handleCopy(selectedRecord.pruefsumme, 'checksum')}
                    className="text-[#00d4ff] hover:text-white flex items-center gap-1 text-[10px] cursor-pointer"
                  >
                    {copiedKey === 'checksum' ? <Check className="w-3 h-3 text-[#00ff9d]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'checksum' ? 'OK' : 'Copy'}</span>
                  </button>
                )}
              </div>
              <span className={`break-all ${selectedRecord.hasChecksum ? 'text-[#00ff9d]' : 'text-[#7e92b2]'}`}>
                {selectedRecord.pruefsumme || '—'}
              </span>
            </div>

            <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 space-y-1">
              <span className="text-[10px] text-[#5a6a8a] uppercase block">Kernergebnis</span>
              <p className="text-[#c8d8f0] leading-relaxed whitespace-pre-wrap">
                {selectedRecord.kernergebnis || '—'}
              </p>
            </div>

            <div
              className={`rounded-lg p-3 space-y-1 border ${
                selectedRecord.hasErrata
                  ? 'bg-[#241c09] border-[#ffcc33]/50'
                  : 'bg-[#050810] border-[#1a2540]'
              }`}
            >
              <span
                className={`text-[10px] uppercase flex items-center gap-1.5 font-bold ${
                  selectedRecord.hasErrata ? 'text-[#ffdb66]' : 'text-[#5a6a8a]'
                }`}
              >
                {selectedRecord.hasErrata && <AlertTriangle className="w-3.5 h-3.5" />}
                Pruef_Notiz
              </span>
              <p className="text-[#c8d8f0] leading-relaxed whitespace-pre-wrap">
                {selectedRecord.pruefNotiz || '—'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1a2540]">
              {selectedRecord.doiLinks.map((url, idx) => (
                <a
                  key={`modal-doi-${idx}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/50 text-[#00d4ff] font-bold flex items-center gap-1.5"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{url}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}

              {selectedRecord.cloudLinks.map((url, idx) => (
                <a
                  key={`modal-cloud-${idx}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#4285F4]/15 hover:bg-[#4285F4]/30 border border-[#4285F4]/50 text-[#8ab4f8] font-bold flex items-center gap-1.5"
                >
                  <span>Cloud / Drive</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}

              <button
                onClick={() =>
                  handleCopy(
                    `Werk #${selectedRecord.werkNrRaw} — ${selectedRecord.titel} (${selectedRecord.version}, ${selectedRecord.datum}). ${selectedRecord.doiLink}`,
                    'citation'
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-[#1a2540] hover:bg-[#2a3a5a] text-white font-bold flex items-center gap-1.5 ml-auto cursor-pointer"
              >
                {copiedKey === 'citation' ? (
                  <Check className="w-3.5 h-3.5 text-[#00ff9d]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedKey === 'citation' ? (lang === 'de' ? 'Zitation kopiert' : 'Copied') : (lang === 'de' ? 'Zitation kopieren' : 'Copy Citation')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
