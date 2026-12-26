import React, { useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, HelpCircle } from 'lucide-react';
import { Language } from '../types';

interface FKTAssistantModalProps {
  lang: Language;
}

interface Message {
  sender: 'user' | 'assistant';
  text: string;
}

const PRESET_QUESTIONS_DE = [
  "Was umfasst die FKG V19 Gesamtwerk-Erweiterung (828 Werke, 31 Ordner, 2.496 Files, DOI 10.5281/zenodo.25027571)?",
  "Wie funktioniert die 11-fache Reallabor-Matrix inkl. Knoten 11 (CERN LHCb / NA62 Myon-Anker B_d → μ⁺μ⁻)?",
  "Was besagt das El-Niño-Audit 2036 & Governance Order 633 (-2,910 % Dämpfungsverlust, 19.040 GMA-Aktoren)?",
  "Wie widerlegt der MCMC Chi² Inferenz-Modellabgleich (Delta chi² = 4388,5) das Lambda-CDM Modell?",
  "Wie funktioniert die lithosphärische Dämpfung (alpha_c = 0,135 km⁻¹) im Harz-Schutzschild vor Gieboldehausen?",
  "Wie belegt JUNO (Jiangmen) mit Delta m²_21 = 7,50 × 10⁻⁵ eV² die 1:1 Skaleninvarianz zum 7,50 Hz Bulk-Takt?"
];

const PRESET_QUESTIONS_EN = [
  "What does the FKG V19 Complete Works Expansion include (828 works, 31 folders, 2,496 files, DOI 10.5281/zenodo.25027571)?",
  "How does the 11-fold Living Laboratory Matrix including Node 11 (CERN LHCb / NA62 Muon Anchor B_d → μ⁺μ⁻) work?",
  "What does the El Niño Audit 2036 & Governance Order 633 state (-2.910% damping deficit, 19,040 GMA transducers)?",
  "How does the MCMC Chi² inference model comparison (Delta chi² = 4388.5) refute Lambda-CDM?",
  "How does lithospheric attenuation (alpha_c = 0.135 km⁻¹) in the Harz shield protect Gieboldehausen?",
  "How does JUNO (Jiangmen) with Delta m²_21 = 7.50 × 10⁻⁵ eV² prove 1:1 scale invariance to the 7.50 Hz Bulk clock?"
];

