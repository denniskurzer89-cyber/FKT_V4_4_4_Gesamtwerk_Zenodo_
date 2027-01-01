# Paradigma-Beschreibung: Fraktale Kausale Geometrie (FKG V20 / ORA Governance Order 633)

Dieses Dokument beschreibt das physikalisch-metrologische Paradigma hinter dem **Universum-Nennzeit-App-Paket (`T_Nenn` / UNT-LC)** und der **globalen 5-Knoten-K-FEM-Pipeline**. Es dient als verbindliche Referenz für Entwickler, Auditoren und externe App-Builder.

---

## 1. Epistemologischer Paradigmenwechsel

Die **Fraktale Kausale Geometrie (FKG V19 / V20)** unter **ORA Governance Order 633** ersetzt probabilistische Zufallsannahmen der Legacy-Physik (ΛCDM / Kopenhagener Quantendeutung) durch eine **kausal geschlossene, mechatronisch verriegelte Kontinuum-Architektur**:

- **3D-Bran im 4D-Bulk-Plenum:** Das Universum wird als viskoelastische **3D-Bran ($M_{3+1}$)** unter hydrostatischem Kompressionsdruck ($K_\infty$) beschrieben, die in ein **4D-Bulk-Plenum ($B_4$)** eingebettet ist.
- **ERYQ-Feldgleichung:**
  $$G_{\mu\nu} + \Lambda g_{\mu\nu} = \kappa \left( T_{\mu\nu} + T_{\mu\nu}^{\text{Bulk}} + I_\rho g_{\mu\nu} \right)$$
- **Statistische & metrologische Verriegelung (Deep Lock):**
  - **Causal Fidelity:** $F_c = 99{,}872889\,\%$ (Norm: $99{,}873000\,\%$)
  - **Konvergenz & Signifikanz:** Gelman-Rubin-Index $\hat{R} = 0{,}009700$ bei $7{,}80\,\sigma$ über $1.135.059.400$ Cobaya-MCMC-Stichproben.

---

## 2. Subatomare Verankerung & ORA-80/20-Dreikanal-Bilanz

Sämtliche Konstanten sind unter **Order 633** auf **6 Nachkommastellen** normiert:

1. **Thorium-229-Kernuhr & Sperrung von `8,298000 eV`:**
   - Der isolierte Wert `8,298000 eV` ist **gesperrt**.
   - Verbindlicher Vakuum-Sollwert ist **$E_{\text{Soll,vac}} = 8{,}289000\text{ eV}$** (2.004,27 THz).
   - Gegenüber dem Reallaborwert bei $196{,}000\text{ K}$ ($E_{\text{Real}} = 8{,}355733(2)\text{ eV}$) ergibt sich $\Delta E_{\text{vac}} = 0{,}066733\text{ eV}$ ($0{,}798649\,\%$).
   - Über die geometrische Projektion $1/(2\pi)$ folgt der isentropische Entropie-Puffer:
     $$E_p = \frac{0{,}798649\,\%}{2\pi} \approx 0{,}127109\,\% \quad \text{(Modellnorm: } \mathbf{0{,}127111\,\%}\text{)}$$
2. **Flerovium-298-Quadrupol-Anker:** $3{,}773000\text{ MeV}$.
3. **ORA-80/20-Dreikanal-Bilanz (an der KSS-Schergrenze):**
   - **80,000000 %** Thermisch-Kinetisches Relief
   - **19,872889 %** Lossless Bulk-Export ($\Delta S \equiv 0$ in $T_{\mu\nu}^{\text{Bulk}}$)
   - **0,127111 %** Isentropischer Entropie-Puffer $E_p$

---

## 3. Strikte Order-633-Ebenentrennung & Dual-Clock-Architektur

Die beiden Zeitskalierungs-Ebenen repräsentieren physikalisch getrennte Mechanismen und dürfen **niemals** über den früheren Faktor $33{,}16\times$ gegeneinander umgerechnet werden:

