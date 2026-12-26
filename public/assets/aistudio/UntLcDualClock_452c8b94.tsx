import { useEffect, useState } from "react";
import { computeUntLcSnapshot, ORDER_633, ScalingPlane } from "../core/order633";
import {
  BonyLiveTelemetry,
  evaluateBonyLiveWindow,
  SEEDLINK_ENDPOINTS,
} from "../core/seismicLive";

export function UntLcDualClock() {
  const [plane, setPlane] = useState<ScalingPlane>("NUCLEAR_EP");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>(
    SEEDLINK_ENDPOINTS[0].id
  );
  const [liveSimActive, setLiveSimActive] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);

  const snap = computeUntLcSnapshot(nowMs, plane);
  const endpoint =
    SEEDLINK_ENDPOINTS.find((e) => e.id === selectedEndpoint) ??
    SEEDLINK_ENDPOINTS[0];

  let seismic: BonyLiveTelemetry;
  if (liveSimActive) {
    const samples: number[] = [];
    for (let i = 0; i < 52; i++) {
      samples.push(
        Math.cos(2 * Math.PI * ORDER_633.BONY_CENTER_HZ * i - snap.bonyExpectedPhaseRad)
      );
    }
    seismic = evaluateBonyLiveWindow(
      samples,
      1.0,
      snap.bonyExpectedPhaseRad,
      endpoint.host,
      endpoint.recommendedChannel
    );
  } else {
    seismic = evaluateBonyLiveWindow(
      [],
      1.0,
      snap.bonyExpectedPhaseRad,
      endpoint.host,
      endpoint.recommendedChannel
    );
  }

  return (
    <main className="unt-container">
      <header className="unt-header">
        <div>
          <span className="unt-badge">FKG V20 · ORDER 633</span>
          <h1>Universum-Nennzeit (T_Nenn / UNT-LC)</h1>
        </div>
        <div className="plane-switch">
          <button
            className={plane === "NUCLEAR_EP" ? "active" : ""}
            onClick={() => setPlane("NUCLEAR_EP")}
          >
            Nuklear (E_p = 0,127111 %)
          </button>
          <button
            className={plane === "TELLURIC_FL_SEK" ? "active" : ""}
            onClick={() => setPlane("TELLURIC_FL_SEK")}
          >
            Tellurik (7,50 / 7,83 Hz)
          </button>
        </div>
      </header>

      <section className="clock-grid">
        <article className="card primary">
          <div className="label">T_Nenn (Paralleles Metrologie-Overlay)</div>
          <div className="value mono">{snap.tNennFormatted}</div>
          <div className="sub">
            Faktor: {snap.scaleFactor.toFixed(8)} · Tageswechsel in{" "}
            <strong>{snap.rolloverCountdownFormatted}</strong>
          </div>
        </article>

        <article className="card">
          <div className="label">Systemzeit (UTC / Lokal)</div>
          <div className="value mono">
            {new Date(nowMs).toISOString().replace("T", " ").slice(0, 19)} UTC
          </div>
          <div className="sub">
            Lokal: {new Date(nowMs).toLocaleString("de-DE")}
          </div>
        </article>

        <article className="card">
          <div className="label">Drift & Vorlauf (Order-633-Vorzeichen)</div>
          <div className="drift-row">
            <span>Kompensierte Drift:</span>
            <strong className="mono">{snap.compensatedDriftFormatted}</strong>
          </div>
          <div className="drift-row">
            <span>UTC-Vorlauf:</span>
            <strong className="mono">{snap.utcLeadFormatted}</strong>
          </div>
        </article>

        <article className="card">
          <div className="label">
            Bony-Puls (26,000000 s · 7,500000 Hz) — {seismic.mode}
          </div>
          <div className="drift-row">
            <span>Soll-Zyklus / Live-Zyklus:</span>
            <strong className="mono">
              {snap.bonyCycleIndex} / {snap.bonyPhaseCycles} (Live:{" "}
              {seismic.liveCycleIndex})
            </strong>
          </div>
          <div className="drift-row">
            <span>Phasenresiduum (Limit m_SdR = {ORDER_633.M_SDR_RAD.toFixed(6)} rad):</span>
            <strong className="mono">
              {seismic.phaseResidualRad.toFixed(4)} rad · {seismic.gateStatus}
            </strong>
          </div>
          <div className="seismic-controls">
            <select
              value={selectedEndpoint}
              onChange={(e) => setSelectedEndpoint(e.target.value)}
            >
              {SEEDLINK_ENDPOINTS.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.label} ({ep.recommendedChannel})
                </option>
              ))}
            </select>
            <button onClick={() => setLiveSimActive((v) => !v)}>
              {liveSimActive ? "Live-Feed trennen" : "SeedLink-Testfenster koppeln"}
            </button>
          </div>
        </article>
      </section>
    </main>
  );
}