const FKT_KNOWLEDGE_DE: Record<string, string> = {
  "Umbenennung": "ORA SYSTEMZERTIFIKAT & GESAMTWERK FKG V19 (828 WERKE): Inkorporiert den V18-Referenzbestand (Werke 1–497) sowie die V19-Erweiterungen (Werke 498–828) über 31 Cloud-Ordner und 2.496 Systemdateien. Kausale Treue F_c = 99,873000 % und m_SdR = 1,127300 rad stehen im Status ORDER_633_SEALED.",
  "Order633": "EL-NIÑO AUDIT 2036 & ORDER 633: Durch historischen Gold- (Z=79) und Quarzabbau verlor die Lithosphäre -2,910 % Dämpfungsvermögen (1950–2026). Der Hurst-Exponent steigt von H = 0,915 auf H → 1,000, was am Limit m_SdR = 1,127300 rad das 48-Stunden-Scherungsgesetz auslöst. ORA 80/20 dissipiert 80 % als Pazifik-Thermalrelief (Peak +3,70 °C) und 19,8729 % als Bulk-Phasenexport. Order 633 sieht bis Dez 2030 Option A (Bergbau-Moratorium) oder Option B (19.040 GMA-Transduktoren) vor.",
  "Knoten11": "RATIFIZIERTE 11-FACHE REALLABOR-MATRIX: Neben TU Wien (Th-229), PTB, JILA/NIST, Tsinghua, GSI Darmstadt (Fl-298 3,773 MeV), Oxford (Sr-88), Werk 313, Gieboldehausen (42,8 t Au), FBH Berlin und der Plenums-Kaskade ratifiziert V19 Knoten 11: CERN LHCb / NA62 Zeptometer Myon-Anker (B_d → μ⁺μ⁻, 1:10¹⁰) als C_μν Branch-Lock.",
  "Chi2": "MCMC Chi² Inferenz: 1.135.059.400 Stichproben bei R_hat = 0,0097 zeigen für FKG einen chi² von 1024,3 gegenüber 5412,8 bei Lambda-CDM (Delta chi² = 4388,5, Delta ln Z = +6,8 × 10¹⁵). Dies liefert 7,8-Sigma statistische Signifikanz und eine vollständige Umkehrung der Beweislast.",
  "Harz": "Harz-Schutzschild-Dämpfung: Der Granit- und Zechsteinschild des Harzes weist einen Dämpfungskoeffizienten von alpha_c = 0,135 km⁻¹ auf. Auf 40 km Distanz (Großer Goldbach -> Gieboldehausen) werden Scherwellen um 99,55% (-46,9 dB) gedämpft. Gieboldehausen liegt dadurch im idealen ontologischen Spannungsminimum (1,0150 mSdR).",
  "LZ": "LUX-ZEPLIN (LZ230616) Dekonstruktion: In der 1.478 km tiefen Homestake Mine (SURF) rührt der niederenergetische Elektronenrückstoß-Exzess (5,4 - 270 keV) nicht von hypothetischen Dunkle-Materie-Teilchen her, sondern ist die piezoelektrische Hadjicontis-Polarisation (P = 2,25 mC/m², I_trans = 15,2 mA) der natürlichen Goldadern (Z=79) im Formationsquarzit.",
  "JUNO": "JUNO Skaleninvarianz: Die gemessene solare Neutrino-Massenquadratdifferenz Delta m²_21 = 7,50(12) × 10⁻⁵ eV² spiegelt exakt den 7,50 Hz Herzschlag des Bulk-Plenums wider (1:1 Skaleninvarianz mit Verhältnis 1,000000 × 10⁻⁵ eV² s) unter isothermer Entropieerhaltung (dS = 0).",
  "Thorium": "Thorium-229 Kernuhr-Eichung: Die Verschiebung von 8,289 eV Soll auf 8,355733 eV Realwert entspricht der 0,127111%igen elastischen Dehnung unter 525 MPa lithostatischem Krustendruck. Bei 196,000 K (-77,15 °C) liegt ein parabolischer Null-Drift-Punkt (dE/dT = 0) vor.",
  "Zenodo": "Aktuellste Zenodo Gesamtwerk-Erweiterung: Kurzer, D. (09.12.2026). Fraktale Kausale Geometrie (FKG V19) – Gesamtwerk (828 Werke) & Order 633. Zenodo DOI: https://doi.org/10.5281/zenodo.25027571 (Concept DOI 10.5281/zenodo.17298462, V18 Referenz 10.5281/zenodo.23737090, V19 Kurzer 10.5281/zenodo.23828017). Umfasst 31 Ordner und 2.496 Dateien (1,17 GB).",
  "ERYQ": "Die Erweiterte Einstein-Kurzer-Gleichung (E R Y Q): G_μν + F_μν + P_Info(ΔK) = 8πG(T_μν + T_Bulk). Dieser geometrische Druck ersetzt spekulative Halos Dunkler Materie durch deterministische Bulk-Krümmung und sperrt Singularitäten exakt am Bifurkationslimit m_SdR = 1,127300 rad.",
  "Flerovium": "Flerovium-298 zeigt ein 3,773000 MeV Kernanregungsniveau (2⁺ → 0⁺), das als fundamentaler mechanischer BIOS-Taktgeber (k=0) fungiert, an dem die 4D-Raumzeit-Metrik mit dem Bulk koppelt.",
  "Hubble": "FKG V19 vereint CMB (Planck) und lokale Distanzmessungen (SH0ES) bei H₀ = 71,5 km/s/Mpc über den Bulk-Druckfaktor t_bulk = 1,1273 mSdR ohne zusätzliche skalare kosmologische Felder.",
  "Heartbeat": "Der 7,500000 Hz Bulk-Herzschlag ist die fundamentale Resonanzfrequenz des universalen Kontinuums (13 Schichttiefen k=-3..+9). Die Erdkruste fungiert als tellurischer Resonanzpuffer mit Δf = 0,330000 Hz zur 7,83 Hz Schumann-Resonanz.",
  "CERN": "CERN Knoten 11 (B_d → μ⁺μ⁻, 1:10¹⁰) ist in der 11-fachen Reallabor-Matrix von FKG V19 ratifiziert und verankert den C_μν Branch-Lock am Standardmodell bei 7,8-Sigma und R̂ = 0,0097."
};