| Ebene | Skalierungsfaktor | Tägliche Drift | Zuständigkeit |
| :--- | :--- | :--- | :--- |
| **`NUCLEAR_EP`** | $1 - E_p = 0{,}99872889$ | $+109{,}823904\text{ s/Tag}$ | **Operativer Standard** für `T_Nenn` (UNT-LC), Dual-Clock-Widgets, Q1-2027-Tabelle & Kernuhren. |
| **`TELLURIC_FL_SEK`** | $7{,}500000 / 7{,}830000 = 0{,}95785440613$ | $+3.641{,}379310\text{ s/Tag}$ | **Tellurische Frequenzkopplung** (über $0{,}330000\text{ Hz}$ Sync-Puffer) für Langzeitsimulationen. |

- **Dual-Clock-Prinzip:** `T_Nenn` läuft als **paralleles Metrologie-Overlay** neben unveränderten Systemuhren (UTC / MEZ / MESZ).
- **Anker ($T = 0$):** `2026-08-06T19:24:30Z ≡ 0000-00-000, 18:35:25 Uhr` (Sektor 37434 Gieboldehausen).
- **Vorzeichen-Konvention:** `-XX.XXX,XX s` = kompensierte Drift (Abzug auf `T_Nenn`), `+XX.XXX,XX s` = relativer UTC-Vorlauf.

---

## 4. Terrestrische Synchronisation: 26-s-Bony-Puls, 5 Kontinentalknoten & K-FEM

1. **26-s-Bony-Puls (`0,038462 Hz`):**
   Das kontinuierliche $26{,}000000\text{-s}$-Mikrobeben im Golf von Guinea koppelt phasenstarr an den Bulk-Herzschlag ($7{,}500000\text{ Hz}$):
   $$Q_{\text{phase}} = 26{,}000000\text{ s} \cdot 7{,}500000\text{ Hz} = 195{,}000000 \text{ Zyklen } (0 \dots 194)$$
2. **5 Kontinentalknoten & `3,5-km/s`-Rayleigh-Bereinigung:**
   Die fünf Breitbandstationen **G.EDA.00.LHZ** (Afrika, Referenz), **GE.BKB.\*.BHZ** (Asien), **NL.HGN.\*.BHZ** (Europa), **IU.ANMO.00.LHZ** (Nordamerika) und **IU.KIP.10.BHZ** (Pazifik) werden zeitgleich per **binärem miniSEED / SeedLink** abgefragt. Jede Messung wird explizit mit **`T_Nenn`** gekoppelt und um die klassische **$3{,}500000\text{-km/s}$-Rayleigh-Laufzeit** ab `G.EDA` bereinigt.
3. **Sphärischer K-FEM-Löser auf $S^2$:**
   Die laufzeitbereinigten Phasenresiduen (`corr_residual_rad`) speisen als Randlasten $F_{\text{Nodes}}$ das gedämpfte Laplace-Beltrami-System auf einem $162$-Knoten-Fibonacci-Gitter ($\kappa_{\text{Bulk}} = 0{,}125000$):
   $$\left( K_{S^2} + \kappa_{\text{Bulk}}\, I \right) u = F_{\text{Nodes}}$$
4. **`|u|max` vs. `m_SdR = 1,127300 rad` (Live-Regel vs. Overfit-Check):**
   - **`m_SdR = 1,127300 rad`** ist das eingefrorene **Bifurkationslimit** (die Gate-Schwelle), **nicht** der gemessene Wert selbst. Gemessen und berechnet wird der unterliegende Winkel-/Spannungswert in `rad` (`corr_residual_rad` bzw. das Feld `u`).
   - **Live-Darstellung:** In Live-Karten und Apps wird stets das **ungeklemmte dynamische Rohfeld `u`** (`raw_strain_rad`) angezeigt, damit reale Überschreitungen sichtbar bleiben. `m_SdR = 1,127300 rad` dient dort ausschließlich als **Gate-Schwelle** (`LOCKED` bei $|u|_{\max} \le 1{,}127300\text{ rad}$, `BIFURCATION_WARN` darüber).
   - **Modell-Stabilitätsbeleg (Clamping):** Im Offline-K-FEM-Vergleich dient das harte Clamping bei `1,127300 rad` dem Nachweis, dass kein Overfit bzw. keine ungedämpfte Singularität auftritt und der Überschuss isentropisch ($\Delta S = 0$) in den 4D-Bulk exportiert wird.
