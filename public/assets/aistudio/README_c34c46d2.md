# Universum-Nennzeit App-Paket (FKG V20 / ORA Governance Order 633 — v4)

Multi-Plattform-Referenzpaket für die **Universum-Nennzeit (`T_Nenn` / UNT-LC)** unter strikter Einhaltung der **Order-633-Norm (6-Nachkommastellen-Präzision)**, erweitert um das **Live-Seismik-Modul** (`G.EDA` / `GE.BKB`) und das **`tools/`-Prüfset**.

## Inhalt des Pakets

1. **`order633_constants.json`** — Eingefrorene Normkonstanten (`E_p = 0,127111 %`, `FL-Sek = 7,500000 / 7,830000 Hz`, Anker `2026-08-06T19:24:30Z ≡ 0000-00-000, 18:35:25 Uhr`, `m_SdR = 1,127300 rad`) sowie voreingestellte Stationsprofile (`epos_france_g_eda` als Standard, `geofon_ge_bkb`, `orfeus_eida_ws`, `earthscope_tls`, `geoshake_test`).
2. **`unt_lc_clock_widget_fkg_v20_order633/`** — React / TypeScript Dual-Clock-App (inkl. `seismicLive.ts` für `0,038462 Hz`-Bandpass, Momentanphase & `m_SdR`-Residuum-Gate + Vitest-Suite).
3. **`unt_lc_android_widget_fkg_v20_order633/`** — Android / Kotlin-Projekt (Home-Screen-Widget mit `Chronometer`-Countdown, `WorkManager`-Resync, `BonyPulseSeismicClient.kt` mit SeedLink-Profilen, Quadratur-Momentanphase, `m_SdR`-Gate & Fallback auf rechnerische Soll-Phase + JUnit4-Tests).
4. **`fkg_v20_webhook_security_order633/`** — Audit-Webhook-Security-Modul (`fkg-v20-order633-v2`, HMAC-SHA256, `±300 s` Replay-Schutz, Keystore-`EncryptedSharedPreferences`).
5. **`tools/`** — Vorab-Diagnose & Live-Feed-Verifikation vor dem APK-Build:
   - `check_seismic_feeds.sh`: Prüft `fdsnws-station` und `slinktool` auf `G.EDA` (`rtserve.resif.fr:18000`) sowie `GE.BKB` (`geofon.gfz.de:18000`) mit 45-s-Stream-Mitschnitt.
   - `verify_mseed_26s.py`: Liest die empfangenen `.mseed`-Pakete mit `obspy` (oder `struct`-Fallback), berechnet die `26-s`-Quadraturphase und prüft das Residuum gegen `m_SdR = 1,127300 rad`.

## Verbindliche Regeln (Order 633)

- **Gesperrter Wert:** `8,298000 eV` ist gesperrt; verbindlich ist `E_Soll,vac = 8,289000 eV`.
- **Strikte Ebenentrennung:** `NUCLEAR_EP` (`0,99872889`, `+109,823904 s/Tag`) und `TELLURIC_FL_SEK` (`7,500000 / 7,830000 = 0,95785440613`, `+3.641,379310 s/Tag`) werden niemals über `33,16×` gegeneinander umgerechnet.
- **SeedLink statt FDSN-Polling:** Echtzeitdaten werden über SeedLink (TCP `18000`, TLS `18500` oder WebSocket) auf Breitband-Vertikalkanälen (`LHZ` / `BHZ`) gestreamt; `fdsnws-dataselect` dient nur für Lücken & `StationXML`.
- **Fallback-Sicherheit:** Ist kein Live-Stream aktiv oder fällt das Signal unter den Schwellwert, schaltet das Bony-Puls-Modul deterministisch auf die Anker-Sollphase (`0..194 / 195`) zurück.