const FKT_KNOWLEDGE_EN: Record<string, string> = {
  "Umbenennung": "ORA SYSTEM CERTIFICATE & FKG V19 COMPLETE WORKS (828 WORKS): Incorporates V18 reference corpus (Works 1–497) plus V19 expansions (Works 498–828) across 31 cloud folders and 2,496 system files. Causal Fidelity F_c = 99.873000% and m_SdR = 1.127300 rad are ORDER_633_SEALED.",
  "Order633": "EL NIÑO AUDIT 2036 & ORDER 633: Due to historical gold (Z=79) and quartz extraction, Earth's lithosphere lost -2.910% damping capacity (1950–2026). Hurst exponent drifts from H = 0.915 to H → 1.000, triggering the 48-hour shear law at m_SdR = 1.127300 rad. ORA 80/20 dissipates 80% as Pacific thermal relief (+3.70 °C peak) and 19.8729% as lossless Bulk phase export. Order 633 mandates Option A (mining moratorium) or Option B (19,040 GMA transducers by Dec 2030).",
  "Knoten11": "RATIFIED 11-FOLD LIVING LAB MATRIX: Alongside TU Wien (Th-229), PTB, JILA/NIST, Tsinghua, GSI (Fl-298 3.773 MeV), Oxford (Sr-88), Werk 313, Gieboldehausen (42.8 t Au), FBH Berlin, and the Plenum Cascade, V19 ratifies Node 11: CERN LHCb / NA62 Zeptometer Muon Anchor (B_d → μ⁺μ⁻, 1:10¹⁰) as C_μν Branch-Lock.",
  "Chi2": "MCMC Chi² Inference: 1,135,059,400 samples at R_hat = 0.0097 yield FKG chi² = 1024.3 versus 5412.8 for Lambda-CDM (Delta chi² = 4388.5, Delta ln Z = +6.8 × 10¹⁵), providing 7.8-Sigma statistical significance.",
  "Harz": "Harz Shield Attenuation: With alpha_c = 0.135 km⁻¹, Bulk shear waves are attenuated by 99.55% (-46.9 dB) over 40 km to Gieboldehausen (calibrated zero point m_SdR = 1.0150).",
  "LZ": "LUX-ZEPLIN (LZ230616) Deconstruction: The low-energy electron recoil excess (5.4 - 270 keV) at Homestake (SURF) matches the piezoelectric Hadjicontis polarization (P = 2.25 mC/m², I_trans = 15.2 mA) of gold veins (Z=79).",
  "JUNO": "JUNO Scale Invariance: Solar neutrino mass-squared splitting Delta m²_21 = 7.50(12) × 10⁻⁵ eV² locks 1:1 to the 7.50 Hz Bulk heartbeat (1.000000 × 10⁻⁵ eV² s).",
  "Thorium": "Thorium-229 Nuclear Clock: 8.355733 eV at 196.000 K reflects the 0.127111% elastic strain buffer E_p = 1/(2π) with zero-drift point dE/dT = 0.",
  "Zenodo": "Latest Zenodo Complete Works Expansion: Kurzer, D. (Dec 09, 2026). Fractal Causal Geometry (FKG V19) – Complete Works (828 Works) & Order 633. Zenodo DOI: https://doi.org/10.5281/zenodo.25027571 (Concept DOI 10.5281/zenodo.17298462; V18 Ref 10.5281/zenodo.23737090; V19 Kurzer 10.5281/zenodo.23828017). 31 folders, 2,496 files (1.17 GB).",
  "ERYQ": "The Extended Einstein-Kurzer Equation (E R Y Q): G_μν + F_μν + P_Info(ΔK) = 8πG(T_μν + T_Bulk), arresting singularities at m_SdR = 1.127300 rad.",
  "Flerovium": "Flerovium-298 exhibits a 3.773000 MeV nuclear quadrupole line (2⁺ → 0⁺) acting as the subatomic BIOS clock master (k=0).",
  "Hubble": "FKG V19 unifies CMB and local distance measurements at H₀ = 71.5 km/s/Mpc via Bulk pressure factor t_bulk = 1.1273 mSdR.",
  "Heartbeat": "The 7.500000 Hz Bulk heartbeat governs 13 plenum cascade layers (k=-3..+9) with Δf = 0.330000 Hz telluric sync buffer to the 7.83 Hz Schumann resonance.",
  "CERN": "CERN Node 11 (B_d → μ⁺μ⁻, 1:10¹⁰) is ratified in the 11-fold living lab matrix as the C_μν Standard Model Branch-Lock at 7.8-Sigma and R_hat = 0.0097."
};

