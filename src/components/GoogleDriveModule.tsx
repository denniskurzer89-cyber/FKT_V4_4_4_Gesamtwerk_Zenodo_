import React, { useState, useEffect } from 'react';
import { User } from '@firebase/auth';
import {
  HardDrive,
  LogIn,
  LogOut,
  FolderPlus,
  FilePlus,
  RefreshCw,
  Search,
  Trash2,
  ExternalLink,
  Eye,
  Download,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Folder,
  Shield,
  Clock,
  Database,
  Lock,
  X,
  FileCode,
  Sparkles
} from 'lucide-react';
import { Language } from '../types';
import { initAuth, googleSignIn, logoutGoogle } from '../lib/googleDriveAuth';
import {
  listDriveFiles,
  uploadDriveFile,
  createDriveFolder,
  deleteDriveFile,
  readDriveFileContent,
  DriveFileItem
} from '../services/googleDriveService';

interface GoogleDriveModuleProps {
  lang: Language;
}

export const GoogleDriveModule: React.FC<GoogleDriveModuleProps> = ({ lang }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFileType, setSelectedFileType] = useState<string>('all');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Preview state
  const [previewFile, setPreviewFile] = useState<{ item: DriveFileItem; content: string } | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);

  // New File / Export Modal State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('FKT_Audit_Backup.json');
  const [newFileContent, setNewFileContent] = useState<string>(
    JSON.stringify(
      {
        system: "FKT V4.4.4 Audit System",
        bifurcationLimit: 1.1273,
        causalFidelity: "99.873%",
        fleroviumAnchor: "3.773 MeV",
        telluricBuffer: "0.33 Hz",
        timestamp: new Date().toISOString(),
        sector: "37434 (Gieboldehausen)"
      },
      null,
      2
    )
  );
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // New Folder Modal State
  const [showFolderModal, setShowFolderModal] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>('FKT_Telemetry_Archives');

  // Confirmation Modal for Destructive Operations (MANDATORY)
  const [deleteConfirmFile, setDeleteConfirmFile] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Initialize Auth State Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch Drive Files when token is available
  const fetchFiles = async () => {
    if (!accessToken) return;
    setIsLoadingFiles(true);
    setErrorMessage(null);
    try {
      let q = "trashed = false";
      if (searchQuery.trim()) {
        q += ` and name contains '${searchQuery.replace(/'/g, "\\'")}'`;
      }
      if (selectedFileType === 'folder') {
        q += " and mimeType = 'application/vnd.google-apps.folder'";
      } else if (selectedFileType === 'json') {
        q += " and (mimeType = 'application/json' or name contains '.json')";
      } else if (selectedFileType === 'text') {
        q += " and (mimeType contains 'text/' or name contains '.txt' or name contains '.md')";
      }

      const fetchedFiles = await listDriveFiles(accessToken, q);
      setFiles(fetchedFiles);
    } catch (err: any) {
      console.error("Error fetching files:", err);
      setErrorMessage(err?.message || (lang === 'de' ? "Fehler beim Laden der Drive-Dateien" : "Error loading Drive files"));
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchFiles();
    }
  }, [accessToken, selectedFileType]);

  // Handle Search submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFiles();
  };

  // Login handler
  const handleLogin = async () => {
    setIsAuthenticating(true);
    setErrorMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setSuccessMessage(
          lang === 'de'
            ? "Erfolgreich mit Google Drive verbunden!"
            : "Successfully connected to Google Drive!"
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || (lang === 'de' ? "Anmeldung fehlgeschlagen" : "Sign in failed"));
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    await logoutGoogle();
    setUser(null);
    setAccessToken(null);
    setFiles([]);
    setPreviewFile(null);
    setSuccessMessage(lang === 'de' ? "Erfolgreich abgemeldet" : "Successfully signed out");
  };

  // Handle File Creation / Export
  const handleCreateFile = async () => {
    if (!accessToken) return;
    setIsUploading(true);
    setErrorMessage(null);
    try {
      let mimeType = 'text/plain';
      if (newFileName.endsWith('.json')) mimeType = 'application/json';
      else if (newFileName.endsWith('.md')) mimeType = 'text/markdown';
      else if (newFileName.endsWith('.csv')) mimeType = 'text/csv';

      const uploaded = await uploadDriveFile(accessToken, newFileName, newFileContent, mimeType);
      setSuccessMessage(
        lang === 'de'
          ? `Datei "${uploaded.name}" erfolgreich in Google Drive gespeichert!`
          : `File "${uploaded.name}" successfully saved to Google Drive!`
      );
      setShowCreateModal(false);
      fetchFiles();
    } catch (err: any) {
      setErrorMessage(err?.message || (lang === 'de' ? "Upload fehlgeschlagen" : "Upload failed"));
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Folder Creation
  const handleCreateFolder = async () => {
    if (!accessToken || !newFolderName.trim()) return;
    setIsUploading(true);
    setErrorMessage(null);
    try {
      const folder = await createDriveFolder(accessToken, newFolderName.trim());
      setSuccessMessage(
        lang === 'de'
          ? `Ordner "${folder.name}" erfolgreich in Google Drive erstellt!`
          : `Folder "${folder.name}" successfully created in Google Drive!`
      );
      setShowFolderModal(false);
      fetchFiles();
    } catch (err: any) {
      setErrorMessage(err?.message || (lang === 'de' ? "Ordnererstellung fehlgeschlagen" : "Folder creation failed"));
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Preview File
  const handlePreview = async (item: DriveFileItem) => {
    if (!accessToken) return;
    setIsPreviewLoading(true);
    setErrorMessage(null);
    try {
      if (item.mimeType === 'application/vnd.google-apps.folder') {
        return;
      }
      const textContent = await readDriveFileContent(accessToken, item.id);
      setPreviewFile({ item, content: textContent });
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (lang === 'de'
            ? "Vorschau für diese Datei nicht verfügbar (binär oder schreibgeschützt)."
            : "Preview not available for this file type.")
      );
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // Handle Confirmed File Deletion (MANDATORY SAFEGUARD)
  const executeDeleteFile = async () => {
    if (!accessToken || !deleteConfirmFile) return;
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      await deleteDriveFile(accessToken, deleteConfirmFile.id);
      setSuccessMessage(
        lang === 'de'
          ? `Datei "${deleteConfirmFile.name}" wurde aus Google Drive gelöscht.`
          : `File "${deleteConfirmFile.name}" was deleted from Google Drive.`
      );
      setDeleteConfirmFile(null);
      if (previewFile?.item.id === deleteConfirmFile.id) {
        setPreviewFile(null);
      }
      fetchFiles();
    } catch (err: any) {
      setErrorMessage(err?.message || (lang === 'de' ? "Löschen fehlgeschlagen" : "Deletion failed"));
    } finally {
      setIsDeleting(false);
    }
  };

  const formatFileSize = (bytesStr?: string) => {
    if (!bytesStr) return '—';
    const bytes = parseInt(bytesStr, 10);
    if (isNaN(bytes)) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-lg shadow-black/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#4285F4]/10 p-3 rounded-xl border border-[#4285F4]/30 text-[#4285F4]">
            <HardDrive className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-mono font-bold text-white flex items-center gap-2">
              <span>{lang === 'de' ? "Google Drive Integration & Archivierung" : "Google Drive Integration & Archiving"}</span>
            </h2>
            <p className="text-xs font-mono text-[#5a6a8a]">
              {lang === 'de'
                ? "Direkte Cloud-Synchronisation für FKT V4.4.4 Telemetrie-Dateien & Audit-Protokolle"
                : "Direct Cloud Synchronization for FKT V4.4.4 Telemetry Files & Audit Protocols"}
            </p>
          </div>
        </div>

        {/* User Auth Status / Action Button */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3 bg-[#050810] border border-[#1a2540] p-2 pr-4 rounded-xl">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-8 h-8 rounded-full border border-[#00d4ff]/40" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#4285F4]/20 border border-[#4285F4]/40 flex items-center justify-center font-bold text-[#4285F4] text-xs">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="text-left font-mono">
                <span className="text-xs font-bold text-white block truncate max-w-[140px]">{user.displayName || user.email}</span>
                <span className="text-[10px] text-[#00ff9d] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Connected
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="ml-2 p-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#ff6b35] rounded-lg transition-all"
                title={lang === 'de' ? "Abmelden" : "Sign Out"}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              disabled={isAuthenticating}
              className="px-5 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white font-mono font-bold text-xs rounded-xl transition-all shadow-lg shadow-[#4285F4]/20 flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{isAuthenticating ? (lang === 'de' ? "Verbinde..." : "Connecting...") : (lang === 'de' ? "Mit Google Drive anmelden" : "Sign in with Google")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Official Master Cloud Archive Reference Card */}
      <div className="bg-gradient-to-r from-[#0a0f1e] via-[#0f192e] to-[#0a0f1e] border border-[#4285F4]/40 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-[#f0c040]" />
            <h3 className="font-bold text-white text-sm">
              {lang === 'de' ? "Offizielles FKG V18 / V19 Master-Cloud-Archiv (31 Ordner • 2.496 Dateien)" : "Official FKG V18 / V19 Master Cloud Archive (31 Folders • 2,496 Files)"}
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] bg-[#4285F4]/20 border border-[#4285F4]/50 text-[#4285F4] font-bold">
              ID: 1KhCiFQ8NT98FEVBnJKxdjac_ksh80uep
            </span>
          </div>
          <p className="text-[#c8d8f0]/80 text-[11px] max-w-3xl leading-relaxed">
            {lang === 'de'
              ? "Vollständiges Verzeichnis: 2.409 Dateien in 31 strukturierten Ordnern + 87 lose Systemdateien (2.496 Gesamtdaten Gesamtbestand). Inklusive der Ordner 30 ('30_El_Nino_Geodynamik_Audit') und 31 ('31_V19_VHDL_FPGA_Hardware_Filter') sowie 'FKG V19 Doku', 'FKG V18 Doku' und 'fkt-master-audit'."
              : "Full directory: 2,409 files in 31 structured folders + 87 standalone system files (2,496 total minimum inventory). Includes folders 30 ('30_El_Nino_Geodynamik_Audit') and 31 ('31_V19_VHDL_FPGA_Hardware_Filter'), along with 'FKG V19 Doku', 'FKG V18 Doku', and 'fkt-master-audit'."}
          </p>
        </div>

        <a
          href="https://drive.google.com/drive/folders/1KhCiFQ8NT98FEVBnJKxdjac_ksh80uep"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl font-bold flex items-center gap-2 shrink-0 shadow-lg shadow-[#4285F4]/25 transition-all text-xs"
        >
          <ExternalLink className="w-4 h-4" />
          <span>{lang === 'de' ? "31 Ordner im Google Drive öffnen" : "Open 31 Folders in Google Drive"}</span>
        </a>
      </div>

      {/* Notification Toasts */}
      {errorMessage && (
        <div className="bg-[#ff6b35]/10 border border-[#ff6b35]/40 p-4 rounded-xl text-xs font-mono text-[#ff6b35] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-[#00ff9d]/10 border border-[#00ff9d]/40 p-4 rounded-xl text-xs font-mono text-[#00ff9d] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Unauthenticated State View */}
      {!user ? (
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-12 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-[#4285F4]/10 border border-[#4285F4]/30 rounded-2xl flex items-center justify-center mx-auto text-[#4285F4]">
            <HardDrive className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-mono font-bold text-white">
              {lang === 'de' ? "Google Drive Speicher verbinden" : "Connect Google Drive Storage"}
            </h3>
            <p className="text-xs font-mono text-[#5a6a8a] leading-relaxed">
              {lang === 'de'
                ? "Melden Sie sich an, um FKT V4.4.4 Telemetrie-Sicherungen, Audit-Records und Messwerte direkt in Ihrem Google Drive zu durchsuchen, zu exportieren oder zu verwalten."
                : "Sign in to browse, export, or manage FKT V4.4.4 telemetry backups, audit records, and measurements directly in your Google Drive."}
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={handleLogin}
              disabled={isAuthenticating}
              className="px-6 py-3 bg-[#4285F4] hover:bg-[#3367D6] text-white font-mono font-bold text-xs rounded-xl transition-all shadow-xl shadow-[#4285F4]/30 inline-flex items-center gap-3"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isAuthenticating ? (lang === 'de' ? "Verbindung wird hergestellt..." : "Connecting...") : (lang === 'de' ? "Anmelden mit Google" : "Sign in with Google")}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Authenticated Main Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: File Manager Controls & Drive List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Action Bar */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Search Form */}
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-auto flex-1">
                <Search className="w-4 h-4 text-[#5a6a8a] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={lang === 'de' ? "Drive durchsuchen..." : "Search Drive..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#050810] border border-[#1a2540] rounded-xl pl-9 pr-4 py-2 font-mono text-xs text-white placeholder-[#5a6a8a] focus:border-[#00d4ff] focus:outline-none"
                />
              </form>

              {/* Filter & Action Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <select
                  value={selectedFileType}
                  onChange={(e) => setSelectedFileType(e.target.value)}
                  className="bg-[#050810] border border-[#1a2540] rounded-xl px-3 py-2 font-mono text-xs text-white focus:border-[#00d4ff] focus:outline-none"
                >
                  <option value="all">{lang === 'de' ? "Alle Typen" : "All Types"}</option>
                  <option value="json">JSON (.json)</option>
                  <option value="text">Text (.txt, .md)</option>
                  <option value="folder">{lang === 'de' ? "Ordner" : "Folders"}</option>
                </select>

                <button
                  onClick={fetchFiles}
                  disabled={isLoadingFiles}
                  className="p-2 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#00d4ff] rounded-xl transition-all"
                  title={lang === 'de' ? "Aktualisieren" : "Refresh"}
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={() => setShowFolderModal(true)}
                  className="px-3 py-2 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#00ff9d] font-mono text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">{lang === 'de' ? "Ordner" : "Folder"}</span>
                </button>

                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-3 py-2 bg-[#00d4ff] hover:bg-[#00c0ee] text-[#050810] font-mono text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-[#00d4ff]/20"
                >
                  <FilePlus className="w-4 h-4" />
                  <span>{lang === 'de' ? "Exportieren" : "Export Audit"}</span>
                </button>
              </div>
            </div>

            {/* Files List Table */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#1a2540] flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#00d4ff]" />
                  <span>{lang === 'de' ? "Google Drive Dateien" : "Google Drive Files"}</span>
                  <span className="text-[#5a6a8a] font-normal">({files.length})</span>
                </h3>
              </div>

              {isLoadingFiles ? (
                <div className="p-12 text-center text-xs font-mono text-[#5a6a8a] space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#00d4ff]" />
                  <div>{lang === 'de' ? "Lade Dateien aus Google Drive..." : "Fetching files from Google Drive..."}</div>
                </div>
              ) : files.length === 0 ? (
                <div className="p-12 text-center text-xs font-mono text-[#5a6a8a] space-y-2">
                  <FileText className="w-8 h-8 mx-auto opacity-40 text-[#5a6a8a]" />
                  <div>{lang === 'de' ? "Keine Dateien in Google Drive gefunden." : "No files found in Google Drive."}</div>
                </div>
              ) : (
                <div className="divide-y divide-[#1a2540]/60 max-h-[500px] overflow-y-auto">
                  {files.map((file) => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                    return (
                      <div
                        key={file.id}
                        className="p-3.5 hover:bg-[#050810]/80 transition-all flex items-center justify-between gap-3 font-mono text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="p-2 bg-[#1a2540]/60 rounded-lg text-[#00d4ff] shrink-0">
                            {isFolder ? (
                              <Folder className="w-4 h-4 text-[#f0c040]" />
                            ) : file.name.endsWith('.json') ? (
                              <FileCode className="w-4 h-4 text-[#00ff9d]" />
                            ) : (
                              <FileText className="w-4 h-4 text-[#38bdf8]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-white font-bold block truncate">{file.name}</span>
                            <div className="flex items-center gap-3 text-[10px] text-[#5a6a8a] mt-0.5">
                              <span>{formatFileSize(file.size)}</span>
                              <span>•</span>
                              <span>
                                {file.modifiedTime
                                  ? new Date(file.modifiedTime).toLocaleDateString()
                                  : '—'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* File Action Controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          {!isFolder && (
                            <button
                              onClick={() => handlePreview(file)}
                              className="p-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#00d4ff] rounded-lg transition-all"
                              title={lang === 'de' ? "Vorschau" : "Preview"}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-[#1a2540] hover:bg-[#2a3a5a] text-[#c8d8f0] rounded-lg transition-all"
                              title={lang === 'de' ? "In Google Drive öffnen" : "Open in Drive"}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => setDeleteConfirmFile(file)}
                            className="p-1.5 bg-[#1a2540] hover:bg-[#ff6b35]/20 text-[#ff6b35] rounded-lg transition-all"
                            title={lang === 'de' ? "Löschen" : "Delete"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: File Preview Panel or Quick Export Shortcuts */}
          <div className="lg:col-span-1 space-y-4">
            {/* Quick Export FKT Audit Card */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-mono font-bold text-white flex items-center gap-2 border-b border-[#1a2540] pb-2">
                <Sparkles className="w-4 h-4 text-[#f0c040]" />
                {lang === 'de' ? "FKT Audit nach Drive sichern" : "Save FKT Audit to Drive"}
              </h3>

              <p className="text-xs font-mono text-[#5a6a8a] leading-relaxed">
                {lang === 'de'
                  ? "Sichern Sie die aktuellen Kontinuums-Telemetriewerte (Sektor 37434, Bifurkationslimit 1.1273, Gelman-Rubin R̂ 0.0097) als JSON-Datei direkt in Ihrem Google Drive."
                  : "Backup current continuum telemetry values (Sector 37434, Bifurcation Limit 1.1273, Gelman-Rubin R̂ 0.0097) as a JSON file directly in Google Drive."}
              </p>

              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full py-2.5 bg-[#00ff9d] hover:bg-[#00e08b] text-[#050810] font-mono font-bold text-xs rounded-xl transition-all shadow-md shadow-[#00ff9d]/20 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'de' ? "Telemetrie-Audit exportieren" : "Export Telemetry Audit"}</span>
              </button>
            </div>

            {/* File Preview Card */}
            {previewFile && (
              <div className="bg-[#0a0f1e] border border-[#00d4ff]/30 rounded-xl p-5 shadow-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-[#1a2540] pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#00d4ff] shrink-0" />
                    <span className="font-mono text-xs font-bold text-white truncate">
                      {previewFile.item.name}
                    </span>
                  </div>
                  <button
                    onClick={() => setPreviewFile(null)}
                    className="text-[#5a6a8a] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-[#030712] border border-[#1a2540] rounded-xl p-3 max-h-64 overflow-y-auto font-mono text-[11px] text-[#00ff9d] whitespace-pre-wrap leading-relaxed">
                  {previewFile.content || (
                    <span className="text-[#5a6a8a] italic">
                      {lang === 'de' ? "(Leere Datei)" : "(Empty file)"}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE FILE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-[#00d4ff]/40 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <FilePlus className="w-4 h-4 text-[#00d4ff]" />
                {lang === 'de' ? "Neue Datei in Google Drive erstellen" : "Create File in Google Drive"}
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-[#5a6a8a] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[#5a6a8a] block mb-1">
                  {lang === 'de' ? "Dateiname:" : "File Name:"}
                </label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full bg-[#050810] border border-[#1a2540] rounded-xl px-3 py-2 text-white focus:border-[#00d4ff] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[#5a6a8a] block mb-1">
                  {lang === 'de' ? "Dateiinhalt (JSON/Text):" : "File Content (JSON/Text):"}
                </label>
                <textarea
                  rows={8}
                  value={newFileContent}
                  onChange={(e) => setNewFileContent(e.target.value)}
                  className="w-full bg-[#050810] border border-[#1a2540] rounded-xl p-3 text-[#00ff9d] focus:border-[#00d4ff] focus:outline-none font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-[#1a2540] text-white font-mono text-xs font-bold rounded-xl"
              >
                {lang === 'de' ? "Abbrechen" : "Cancel"}
              </button>
              <button
                onClick={handleCreateFile}
                disabled={isUploading}
                className="px-4 py-2 bg-[#00d4ff] hover:bg-[#00c0ee] text-[#050810] font-mono text-xs font-bold rounded-xl flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{isUploading ? (lang === 'de' ? "Speichere..." : "Saving...") : (lang === 'de' ? "In Drive speichern" : "Save to Drive")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE FOLDER MODAL */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-[#f0c040]/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-[#f0c040]" />
                {lang === 'de' ? "Neuen Ordner in Google Drive erstellen" : "Create Folder in Google Drive"}
              </h3>
              <button onClick={() => setShowFolderModal(false)} className="text-[#5a6a8a] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 font-mono text-xs">
              <label className="text-[#5a6a8a] block">
                {lang === 'de' ? "Ordnername:" : "Folder Name:"}
              </label>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="w-full bg-[#050810] border border-[#1a2540] rounded-xl px-3 py-2 text-white focus:border-[#f0c040] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowFolderModal(false)}
                className="px-4 py-2 bg-[#1a2540] text-white font-mono text-xs font-bold rounded-xl"
              >
                {lang === 'de' ? "Abbrechen" : "Cancel"}
              </button>
              <button
                onClick={handleCreateFolder}
                disabled={isUploading}
                className="px-4 py-2 bg-[#f0c040] hover:bg-[#e0b030] text-[#050810] font-mono text-xs font-bold rounded-xl flex items-center gap-2"
              >
                <FolderPlus className="w-4 h-4" />
                <span>{isUploading ? (lang === 'de' ? "Erstelle..." : "Creating...") : (lang === 'de' ? "Ordner erstellen" : "Create Folder")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG FOR DESTRUCTIVE OPERATIONS (MANDATORY REQUIREMENT) */}
      {deleteConfirmFile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-[#ff6b35]/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[#1a2540] pb-3 text-[#ff6b35]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-mono text-sm font-bold text-white">
                {lang === 'de' ? "Löschen aus Google Drive bestätigen" : "Confirm Google Drive Deletion"}
              </h3>
            </div>

            <div className="space-y-2 font-mono text-xs text-[#c8d8f0]">
              <p>
                {lang === 'de'
                  ? "Möchten Sie diese Datei wirklich unwiderruflich aus Ihrem Google Drive löschen?"
                  : "Are you sure you want to permanently delete this file from your Google Drive?"}
              </p>

              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540] font-bold text-white truncate">
                {deleteConfirmFile.name}
              </div>

              <p className="text-[10px] text-[#ff6b35]">
                {lang === 'de'
                  ? "Diese Aktion löscht die Datei direkt in Google Drive und kann nicht rückgängig gemacht werden."
                  : "This action directly removes the file from Google Drive and cannot be undone."}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmFile(null)}
                className="px-4 py-2 bg-[#1a2540] hover:bg-[#2a3a5a] text-white font-mono text-xs font-bold rounded-xl"
              >
                {lang === 'de' ? "Abbrechen" : "Cancel"}
              </button>

              <button
                onClick={executeDeleteFile}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#ff6b35] hover:bg-[#ee5b25] text-white font-mono text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-[#ff6b35]/30"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? (lang === 'de' ? "Lösche..." : "Deleting...") : (lang === 'de' ? "Unwiderruflich löschen" : "Confirm Delete")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
