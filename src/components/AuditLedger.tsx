import React, { useState } from 'react';
import { 
  BookOpen, Search, CheckCircle2, ShieldCheck, Database, FileText, ExternalLink, 
  Filter, Calendar, Layers, Download, Table, LayoutGrid, Printer, Copy, Check, Link,
  X, FileSpreadsheet, Code2, FileCode
} from 'lucide-react';
import { AUDIT_RECORDS } from '../data/fktData';
import { AuditRecord, Language } from '../types';
import { OraMasterRegisterPanel } from './OraMasterRegisterPanel';

interface AuditLedgerProps {
  lang: Language;
}

export const AuditLedger: React.FC<AuditLedgerProps> = ({ lang }) => {
  const [ledgerSection, setLedgerSection] = useState<'ora_register' | 'curated_ledger'>('ora_register');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');
  const [selectedAudit, setSelectedAudit] = useState<AuditRecord | null>(AUDIT_RECORDS[0]);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table'); // Default to full table as requested
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal export states
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'markdown' | 'json' | 'txt'>('csv');
  const [modalCopied, setModalCopied] = useState<boolean>(false);

  const categories = ['ALL', 'System', 'Kernphysik', 'Kosmologie', 'Mechanik & Kontinuum', 'Geophysik', 'Mathematik', 'Historie', 'Astrophysik & Ephemeriden'];
  const periods = [
    { id: 'ALL', labelDe: 'Alle Perioden', labelEn: 'All Eras' },
    { id: '2026', labelDe: '2026 (V14 / V13 / V12)', labelEn: '2026 (V14 / V13 / V12)' },
    { id: '2025', labelDe: '2025 (V2.0 - V4.3)', labelEn: '2025 (V2.0 - V4.3)' },
    { id: '2010 - 2024', labelDe: '2010 - 2024', labelEn: '2010 - 2024' },
    { id: 'Antike', labelDe: 'Antike & Tradierung', labelEn: 'Antiquity & Tradition' }
  ];

  const filteredAudits = AUDIT_RECORDS.filter(record => {
    const title = lang === 'de' ? record.titleDe : record.titleEn;
    const summary = lang === 'de' ? record.summaryDe : record.summaryEn;
    const findings = (lang === 'de' ? record.keyFindingsDe : record.keyFindingsEn).join(' ');
    
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          findings.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (record.referenceDoi && record.referenceDoi.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'ALL' || record.category === selectedCategory;
    const matchesPeriod = selectedPeriod === 'ALL' || record.period === selectedPeriod;
    
    return matchesSearch && matchesCategory && matchesPeriod;
  });

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getExportContent = (format: 'csv' | 'markdown' | 'json' | 'txt') => {
    if (format === 'json') {
      return JSON.stringify(filteredAudits, null, 2);
    }

    if (format === 'markdown') {
      let md = `# FKG V19 / V18 Master Audit-Logbuch & Register (828 Werke)\n`;
      md += `*Export-Datum: ${new Date().toLocaleDateString('de-DE')} | Anz. Audits: ${filteredAudits.length} | Zenodo V19 Gesamtwerk: 10.5281/zenodo.25027571 | Zenodo V18: 10.5281/zenodo.23737090 | Zenodo V19 Kurzer: 10.5281/zenodo.23828017*\n\n`;
      md += `| Datum | Audit ID | Kategorie | Status | Titel & Zusammenfassung | Zenodo DOI / Referenz-Link |\n`;
      md += `|---|---|---|---|---|---|\n`;

      filteredAudits.forEach(record => {
        const title = lang === 'de' ? record.titleDe : record.titleEn;
        const summary = lang === 'de' ? record.summaryDe : record.summaryEn;
        const doi = record.referenceDoi ? `[DOI:${record.referenceDoi}](https://doi.org/${record.referenceDoi})` : (record.referenceUrl ? `[Ref Link](${record.referenceUrl})` : '-');
        
        md += `| ${record.date} | **${record.id}** | ${record.category} | \`${record.status}\` | **${title.replace(/\|/g, '\\|')}**<br/>${summary.replace(/\|/g, '\\|')} | ${doi} |\n`;
      });

      return md;
    }

    if (format === 'txt') {
      let txt = `=========================================================================\n`;
      txt += `FRAKTALE KAUSALE GEOMETRIE (FKG V19 / V18) - MASTER AUDIT LOGBUCH REGISTER\n`;
      txt += `Stand: 09. Dezember 2026 | 828 Inkorporierte Werke (V18: 497 + V19: 331) | 31 Drive-Ordner (2.496 Dateien)\n`;
      txt += `Zenodo V19 Gesamtwerk: 10.5281/zenodo.25027571 | V18: 10.5281/zenodo.23737090 | V19 Kurzer: 10.5281/zenodo.23828017\n`;
      txt += `=========================================================================\n\n`;

      filteredAudits.forEach((record, idx) => {
        const title = lang === 'de' ? record.titleDe : record.titleEn;
        const summary = lang === 'de' ? record.summaryDe : record.summaryEn;
        const findings = lang === 'de' ? record.keyFindingsDe : record.keyFindingsEn;

        txt += `[AUDIT #${idx + 1}] ID: ${record.id} | Datum: ${record.date} | Status: ${record.status}\n`;
        txt += `Kategorie: ${record.category} | Epoche: ${record.period || 'FKG'}\n`;
        txt += `Titel: ${title}\n`;
        txt += `Zusammenfassung: ${summary}\n`;
        txt += `Kernbefunde:\n`;
        findings.forEach(f => {
          txt += `  - ${f}\n`;
        });
        if (record.referenceDoi) txt += `Zenodo DOI: https://doi.org/${record.referenceDoi}\n`;
        if (record.referenceUrl) txt += `Referenz URL: ${record.referenceUrl}\n`;
        txt += `-------------------------------------------------------------------------\n\n`;
      });

      return txt;
    }

    // Default: CSV
    const headers = ["Datum", "Audit_ID", "Kategorie", "Epoche", "Status", "Titel", "Zusammenfassung", "Kernbefunde", "Zenodo_DOI", "Referenz_URL"];
    const rows = filteredAudits.map(record => [
      `"${record.date}"`,
      `"${record.id}"`,
      `"${record.category}"`,
      `"${record.period || ''}"`,
      `"${record.status}"`,
      `"${(lang === 'de' ? record.titleDe : record.titleEn).replace(/"/g, '""')}"`,
      `"${(lang === 'de' ? record.summaryDe : record.summaryEn).replace(/"/g, '""')}"`,
      `"${(lang === 'de' ? record.keyFindingsDe : record.keyFindingsEn).join(' | ').replace(/"/g, '""')}"`,
      `"${record.referenceDoi || ''}"`,
      `"${record.referenceUrl || (record.referenceDoi ? `https://doi.org/${record.referenceDoi}` : '')}"`
    ]);
    
    return [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  };

  const handleOpenExportModal = (format: 'csv' | 'markdown' | 'json' | 'txt' = 'csv') => {
    setExportFormat(format);
    setShowExportModal(true);
  };

  const handleCopyModalContent = () => {
    const text = getExportContent(exportFormat);
    navigator.clipboard.writeText(text);
    setModalCopied(true);
    setTimeout(() => setModalCopied(false), 2000);
  };

  const getDownloadFilename = (format: 'csv' | 'markdown' | 'json' | 'txt') => {
    let ext = 'csv';
    if (format === 'json') ext = 'json';
    else if (format === 'markdown') ext = 'md';
    else if (format === 'txt') ext = 'txt';
    return `FKT_Master_Audit_Register_2026_${selectedPeriod}_${format}.${ext}`;
  };

  const getDownloadDataUri = (format: 'csv' | 'markdown' | 'json' | 'txt') => {
    const content = getExportContent(format);
    if (format === 'json') {
      return 'data:application/json;charset=utf-8,' + encodeURIComponent(content);
    }
    if (format === 'markdown') {
      return 'data:text/markdown;charset=utf-8,' + encodeURIComponent(content);
    }
    if (format === 'txt') {
      return 'data:text/plain;charset=utf-8,' + encodeURIComponent(content);
    }
    // CSV with UTF-8 BOM for Excel
    return 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(content);
  };

  const handleOpenNewWindowWithDownload = () => {
    const content = getExportContent(exportFormat);
    const filename = getDownloadFilename(exportFormat);
    let mimeType = 'text/csv';
    if (exportFormat === 'json') mimeType = 'application/json';
    else if (exportFormat === 'markdown') mimeType = 'text/markdown';
    else if (exportFormat === 'txt') mimeType = 'text/plain';

    const win = window.open('', '_blank');
    if (win) {
      const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <title>${filename}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #050810; color: #00ff9d; padding: 24px; margin: 0; }
    .card { background: #0a0f1e; border: 1px solid #00ff9d50; border-radius: 12px; padding: 24px; max-width: 900px; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h2 { color: #ffffff; margin-top: 0; font-family: monospace; }
    p { color: #00d4ff; font-size: 14px; font-family: monospace; }
    .btn { background: #00ff9d; color: #050810; font-weight: bold; border: none; padding: 12px 20px; border-radius: 8px; font-size: 14px; cursor: pointer; margin-right: 12px; text-decoration: none; display: inline-block; }
    .btn-secondary { background: #1a2540; color: #ffffff; border: 1px solid #00d4ff50; }
    .btn:hover { opacity: 0.9; }
    textarea { width: 100%; height: 420px; background: #02040a; color: #00ff9d; border: 1px solid #1a2540; border-radius: 8px; padding: 12px; font-family: monospace; font-size: 12px; margin-top: 16px; box-sizing: border-box; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Fraktale Kausale Theorie (FKT) - Audit Export</h2>
    <p>✓ Bereitgestellt für Dateiname: <strong>${filename}</strong></p>
    <div style="margin-top: 16px;">
      <button id="dlBtn" class="btn">📥 Datei Jetzt Speichern (${filename})</button>
      <button onclick="window.print()" class="btn btn-secondary">🖨️ Drucken / Als PDF Speichern</button>
    </div>
    <textarea id="rawContent" readonly></textarea>
  </div>
  <script>
    const content = ${JSON.stringify(exportFormat === 'csv' ? '\uFEFF' + content : content)};
    document.getElementById('rawContent').value = content;

    function triggerDownload() {
      const blob = new Blob([content], { type: '${mimeType};charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = ${JSON.stringify(filename)};
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }

    document.getElementById('dlBtn').addEventListener('click', triggerDownload);
    setTimeout(triggerDownload, 200);
  </script>
</body>
</html>`;
      win.document.write(html);
      win.document.close();
    }
  };

  const handleNativeSave = async () => {
    const content = getExportContent(exportFormat);
    const filename = getDownloadFilename(exportFormat);
    let mimeType = 'text/csv';
    let ext = 'csv';
    if (exportFormat === 'json') { mimeType = 'application/json'; ext = 'json'; }
    else if (exportFormat === 'markdown') { mimeType = 'text/markdown'; ext = 'md'; }
    else if (exportFormat === 'txt') { mimeType = 'text/plain'; ext = 'txt'; }

    // Try modern File System Access API (Works in modern browsers with user gesture)
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: `FKT Audit ${exportFormat.toUpperCase()} File`,
            accept: { [mimeType]: [`.${ext}`] }
          }]
        });
        const writable = await handle.createWritable();
        await writable.write(exportFormat === 'csv' ? '\uFEFF' + content : content);
        await writable.close();
        setModalCopied(true);
        setTimeout(() => setModalCopied(false), 3000);
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return; // User cancelled
        console.warn("File System Access API failed, switching to top-level window download:", err);
      }
    }

    // Fallback: Open top-level browser tab/window to trigger download without iframe restriction
    handleOpenNewWindowWithDownload();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-lg shadow-black/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-6 h-6 text-[#00d4ff]" />
              <h2 className="text-xl font-mono font-bold text-white">
                {lang === 'de'
                  ? "ORA Master-Register (Nr. 1–839) & Audit-Logbuch"
                  : "ORA Master Register (No. 1–839) & Audit Ledger"}
              </h2>
            </div>
            <p className="text-xs text-[#c8d8f0]/80 max-w-3xl">
              {lang === 'de'
                ? "Fortlaufendes offizielles ORA Master-Register (CSV: 735 verifizierte Einträge, Werk_Nr 1–839, Stand 19.12.2026, 501 explizite Prüfsummen/IDs, 14 Order-633-Errata-Vermerke) sowie das historische kuratierte Master-Audit-Logbuch (V18: 497 Werke, V19-Release: 828 Werke; V19 Gesamtwerk: 10.5281/zenodo.25027571 | V18: 23737090 | V19 Kurzer: 23828017)."
                : "Ongoing official ORA Master Register (CSV: 735 verified entries, Werk_Nr 1–839, as of 2026-12-19, 501 explicit checksums/IDs, 14 Order 633 errata notes) alongside the curated historical Master Audit Ledger (V18: 497 works, V19 release: 828 works; V19 Complete Works: 10.5281/zenodo.25027571 | V18: 23737090 | V19 Kurzer: 23828017)."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ledgerSection === 'curated_ledger' && (
              <button
                onClick={() => handleOpenExportModal('csv')}
                className="px-3.5 py-1.5 bg-[#00ff9d] hover:bg-[#00ff9d]/80 text-[#050810] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#050810]" />
                <span>{lang === 'de' ? "Ausgabe & Export" : "Output & Export"}</span>
              </button>
            )}

            <a
              href="https://doi.org/10.5281/zenodo.25027571"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 bg-[#00ff9d]/15 hover:bg-[#00ff9d]/25 border border-[#00ff9d]/40 text-[#00ff9d] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all shrink-0 font-bold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Zenodo V19 Gesamt (25027571)</span>
              <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
            </a>
            <a
              href="https://doi.org/10.5281/zenodo.23737090"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-[#ffcc33]/15 hover:bg-[#ffcc33]/25 border border-[#ffcc33]/40 text-[#ffcc33] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all shrink-0 font-bold"
            >
              <Database className="w-3.5 h-3.5" />
              <span>V18 (23737090)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://doi.org/10.5281/zenodo.23828017"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all shrink-0 font-bold"
            >
              <Database className="w-3.5 h-3.5" />
              <span>V19 Kurzer (23828017)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Primary Sub-Navigation: Ongoing ORA Master Register vs Curated Audit Logbook */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1a2540] pb-3 font-mono text-xs">
        <button
          onClick={() => setLedgerSection('ora_register')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer border ${
            ledgerSection === 'ora_register'
              ? 'bg-[#00ff9d]/20 border-[#00ff9d] text-[#00ff9d] shadow-md'
              : 'bg-[#0a0f1e] border-[#1a2540] text-[#7e92b2] hover:text-white'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>
            {lang === 'de'
              ? 'ORA Master-Register (CSV • 735 Einträge, Nr. 1–839)'
              : 'ORA Master Register (CSV • 735 Entries, No. 1–839)'}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-[#00ff9d]/20 text-[#7effb5] text-[10px]">
            NEU
          </span>
        </button>

        <button
          onClick={() => setLedgerSection('curated_ledger')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer border ${
            ledgerSection === 'curated_ledger'
              ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff] shadow-md'
              : 'bg-[#0a0f1e] border-[#1a2540] text-[#7e92b2] hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>
            {lang === 'de'
              ? `Kuratiertes Audit-Logbuch (${AUDIT_RECORDS.length} Meilensteine)`
              : `Curated Audit Logbook (${AUDIT_RECORDS.length} Milestones)`}
          </span>
        </button>
      </div>

      {ledgerSection === 'ora_register' ? (
        <OraMasterRegisterPanel lang={lang} />
      ) : (
        <>
      {/* Eras / Periods Selector & View Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Layers className="w-4 h-4 text-[#00d4ff] shrink-0 mr-1" />
          <span className="text-xs font-mono font-bold text-white uppercase shrink-0 mr-2">
            {lang === 'de' ? "Epochen:" : "Eras:"}
          </span>
          {periods.map(period => (
            <button
              key={period.id}
              onClick={() => setSelectedPeriod(period.id)}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-mono font-semibold whitespace-nowrap transition-all border-t border-x ${
                selectedPeriod === period.id
                  ? 'bg-[#1a2540] text-[#00d4ff] border-[#00d4ff]/50'
                  : 'bg-[#0a0f1e]/60 text-[#5a6a8a] hover:text-[#c8d8f0] border-transparent'
              }`}
            >
              {lang === 'de' ? period.labelDe : period.labelEn}
            </button>
          ))}
        </div>

        {/* View Mode & Export Controls */}
        <div className="flex items-center gap-2">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-all ${
                viewMode === 'table'
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] font-bold border border-[#00d4ff]/40'
                  : 'text-[#5a6a8a] hover:text-[#c8d8f0]'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? "Gesamttabelle" : "Full Table"}</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-all ${
                viewMode === 'cards'
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] font-bold border border-[#00d4ff]/40'
                  : 'text-[#5a6a8a] hover:text-[#c8d8f0]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? "Detail-Karten" : "Cards View"}</span>
            </button>
          </div>

          {/* Export Buttons */}
          <button
            onClick={() => handleOpenExportModal('csv')}
            className="px-3 py-1.5 bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/40 text-[#00ff9d] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all font-bold cursor-pointer"
            title={lang === 'de' ? "Ausgabe & CSV Export Modal öffnen" : "Open Output & CSV Export Modal"}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => handleOpenExportModal('markdown')}
            className="px-3 py-1.5 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all font-bold cursor-pointer"
            title={lang === 'de' ? "Ausgabe als Markdown Tabelle" : "Output as Markdown Table"}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>

          <button
            onClick={() => handleOpenExportModal('json')}
            className="px-3 py-1.5 bg-[#a855f7]/10 hover:bg-[#a855f7]/20 border border-[#a855f7]/40 text-[#a855f7] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all font-bold cursor-pointer"
            title={lang === 'de' ? "Ausgabe als JSON Format" : "Output as JSON Format"}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] border border-[#3a4a6a] text-[#c8d8f0] rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all"
            title={lang === 'de' ? "Tabelle drucken / als PDF speichern" : "Print table / Save as PDF"}
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'de' ? "Drucken" : "Print"}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#5a6a8a]" />
          <input
            type="text"
            placeholder={lang === 'de' ? "Historie durchsuchen (z.B. 26.07.2026, Grok, K-FEM, Gieboldehausen, Zenodo, DOI)..." : "Search historical audit records (e.g. 26.07.2026, Grok, K-FEM, Gieboldehausen, Zenodo)..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0a0f1e] border border-[#1a2540] rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-[#c8d8f0] focus:outline-none focus:border-[#00d4ff]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-[#5a6a8a] shrink-0 ml-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40'
                  : 'bg-[#0a0f1e] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area: Either Complete Table View OR Cards + Inspector */}
      {viewMode === 'table' ? (
        /* COMPLETE MASTER TABLE VIEW WITH REFERENCE LINKS */
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-3">
            <div className="flex items-center gap-2">
              <Table className="w-5 h-5 text-[#00ff9d]" />
              <h3 className="font-bold text-white text-sm">
                {lang === 'de'
                  ? `Vollständige Gesamtdarstellung der Master-Audits (${filteredAudits.length} Einträge)`
                  : `Complete Master Audit Ledger Table (${filteredAudits.length} Records)`}
              </h3>
            </div>
            <span className="text-[11px] text-[#5a6a8a]">
              {lang === 'de' ? "Stand: 26. Juli 2026 | Alle Referenz-Links & DOIs verifiziert" : "Status: 26 July 2026 | All Reference Links & DOIs Verified"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider bg-[#050810]">
                  <th className="py-3 px-3">Datum / Date</th>
                  <th className="py-3 px-3">Audit ID / Version</th>
                  <th className="py-3 px-3">Kategorie</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-[#00d4ff] w-1/3">Titel & Beschreibung</th>
                  <th className="py-3 px-3">Kernbefunde & Axiomatik</th>
                  <th className="py-3 px-3 text-right">Referenz-Link / DOI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {filteredAudits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#5a6a8a]">
                      {lang === 'de' ? "Keine Audits für die gewählten Filterkriterien vorhanden." : "No audit records matching criteria."}
                    </td>
                  </tr>
                ) : (
                  filteredAudits.map((record) => {
                    const title = lang === 'de' ? record.titleDe : record.titleEn;
                    const summary = lang === 'de' ? record.summaryDe : record.summaryEn;
                    const findings = lang === 'de' ? record.keyFindingsDe : record.keyFindingsEn;
                    const refUrl = record.referenceUrl || (record.referenceDoi ? `https://doi.org/${record.referenceDoi}` : null);

                    return (
                      <tr key={record.id} className="hover:bg-[#1a2540]/40 transition-colors">
                        <td className="py-3 px-3 whitespace-nowrap text-white font-bold align-top">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#00d4ff]" />
                            {record.date}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap align-top">
                          <span className="text-[#00d4ff] font-bold block">{record.id}</span>
                          <span className="text-[10px] text-[#5a6a8a]">{record.period || 'FKT'}</span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap align-top">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-[#1a2540] text-[#c8d8f0]">
                            {record.category}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap align-top">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d]">
                            {record.status}
                          </span>
                        </td>

                        <td className="py-3 px-3 align-top space-y-1">
                          <h4 className="font-bold text-white text-xs leading-snug">{title}</h4>
                          <p className="text-[11px] text-[#c8d8f0]/80 leading-relaxed">{summary}</p>
                        </td>

                        <td className="py-3 px-3 align-top space-y-1">
                          <ul className="list-disc list-inside text-[10px] text-[#5a6a8a] space-y-0.5">
                            {findings.slice(0, 3).map((f, i) => (
                              <li key={i} className="line-clamp-1">{f}</li>
                            ))}
                          </ul>
                        </td>

                        <td className="py-3 px-3 align-top text-right whitespace-nowrap space-y-1.5">
                          {record.referenceDoi && (
                            <a
                              href={`https://doi.org/${record.referenceDoi}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/40 text-[#00d4ff] text-[10px] font-bold rounded transition-all"
                            >
                              <Database className="w-3 h-3" />
                              <span>DOI: {record.referenceDoi.split('/').pop()}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}

                          {record.id === 'AUDIT-2026-00' && (
                            <a
                              href="https://github.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/commit/8cb10eb53afeffab580d560cb58dd0f38b407d2b"
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/40 text-[#00ff9d] text-[10px] font-bold rounded transition-all block text-right"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>GitHub 8cb10eb</span>
                            </a>
                          )}

                          {refUrl && !record.referenceDoi && (
                            <a
                              href={refUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 bg-[#a855f7]/10 hover:bg-[#a855f7]/20 border border-[#a855f7]/40 text-[#a855f7] text-[10px] font-bold rounded transition-all"
                            >
                              <Link className="w-3 h-3" />
                              <span>{lang === 'de' ? "Referenz-Link" : "Ref Link"}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}

                          {refUrl && (
                            <button
                              onClick={() => handleCopyLink(refUrl, record.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#5a6a8a] hover:text-[#c8d8f0] text-[9px] rounded ml-1 transition-all"
                              title={lang === 'de' ? "Link kopieren" : "Copy Link"}
                            >
                              {copiedId === record.id ? (
                                <Check className="w-2.5 h-2.5 text-[#00ff9d]" />
                              ) : (
                                <Copy className="w-2.5 h-2.5" />
                              )}
                              <span>{copiedId === record.id ? "Kopiert" : "Copy"}</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID: AUDIT LIST & DETAIL INSPECTOR */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#5a6a8a] px-1">
              <span>{filteredAudits.length} {lang === 'de' ? "Dokumente & Audits gefunden" : "Documents & audit records found"}</span>
              <span>{selectedPeriod === 'ALL' ? (lang === 'de' ? "Alle Epochen" : "All eras") : selectedPeriod}</span>
            </div>

            {filteredAudits.length === 0 ? (
              <div className="p-8 text-center bg-[#0a0f1e] border border-[#1a2540] rounded-xl text-xs font-mono text-[#5a6a8a]">
                {lang === 'de' ? "Keine Einträge für diese Suchkriterien gefunden." : "No audit records found matching criteria."}
              </div>
            ) : (
              filteredAudits.map((audit) => {
                const isSelected = selectedAudit?.id === audit.id;
                const title = lang === 'de' ? audit.titleDe : audit.titleEn;
                const summary = lang === 'de' ? audit.summaryDe : audit.summaryEn;
                return (
                  <div
                    key={audit.id}
                    onClick={() => setSelectedAudit(audit)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0a0f1e] border-[#00d4ff] shadow-md shadow-[#00d4ff]/10'
                        : 'bg-[#0a0f1e]/80 border-[#1a2540] hover:border-[#3a4a6a]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#00d4ff] font-bold">{audit.id}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1a2540] text-[#c8d8f0]">
                          {audit.category}
                        </span>
                        {audit.period && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#162035] text-[#00d4ff]/80 border border-[#00d4ff]/20">
                            {audit.period}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[#5a6a8a] flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {audit.date}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d]">
                          {audit.status}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">{title}</h3>
                    <p className="text-xs text-[#5a6a8a] line-clamp-2">{summary}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Selected Audit Detailed Inspector */}
          {selectedAudit && (
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 sticky top-20 h-fit shadow-xl shadow-black/50 font-mono">
              <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
                <div>
                  <span className="text-xs text-[#00d4ff] font-bold block">{selectedAudit.id}</span>
                  <span className="text-[10px] text-[#5a6a8a]">{selectedAudit.category} • {selectedAudit.period || 'FKT'}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#c8d8f0] block">{selectedAudit.date}</span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d] inline-block mt-0.5">
                    {selectedAudit.status}
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-base text-white">
                {lang === 'de' ? selectedAudit.titleDe : selectedAudit.titleEn}
              </h3>

              <div className="bg-[#050810] border border-[#1a2540] p-3.5 rounded-lg text-xs text-[#c8d8f0]/90 leading-relaxed">
                {lang === 'de' ? selectedAudit.summaryDe : selectedAudit.summaryEn}
              </div>

              {/* Document Image Exhibit */}
              {selectedAudit.imageUrl && (
                <div className="bg-[#050810] border border-[#00d4ff]/30 p-3 rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#00d4ff] font-bold">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      {lang === 'de' ? "FKT Master-Dokument Anhang" : "FKT Master Document Exhibit"}
                    </span>
                    <span className="text-[10px] text-[#5a6a8a]">{selectedAudit.imageUrl}</span>
                  </div>
                  <div className="rounded overflow-hidden border border-[#1a2540] bg-black/60 flex items-center justify-center">
                    <img
                      src={selectedAudit.imageUrl.startsWith('/') ? selectedAudit.imageUrl : `/${selectedAudit.imageUrl}`}
                      alt={lang === 'de' ? selectedAudit.titleDe : selectedAudit.titleEn}
                      className="w-full max-h-64 object-contain"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        // Fallback if local path not yet mapped
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  {(selectedAudit.imageCaptionDe || selectedAudit.imageCaptionEn) && (
                    <p className="text-[10px] text-[#c8d8f0]/70 italic leading-snug">
                      {lang === 'de' ? selectedAudit.imageCaptionDe : selectedAudit.imageCaptionEn}
                    </p>
                  )}
                </div>
              )}

              {/* Mathematical Formulas */}
              {selectedAudit.mathematicalFormulas && selectedAudit.mathematicalFormulas.length > 0 && (
                <div className="bg-[#050810] border border-[#00ff9d]/30 p-3 rounded-lg space-y-1.5">
                  <h4 className="text-[11px] font-bold text-[#00ff9d] flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5" /> {lang === 'de' ? "Mathematische Axiome & Formeln" : "Mathematical Axioms & Formulas"}
                  </h4>
                  <div className="space-y-1">
                    {selectedAudit.mathematicalFormulas.map((form, fIdx) => (
                      <div key={fIdx} className="bg-[#0a0f1e] border border-[#1a2540] px-2.5 py-1.5 rounded text-[11px] text-[#00d4ff] font-mono overflow-x-auto">
                        <code>{form}</code>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold text-[#00ff9d] mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#00ff9d]" /> {lang === 'de' ? "Zentrale Befunde & Kausale Beweise" : "Key Findings & Causal Proofs"}
                </h4>
                <ul className="space-y-2 text-xs text-[#c8d8f0]/80">
                  {(lang === 'de' ? selectedAudit.keyFindingsDe : selectedAudit.keyFindingsEn).map((finding, idx) => (
                    <li key={idx} className="bg-[#050810] border border-[#1a2540] p-2.5 rounded flex items-start gap-2">
                      <span className="text-[#00d4ff] font-bold">•</span>
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedAudit.id === 'AUDIT-2026-00' && (
                <div className="pt-2 border-t border-[#1a2540]">
                  <a
                    href="https://github.com/denniskurzer89-cyber/FKT-V4.1-Audit-Release/commit/8cb10eb53afeffab580d560cb58dd0f38b407d2b"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/40 text-[#00ff9d] rounded-lg text-xs flex items-center justify-center gap-2 transition-all font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> {lang === 'de' ? "GitHub Commit 8cb10eb Öffnen" : "Open GitHub Commit 8cb10eb"}
                  </a>
                </div>
              )}

              {selectedAudit.referenceDoi && (
                <div className="pt-2 border-t border-[#1a2540]">
                  <a
                    href={`https://doi.org/${selectedAudit.referenceDoi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/30 text-[#00d4ff] rounded-lg text-xs flex items-center justify-center gap-2 transition-all font-bold"
                  >
                    <FileText className="w-3.5 h-3.5" /> {lang === 'de' ? "Offizielle Zenodo Publikation" : "Official Zenodo Publication"} ({selectedAudit.referenceDoi})
                  </a>
                </div>
              )}

              {selectedAudit.referenceUrl && !selectedAudit.referenceDoi && (
                <div className="pt-2 border-t border-[#1a2540]">
                  <a
                    href={selectedAudit.referenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-[#a855f7]/10 hover:bg-[#a855f7]/20 border border-[#a855f7]/30 text-[#a855f7] rounded-lg text-xs flex items-center justify-center gap-2 transition-all font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> {lang === 'de' ? "Referenz-Dokument Öffnen" : "Open Reference Document"}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Summary Footer for Audit Register */}
      <div className="bg-[#050810] border border-[#1a2540] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-[#00ff9d]">
          <ShieldCheck className="w-4 h-4" />
          <span className="font-bold">
            {lang === 'de' ? "FKG MASTER AUDIT-REGISTER AKTUELL (828 WERKE)" : "FKG MASTER AUDIT REGISTER CURRENT (828 WORKS)"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[#5a6a8a]">
          <span>{AUDIT_RECORDS.length} {lang === 'de' ? "Registrierte Master-Audits" : "Registered Master Audits"}</span>
          <span>•</span>
          <span className="text-[#00ff9d]">
            {lang === 'de' ? 'ORA-CSV: 735 Einträge (Nr. 1–839)' : 'ORA CSV: 735 entries (No. 1–839)'}
          </span>
          <span>•</span>
          <span className="text-[#00d4ff]">Zenodo DOI: 10.5281/zenodo.25027571 (FKG V19 Gesamtwerk)</span>
          <span>•</span>
          <span className="text-white font-bold">{lang === 'de' ? "Stand Register: 19. Dezember 2026" : "Register Status: 19 December 2026"}</span>
        </div>
      </div>
        </>
      )}

      {/* INTERACTIVE EXPORT & AUSGABE MODAL */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn font-mono">
          <div className="bg-[#0a0f1e] border border-[#00ff9d]/50 rounded-xl p-6 max-w-4xl w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-4 right-4 text-[#5a6a8a] hover:text-white p-1 rounded transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-[#1a2540] pb-3">
              <Download className="w-6 h-6 text-[#00ff9d]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'de' ? "FKG Master Audit-Logbuch Ausgabe & Export" : "FKG Master Audit Logbook Output & Export"}
                </h3>
                <p className="text-[11px] text-[#00ff9d] font-bold mt-0.5">
                  {lang === 'de'
                    ? `✓ ${filteredAudits.length} Audits aufbereitet (Stand 09. Dezember 2026, 828 Werke, DOI: 10.5281/zenodo.25027571)`
                    : `✓ ${filteredAudits.length} Audits processed (Status 09 December 2026, 828 Works, DOI: 10.5281/zenodo.25027571)`}
                </p>
              </div>
            </div>

            {/* Export Format Tabs */}
            <div className="flex items-center gap-2 border-b border-[#1a2540] pb-2 overflow-x-auto">
              <span className="text-[11px] text-[#5a6a8a] font-bold mr-1">Format:</span>
              
              <button
                onClick={() => setExportFormat('csv')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  exportFormat === 'csv'
                    ? 'bg-[#00ff9d] text-[#050810] shadow-md'
                    : 'bg-[#1a2540] text-[#5a6a8a] hover:text-white'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>CSV (.csv)</span>
              </button>

              <button
                onClick={() => setExportFormat('markdown')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  exportFormat === 'markdown'
                    ? 'bg-[#00d4ff] text-[#050810] shadow-md'
                    : 'bg-[#1a2540] text-[#5a6a8a] hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Markdown Tabelle (.md)</span>
              </button>

              <button
                onClick={() => setExportFormat('json')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  exportFormat === 'json'
                    ? 'bg-[#a855f7] text-white shadow-md'
                    : 'bg-[#1a2540] text-[#5a6a8a] hover:text-white'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>JSON (.json)</span>
              </button>

              <button
                onClick={() => setExportFormat('txt')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  exportFormat === 'txt'
                    ? 'bg-[#f0c040] text-[#050810] shadow-md'
                    : 'bg-[#1a2540] text-[#5a6a8a] hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Text Bericht (.txt)</span>
              </button>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleNativeSave}
                className="px-4 py-2 bg-[#00ff9d] hover:bg-[#00ff9d]/80 text-[#050810] font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-md"
                title={lang === 'de' ? "Direkt auf Ihrem PC/Mac als Datei speichern" : "Save file directly to PC/Mac"}
              >
                <Download className="w-4 h-4 text-[#050810]" />
                <span>{lang === 'de' ? "1-Klick Datei Speichern" : "1-Click Save File"}</span>
              </button>

              <button
                onClick={handleCopyModalContent}
                className="px-4 py-2 bg-[#1a2540] hover:bg-[#2a385c] text-white font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer border border-[#00ff9d]/30"
              >
                {modalCopied ? <Check className="w-4 h-4 text-[#00ff9d]" /> : <Copy className="w-4 h-4 text-[#00ff9d]" />}
                <span>
                  {modalCopied
                    ? (lang === 'de' ? "Kopiert!" : "Copied!")
                    : (lang === 'de' ? "In Zwischenablage kopieren" : "Copy to Clipboard")}
                </span>
              </button>

              <button
                onClick={handleOpenNewWindowWithDownload}
                className="px-3.5 py-2 bg-[#00d4ff]/10 hover:bg-[#00d4ff] hover:text-[#050810] text-[#00d4ff] font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer border border-[#00d4ff]/40 text-xs"
                title={lang === 'de' ? "Öffnet ein sauberes Download-Fenster außerhalb des iFrames" : "Opens clean download window outside iframe"}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? "Export in neuem Tab / PDF" : "Export in New Tab / PDF"}</span>
              </button>

              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 bg-[#1a2540]/60 hover:bg-[#1a2540] text-[#5a6a8a] hover:text-white rounded-lg transition-all cursor-pointer ml-auto"
              >
                {lang === 'de' ? "Schließen" : "Close"}
              </button>
            </div>

            {/* Formatted Output Area */}
            <div className="space-y-1 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-[#5a6a8a] font-bold uppercase tracking-wider block">
                  {lang === 'de' ? `Vorschau & Rohdaten (${exportFormat.toUpperCase()}):` : `Preview & Raw Data (${exportFormat.toUpperCase()}):`}
                </label>
                <span className="text-[10px] text-[#00ff9d]">
                  {lang === 'de' ? "Zum Auswählen anklicken oder Button oben nutzen" : "Click to select or use button above"}
                </span>
              </div>
              <textarea
                readOnly
                value={getExportContent(exportFormat)}
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                className="w-full h-64 bg-[#050810] border border-[#1a2540] rounded-lg p-3 text-[11px] text-[#00ff9d] font-mono leading-relaxed resize-none focus:outline-none focus:border-[#00ff9d]/60"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