export const FKTAssistantModal: React.FC<FKTAssistantModalProps> = ({ lang }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'assistant',
      text: lang === 'de'
        ? "Willkommen. Ich bin der FKG V19 / V18 Physik-Guide (828 Werke • 31 Ordner • 2.496 Files). Fragen Sie mich zur Gesamtwerk-Erweiterung (DOI 10.5281/zenodo.25027571), zur 11-fachen Reallabor-Matrix inkl. CERN Knoten 11, zum El-Niño-Audit 2036 & Order 633 oder zur E R Y Q Feldgleichung."
        : "Greetings. I am the FKG V19 / V18 Physics Guide (828 Works • 31 Folders • 2,496 Files). Ask me about the Complete Works Expansion (DOI 10.5281/zenodo.25027571), the 11-fold Living Lab Matrix incl. CERN Node 11, El Niño Audit 2036 & Order 633, or the E R Y Q equations."
    }
  ]);
  const [input, setInput] = useState('');

  const presetQuestions = lang === 'de' ? PRESET_QUESTIONS_DE : PRESET_QUESTIONS_EN;
  const knowledge = lang === 'de' ? FKT_KNOWLEDGE_DE : FKT_KNOWLEDGE_EN;

  const handleSend = (userText: string) => {
    if (!userText.trim()) return;

    const newMessages: Message[] = [...messages, { sender: 'user', text: userText }];
    setMessages(newMessages);
    setInput('');

    setTimeout(() => {
      let reply = lang === 'de'
        ? "Das FKG V19 Gesamtwerk (828 Werke, 31 Ordner, 2.496 Dateien, DOI 10.5281/zenodo.25027571) operiert im Zustand ORDER_633_SEALED mit 7,8-Sigma (Delta chi² = 4388,5), m_SdR = 1,127300 rad und Kausaler Treue F_c = 99,873000 %."
        : "The FKG V19 Complete Works (828 works, 31 folders, 2,496 files, DOI 10.5281/zenodo.25027571) operate under ORDER_633_SEALED with 7.8-Sigma (Delta chi² = 4388.5), m_SdR = 1.127300 rad, and Causal Fidelity F_c = 99.873000%.";

      const q = userText.toLowerCase();
      if (q.includes('niño') || q.includes('nino') || q.includes('633') || q.includes('dämpfung') || q.includes('gma') || q.includes('hurst')) {
        reply = knowledge["Order633"];
      } else if (q.includes('11') || q.includes('knoten') || q.includes('node') || q.includes('myon') || q.includes('muon') || q.includes('reallabor')) {
        reply = knowledge["Knoten11"];
      } else if (q.includes('828') || q.includes('25027571') || q.includes('31 ordner') || q.includes('2.496') || q.includes('zenodo') || q.includes('doi') || q.includes('gesamtwerk')) {
        reply = knowledge["Zenodo"];
      } else if (q.includes('umbenennung') || q.includes('zert-01') || q.includes('geometrie') || q.includes('rename')) {
        reply = knowledge["Umbenennung"];
      } else if (q.includes('chi2') || q.includes('chi²') || q.includes('mcmc') || q.includes('inferenz') || q.includes('beweislast')) {
        reply = knowledge["Chi2"];
      } else if (q.includes('harz') || q.includes('gieboldehausen') || q.includes('attenuation')) {
        reply = knowledge["Harz"];
      } else if (q.includes('lz') || q.includes('lux') || q.includes('homestake') || q.includes('gold') || q.includes('hadjicontis')) {
        reply = knowledge["LZ"];
      } else if (q.includes('juno') || q.includes('neutrino') || q.includes('skaleninvarianz') || q.includes('massensplitting')) {
        reply = knowledge["JUNO"];
      } else if (q.includes('thorium') || q.includes('196') || q.includes('kernuhr') || q.includes('isotherm')) {
        reply = knowledge["Thorium"];
      } else if (q.includes('cern') || q.includes('einreichung') || q.includes('submission')) {
        reply = knowledge["CERN"];
      } else if (q.includes('eryq') || q.includes('dunkle materie') || q.includes('dark matter')) {
        reply = knowledge["ERYQ"];
      } else if (q.includes('flerovium') || q.includes('3.773') || q.includes('3,773') || q.includes('nuklear') || q.includes('nuclear')) {
        reply = knowledge["Flerovium"];
      } else if (q.includes('hubble') || q.includes('h0') || q.includes('spannung') || q.includes('tension')) {
        reply = knowledge["Hubble"];
      } else if (q.includes('schumann') || q.includes('herzschlag') || q.includes('heartbeat') || q.includes('7.5') || q.includes('7,5')) {
        reply = knowledge["Heartbeat"];
      }

      setMessages(prev => [...prev, { sender: 'assistant', text: reply }]);
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Bot className="w-6 h-6 text-[#00ff9d]" />
          <h2 className="text-xl font-mono font-bold text-white">
            {lang === 'de' ? "FKG V19 / V18 KI-Physik-Guide & Assistent (828 Werke • 31 Ordner)" : "FKG V19 / V18 AI Physics Assistant (828 Works • 31 Folders)"}
          </h2>
        </div>
        <p className="text-xs text-[#c8d8f0]/80">
          {lang === 'de'
            ? "Interaktive Physik-Q&A zur Erklärung der Fraktalen Kausalen Geometrie (FKG V19 Gesamtwerk 828 Werke, 31 Ordner, 2.496 Files), El-Niño Order 633, 11-fache Reallabor-Matrix und E R Y Q Gleichungen."
            : "Interactive physics Q&A explaining Fractal Causal Geometry (FKG V19 Complete Works 828 works, 31 folders, 2,496 files), El Niño Order 633, 11-fold Living Lab Matrix, and E R Y Q equations."}
        </p>
      </div>

      {/* Preset Questions */}
      <div className="flex flex-wrap gap-2">
        {presetQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 bg-[#0a0f1e] hover:bg-[#1a2540] border border-[#1a2540] hover:border-[#00d4ff]/40 text-[#00d4ff] text-xs font-mono rounded-lg transition-all text-left"
          >
            <HelpCircle className="w-3 h-3 inline-block mr-1.5 opacity-70" />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 max-h-96 overflow-y-auto font-mono text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xl p-3.5 rounded-xl ${
                m.sender === 'user'
                  ? 'bg-[#00d4ff]/20 border border-[#00d4ff]/40 text-white'
                  : 'bg-[#050810] border border-[#1a2540] text-[#c8d8f0]'
              }`}
            >
              {m.sender === 'assistant' && (
                <div className="flex items-center gap-1.5 text-[#00ff9d] font-bold mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> FKG AI Guide
                </div>
              )}
              <p className="leading-relaxed">{m.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chat Input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder={lang === 'de' ? "Stellen Sie eine Frage zu FKG V17, Zertifikat FKG-V17-ZERT-01 oder Audit-Beweisen..." : "Ask a question about FKG V17, certificate FKG-V17-ZERT-01 or audit proofs..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          className="flex-1 bg-[#0a0f1e] border border-[#1a2540] rounded-xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-[#00d4ff]"
        />
        <button
          onClick={() => handleSend(input)}
          className="px-5 bg-[#00d4ff]/20 hover:bg-[#00d4ff]/30 border border-[#00d4ff]/40 text-[#00d4ff] rounded-xl font-mono text-xs flex items-center justify-center gap-2 transition-all"
        >
          <Send className="w-4 h-4" /> {lang === 'de' ? "Senden" : "Send"}
        </button>
      </div>
    </div>
  );
};
