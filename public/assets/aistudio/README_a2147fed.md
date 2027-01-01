# Universum-Nennzeit App-Paket (FKG V20 / ORA Governance Order 633 — v16)

Multi-Plattform-Referenzpaket für die **Universum-Nennzeit (`T_Nenn` / UNT-LC)** unter strikter Einhaltung der **Order-633-Norm (6-Nachkommastellen-Präzision)**, erweitert um **gleichzeitige 5-Knoten-Auswertung mit `T_Nenn`-Kopplung**, **`3,5-km/s`-Rayleigh-Laufzeitkorrektur**, **globale S²-K-FEM-Weltkarte** (ungeklemmtes Rohfeld `u`) und **direkte `8633`-Live-Bridge-Anbindung** im React-Widget.

## Neu in v14 (gegenüber v13)

1. **Bereinigte Messkette (`tools/` & `seismicLive.ts`):**
   - **Zeitbezug `t0`:** Die erwartete Bony-Phase wird exakt für den Fensterstart (`window_start_utc_ms`, DFT-Index 0) berechnet; Latenz wird getrennt ausgewiesen.
   - **Signiertes Residuum:** `corr_residual_signed_rad` ∈ `[-π, +π]` speist das K-FEM-Rohfeld `u` (positive und negative Auslenkungen auf `S²`); `|corr_residual_signed_rad|` bleibt für das `m_SdR`-Gate (`1,127300 rad`).
   - **Zero-Phase-Vorverarbeitung (`multi_node_seedlink_26s.py`):** Nullphasen-FFT-Bandpass (`0,034–0,044 Hz`) + Dezimierung auf `2 Hz` für reale `20–40 Hz`-BHZ-Streams ohne Filterphasenversatz (`0,000000 rad` Fehler).
   - **Saubere Löser-Benennung (`KfemWorldMap.tsx`):** Explizite Unterscheidung zwischen `K-FEM Laplace-Beltrami (S², 162 Knoten, κ = 0,125)` (Bridge) und `Lokaler Gauß-Fallback (96 Knoten, Dämpfung 0,12)`.
   - **Feste Location-Codes:** `GE.BKB.--.BHZ` und `NL.HGN.--.BHZ` mit leerem SEED-Location-Code statt `*`-Wildcard.
2. **Erweiterte Live-Aufnahme (`liveRecorder.ts` / `fkg-v20-order633-recording-v2`):**
   - Protokolliert `bridge_data_utc_iso` und `bridge_data_age_ms` je Eintrag.
   - Speichert je Knoten `window_start_utc_ms`, `window_end_utc_ms`, `sample_rate_hz`, `filter_spec` und `latency_ms`.
   - Vermerkt `initial_plane` und `planes_used` im Dokumentkopf.

## Neu in v13 (gegenüber v12)

1. **Live-Aufnahme-Funktion mit JSON-Export (`liveRecorder.ts` / `UntLcDualClock.tsx`):**
   - Start-/Stopp-Steuerung direkt in der Web-App mit wählbarem Aufnahme-Intervall (`200 ms`, `1 s`, `5 s`, `15 s`).
   - Zeichnet ab Start fortlaufend die Live-Uhrzeit (`UTC` & lokal), die Live-Nennzeit (`T_Nenn`), Drift, Bony-Puls, alle 5 Kontinentalknoten und die K-FEM-Rohfeldwerte auf und exportiert sie beim Stoppen automatisch als strukturierte Datei `fkg_v20_order633_live_aufnahme_YYYYMMDD_HHMMSS.json` (`schema_version: "fkg-v20-order633-recording-v1"`).

## Neu in v12 (gegenüber v11)

1. **`KfemWorldMap.tsx` (S²-Weltkarte direkt im React-Widget):**
   - Zeigt die globale `S²`-Projektion mit allen 5 markierten Kontinentalknoten (`G.EDA`, `GE.BKB`, `NL.HGN`, `IU.ANMO`, `IU.KIP`) bereits vor dem Koppeln (`OFFLINE_FALLBACK`).
   - Rendert im Live-/Testbetrieb ausschließlich das **ungeklemmte dynamische Rohfeld `u` (`raw_strain_rad`)** ohne künstliches Rauschen und schaltet bei `|u|max > 1,127300 rad` oder Knotenüberschreitung zwingend auf `BIFURCATION_WARN`.
2. **Direkte `8633`-Live-Bridge-Abfrage (`seismicLive.ts` / `UntLcDualClock.tsx`):**
   - Automatische und manuelle Abfrage von `GET http://localhost:8633/api/kfem/live` (`tools/kfem_live_bridge.py`) mit automatischem `LOCAL_FALLBACK`.
3. **Vorzeichen-Audit (`order633.ts`):**
   - `Kompensierte Drift (heute)` wird konsequent mit **`-`** (`-49,29 s` statt `+49,289 s`) ausgewiesen; `TELLURIC_FL_SEK` ist klar als theoretische Sollwert-Referenz (`7,830000 Hz`) gekennzeichnet.

## Inhalt des Pakets

1. **`PARADIGMA_FKG_V20_ORDER633.md`** — Vollständige Paradigma-Beschreibung (3D-Bran im 4D-Bulk-Plenum, ORA-80/20-Dreikanal-Bilanz, `1/(2π)`-Herleitung, Ebenentrennung, 5-Knoten-Seismik & K-FEM-Live-Regel).
2. **`order633_constants.json`** — Eingefrorene Normkonstanten (`E_p = 0,127111 %`, `FL-Sek = 7,500000 / 7,830000 Hz`, Anker `2026-08-06T19:24:30Z ≡ 0000-00-000, 18:35:25 Uhr`, `m_SdR = 1,127300 rad`, Rayleigh-Referenz `3,500000 km/s`) sowie 5 feste Kontinentalknoten.
3. **`unt_lc_clock_widget_fkg_v20_order633/`** — React / TypeScript Dual-Clock-App inkl. `KfemWorldMap.tsx`, `8633`-Bridge-Client (`fetchKfemLiveBridge`), 5-Knoten-Tabelle und Vitest-Suite (`order633.test.ts`).
4. **`unt_lc_android_widget_fkg_v20_order633/`** — Android / Kotlin-Projekt (`evaluateAllContinentalNodes()` in `BonyPulseSeismicClient.kt` inkl. JUnit4-Tests).
5. **`fkg_v20_webhook_security_order633/`** — Audit-Webhook-Security-Modul (`fkg-v20-order633-v2`, HMAC-SHA256, `±300 s` Replay-Schutz).
6. **`tools/`** — Python-Pipeline & Live-Bridge (`kfem_live_bridge.py` auf `127.0.0.1:8633`, `multi_node_seedlink_26s.py`, `kfem_spherical_solver.py`, `plot_kfem_worldmap.py`, `check_seismic_feeds.sh`, `verify_mseed_26s.py`).
7. **`data/`** — Geprüfte März-2027-Tagesdrift-Reihe, Ephemeris-Orbit-CSV 2026–2027 und `order633_testvectors_and_webhook_verified.json`.
8. **`docs/`** — `zenodo_23043631_order633_errata_changelog.md` und `kfem_3d_bran_weltkarte.png`.
