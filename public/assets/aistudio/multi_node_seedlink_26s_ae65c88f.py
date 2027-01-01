#!/usr/bin/env python3
"""
Multi-Knoten SeedLink-Client & 26-s-Phasenresiduen-Vergleich (FKG V20 / Order 633)
===================================================================================
Fragt alle 5 globalen Kontinentalknoten (G.EDA, GE.BKB, NL.HGN, IU.ANMO, IU.KIP)
gleichzeitig ab, weist zu jedem seismischen Netz/Knoten die exakte
Universum-Nennzeit (T_Nenn / UNT-LC, NUCLEAR_EP) samt Drift aus, fuehrt bei
hoeheren Abtastraten (20-40 Hz) einen Nullphasen-Bandpass (0,034-0,044 Hz) mit
Dezimierung durch, bezieht die 26,000000-s-Quadraturphase exakt auf den
Fensterstart t0, trennt die Rayleigh-Laufzeit (~3,5 km/s ab G.EDA) und gibt
sowohl das signierte Residuum (fuer K-FEM) als auch den Betrag (fuer m_SdR) aus.
"""

from __future__ import annotations

import argparse
import json
import math
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

EARTH_RADIUS_KM = 6371.000000
DEFAULT_CONSTANTS_PATH = Path(__file__).resolve().parent.parent / "order633_constants.json"


def load_constants(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def format_nslc(profile: dict[str, Any]) -> str:
    loc = profile.get("location", "")
    loc_str = "--" if loc in ("", None) else str(loc)
    return f"{profile['network']}.{profile['station']}.{loc_str}.{profile['channel']}"


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    phi1, lam1, phi2, lam2 = map(math.radians, (lat1, lon1, lat2, lon2))
    dphi = phi2 - phi1
    dlam = lam2 - lam1
    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2.0) ** 2
    return 2.0 * EARTH_RADIUS_KM * math.asin(min(1.0, math.sqrt(a)))


def wrap_diff_rad(a: float, b: float) -> float:
    return (a - b + math.pi) % (2.0 * math.pi) - math.pi


def expected_bony_phase_rad(utc_epoch_s: float, anchor_epoch_s: float, period_s: float) -> float:
    dt_utc = utc_epoch_s - anchor_epoch_s
    return (2.0 * math.pi * ((dt_utc % period_s) / period_s)) % (2.0 * math.pi)


def compute_t_nenn(utc_epoch_s: float, cfg: dict[str, Any]) -> dict[str, Any]:
    """Berechnet die verbindliche Universum-Nennzeit (T_Nenn / NUCLEAR_EP) fuer einen UTC-Zeitstempel."""
    anchor_epoch_s = cfg["anchor"]["utc_epoch_ms"] / 1000.0
    offset_s = float(cfg["anchor"]["t_nenn_offset_seconds"])
    scale = float(cfg["planes"]["NUCLEAR_EP"]["scale_factor"])

    dt_real = utc_epoch_s - anchor_epoch_s
    dt_nenn = dt_real * scale
    drift_s = dt_nenn - dt_real
    total_s = int(math.floor(offset_s + dt_nenn))
    days = total_s // 86400
    rem = total_s % 86400
    hh = rem // 3600
    mm = (rem % 3600) // 60
    ss = rem % 60
    t_nenn_fmt = f"0000-00-{days:03d}, {hh:02d}:{mm:02d}:{ss:02d} Uhr"
    utc_iso = datetime.fromtimestamp(utc_epoch_s, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "utc_epoch_s": round(utc_epoch_s, 3),
        "utc_iso": utc_iso,
        "t_nenn_formatted": t_nenn_fmt,
        "t_nenn_drift_s": round(drift_s, 2),
        "t_nenn_plane": "NUCLEAR_EP",
    }


def _detrend_linear(samples: list[float]) -> list[float]:
    n = len(samples)
    if n < 2:
        return list(samples)
    x_mean = (n - 1) / 2.0
    y_mean = sum(samples) / n
    num = 0.0
    den = 0.0
    for i, y in enumerate(samples):
        dx = i - x_mean
        num += dx * (y - y_mean)
        den += dx * dx
    slope = num / den if den > 0 else 0.0
    intercept = y_mean - slope * x_mean
    return [y - (slope * i + intercept) for i, y in enumerate(samples)]


def tukey_window(n: int, alpha: float = 0.10) -> list[float]:
    """Symmetrischer Cosinus-Taper (Tukey-Fenster) gegen Kanten-Ringing ohne Phasenversatz."""
    if n <= 1 or alpha <= 0.0:
        return [1.0] * n
    w = [1.0] * n
    edge = int(math.floor(alpha * (n - 1) / 2.0))
    if edge <= 0:
        return w
    for i in range(edge):
        val = 0.5 * (1.0 - math.cos(math.pi * i / edge))
        w[i] = val
        w[n - 1 - i] = val
    return w


def raised_cosine_band_gain(f: float, low_hz: float, high_hz: float, trans_hz: float = 0.004) -> float:
    """Weiche Nullphasen-Bandpass-Maske mit Cosinus-Flanken (vermeidet hartes Gibbs-Ringing)."""
    f_stop_low = max(0.0, low_hz - trans_hz)
    f_stop_high = high_hz + trans_hz
    if f <= f_stop_low or f >= f_stop_high:
        return 0.0
    if low_hz <= f <= high_hz:
        return 1.0
    if f < low_hz:
        return 0.5 * (1.0 - math.cos(math.pi * (f - f_stop_low) / max(1e-9, low_hz - f_stop_low)))
    return 0.5 * (1.0 + math.cos(math.pi * (f - high_hz) / max(1e-9, f_stop_high - high_hz)))


def preprocess_seismic_window(
    samples: list[float],
    fs: float,
    low_hz: float = 0.034,
    high_hz: float = 0.044,
    target_fs: float = 2.0,
) -> tuple[list[float], float, str]:
    """
    Nullphasen-Vorverarbeitung fuer reale miniSEED-Streams (z. B. 20-40 Hz BHZ):
    1) Lineares Detrending (entfernt Offset + lineare Seismometer-Drift)
    2) Symmetrischer Tukey-Taper (alpha = 0,10) gegen Rand-Ringing
    3) Weicher Zero-Phase-FFT-Bandpass (0,034-0,044 Hz, Raised-Cosine-Flanken)
    4) Ganzzahlige Dezimierung auf ~target_fs (bei fs > 2.5 Hz)
    """
    if not samples or fs <= 0.0:
        return [], fs, "no_samples"

    detrended = _detrend_linear(samples)
    if fs <= 2.5:
        return detrended, fs, f"linear_detrend_direct_{fs:g}Hz"

    decim_factor = max(1, int(round(fs / target_fs)))
    effective_fs = fs / decim_factor
    n = len(detrended)
    taper = tukey_window(n, alpha=0.10)
    tapered = [detrended[i] * taper[i] for i in range(n)]

    try:
        import numpy as np  # type: ignore

        arr = np.asarray(tapered, dtype=float)
        freqs = np.fft.rfftfreq(n, d=1.0 / fs)
        spec_fft = np.fft.rfft(arr)
        mask = np.array([raised_cosine_band_gain(float(f), low_hz, high_hz) for f in freqs], dtype=float)
        filtered = np.fft.irfft(spec_fft * mask, n=n)
        decimated = filtered[::decim_factor]
        spec = (
            f"linear_detrend_tukey10_zero_phase_rc_fft_{low_hz:.3f}_{high_hz:.3f}Hz_"
            f"decim_{fs:g}to{effective_fs:g}Hz"
        )
        return [float(x) for x in decimated], effective_fs, spec
    except Exception:
        k_low = max(1, int(math.floor(max(0.0, low_hz - 0.004) * n / fs)))
        k_high = min(n // 2, int(math.ceil((high_hz + 0.004) * n / fs)))
        reconstructed = [0.0] * n
        for k in range(k_low, k_high + 1):
            f_k = (k * fs) / n
            gain = raised_cosine_band_gain(f_k, low_hz, high_hz)
            if gain <= 0.0:
                continue
            omega = (2.0 * math.pi * k) / n
            c = sum(tapered[i] * math.cos(omega * i) for i in range(n)) * (2.0 / n) * gain
            s = sum(tapered[i] * math.sin(omega * i) for i in range(n)) * (2.0 / n) * gain
            for i in range(n):
                reconstructed[i] += c * math.cos(omega * i) + s * math.sin(omega * i)
        decimated = reconstructed[::decim_factor]
        spec = (
            f"linear_detrend_tukey10_zero_phase_rc_dft_{low_hz:.3f}_{high_hz:.3f}Hz_"
            f"decim_{fs:g}to{effective_fs:g}Hz"
        )
        return decimated, effective_fs, spec


def quadrature_26s_phase(samples: list[float], fs: float, center_hz: float) -> tuple[float, float]:
    n = len(samples)
    mean = sum(samples) / n
    omega = (2.0 * math.pi * center_hz) / fs
    re = 0.0
    im = 0.0
    for i, val in enumerate(samples):
        x = val - mean
        ang = omega * i
        re += x * math.cos(ang)
        im -= x * math.sin(ang)
    phase = math.atan2(-im, re) % (2.0 * math.pi)
    power = (re * re + im * im) / (n * n)
    return phase, power


def evaluate_node(
    profile: dict[str, Any],
    ref_profile: dict[str, Any],
    samples: list[float],
    fs: float,
    t0_epoch_s: float,
    cfg: dict[str, Any],
    now_epoch_s: float | None = None,
) -> dict[str, Any]:
    anchor_epoch_s = cfg["anchor"]["utc_epoch_ms"] / 1000.0
    c633 = cfg["order_633_constants"]
    period_s = float(c633["bony_pulse_seconds"])
    center_hz = 1.0 / period_s
    bulk_hz = float(cfg["planes"]["TELLURIC_FL_SEK"]["bulk_hz"])
    q_phase = int(c633["bony_q_phase_cycles"])
    m_sdr = float(c633["m_sdr_rad"])
    seismic_cfg = cfg["seismic_live"]
    v_rayleigh = float(seismic_cfg.get("rayleigh_group_velocity_km_s", 3.5))
    low_hz = float(seismic_cfg.get("bandpass_low_hz", 0.034))
    high_hz = float(seismic_cfg.get("bandpass_high_hz", 0.044))

    # T_Nenn & erwartete Bony-Phase werden exakt auf t0 (Fensteranfang = DFT-Index 0) bezogen
    t_nenn_info = compute_t_nenn(t0_epoch_s, cfg)
    dist_km = haversine_km(ref_profile["lat"], ref_profile["lon"], profile["lat"], profile["lon"])
    rayleigh_delay_s = dist_km / v_rayleigh if v_rayleigh > 0 else 0.0
    rayleigh_phase_rad = (2.0 * math.pi * (rayleigh_delay_s / period_s)) % (2.0 * math.pi)

    expected_rad = expected_bony_phase_rad(t0_epoch_s, anchor_epoch_s, period_s)
    duration_s = len(samples) / fs if fs > 0 else 0.0
    t_end_epoch_s = t0_epoch_s + duration_s
    eval_now_s = now_epoch_s if now_epoch_s is not None else datetime.now(timezone.utc).timestamp()
    latency_s = max(0.0, eval_now_s - t_end_epoch_s)
    nslc = format_nslc(profile)

    if duration_s < period_s or fs <= 0.0:
        soll_cycle = int(math.floor(((expected_rad / (2.0 * math.pi)) * period_s) * bulk_hz)) % q_phase
        return {
            "id": profile["id"],
            "nslc": nslc,
            "region": profile.get("region", "-"),
            **t_nenn_info,
            "window_start_utc_ms": int(round(t0_epoch_s * 1000.0)),
            "window_end_utc_ms": int(round(t_end_epoch_s * 1000.0)),
            "latency_s": round(latency_s, 3),
            "dist_km": dist_km,
            "rayleigh_delay_s": rayleigh_delay_s,
            "fs_raw": fs,
            "fs": fs,
            "filter_spec": "offline_fallback",
            "duration_s": duration_s,
            "expected_rad": expected_rad,
            "raw_phase_rad": None,
            "corr_phase_rad": None,
            "raw_residual_signed_rad": None,
            "corr_residual_signed_rad": None,
            "raw_residual_rad": None,
            "corr_residual_rad": None,
            "soll_cycle": soll_cycle,
            "live_cycle": soll_cycle,
            "gate": "OFFLINE_FALLBACK",
            "power": 0.0,
        }

    proc_samples, eff_fs, filter_spec = preprocess_seismic_window(
        samples, fs, low_hz=low_hz, high_hz=high_hz, target_fs=2.0
    )
    raw_phase_rad, power = quadrature_26s_phase(proc_samples, eff_fs, center_hz)
    # Trennung der klassischen 3,5-km/s-Rayleigh-Laufzeit vom zeitgleichen K-FEM-Residuum
    corr_phase_rad = (raw_phase_rad + rayleigh_phase_rad) % (2.0 * math.pi)

    raw_signed = wrap_diff_rad(raw_phase_rad, expected_rad)
    corr_signed = wrap_diff_rad(corr_phase_rad, expected_rad)
    raw_res = abs(raw_signed)
    corr_res = abs(corr_signed)

    soll_cycle = int(math.floor(((expected_rad / (2.0 * math.pi)) * period_s) * bulk_hz)) % q_phase
    live_cycle = int(math.floor(((corr_phase_rad / (2.0 * math.pi)) * period_s) * bulk_hz)) % q_phase
    gate = "LOCKED" if corr_res <= m_sdr else "BIFURCATION_WARN"

    return {
        "id": profile["id"],
        "nslc": nslc,
        "region": profile.get("region", "-"),
        **t_nenn_info,
        "window_start_utc_ms": int(round(t0_epoch_s * 1000.0)),
        "window_end_utc_ms": int(round(t_end_epoch_s * 1000.0)),
        "latency_s": round(latency_s, 3),
        "dist_km": dist_km,
        "rayleigh_delay_s": rayleigh_delay_s,
        "fs_raw": fs,
        "fs": eff_fs,
        "filter_spec": filter_spec,
        "duration_s": duration_s,
        "expected_rad": expected_rad,
        "raw_phase_rad": raw_phase_rad,
        "corr_phase_rad": corr_phase_rad,
        "raw_residual_signed_rad": raw_signed,
        "corr_residual_signed_rad": corr_signed,
        "raw_residual_rad": raw_res,
        "corr_residual_rad": corr_res,
        "soll_cycle": soll_cycle,
        "live_cycle": live_cycle,
        "gate": gate,
        "power": power,
    }


def simulate_five_nodes(
    profiles: list[dict[str, Any]],
    ref_profile: dict[str, Any],
    cfg: dict[str, Any],
    bulk_shift_rad: float,
) -> dict[str, tuple[list[float], float, float]]:
    anchor_epoch_s = cfg["anchor"]["utc_epoch_ms"] / 1000.0
    period_s = float(cfg["order_633_constants"]["bony_pulse_seconds"])
    center_hz = 1.0 / period_s
    v_rayleigh = float(cfg["seismic_live"].get("rayleigh_group_velocity_km_s", 3.5))

    duration_s = 104.0  # 4 volle 26-s-Zyklen (sauber fuer Zero-Phase-Bandpass)
    now_s = datetime.now(timezone.utc).timestamp()
    t0 = now_s - duration_s
    expected_rad = expected_bony_phase_rad(t0, anchor_epoch_s, period_s)

    data: dict[str, tuple[list[float], float, float]] = {}
    for idx, p in enumerate(profiles):
        fs = 1.0 if p["channel"].startswith("L") else 20.0
        n = int(duration_s * fs)
        dist_km = haversine_km(ref_profile["lat"], ref_profile["lon"], p["lat"], p["lon"])
        delay_rad = (2.0 * math.pi * ((dist_km / v_rayleigh) / period_s)) % (2.0 * math.pi)
        # Alternierendes Vorzeichen nur bei groesserer Auslenkung testen optional; Standard bleibt bulk_shift_rad
        phi_signal = (expected_rad - delay_rad + bulk_shift_rad) % (2.0 * math.pi)
        samples = [
            math.cos((2.0 * math.pi * center_hz * i) / fs - phi_signal)
            for i in range(n)
        ]
        data[p["id"]] = (samples, fs, t0)
    return data


def collect_live_obspy(
    profiles: list[dict[str, Any]],
    duration_s: int,
) -> dict[str, tuple[list[float], float, float]]:
    try:
        from obspy import Stream  # type: ignore
        from obspy.clients.seedlink.easyseedlink import EasySeedLinkClient  # type: ignore
    except ImportError as exc:
        raise SystemExit(
            "Fuer --mode live wird ObsPy benoetigt: `pip install obspy`. "
            "Fuer Offline-Tests `--mode simulate` verwenden."
        ) from exc

    by_server: dict[str, list[dict[str, Any]]] = {}
    for p in profiles:
        port = 18000 if p["host"] == "rtserve.earthscope.org" else p["port"]
        key = f"{p['host']}:{port}"
        by_server.setdefault(key, []).append(p)

    streams: dict[str, Stream] = {p["id"]: Stream() for p in profiles}
    lock = threading.Lock()
    stop_event = threading.Event()

    class MultiNodeClient(EasySeedLinkClient):
        def __init__(self, server_url: str, node_profiles: list[dict[str, Any]]) -> None:
            super().__init__(server_url, autoconnect=True)
            self._nodes = node_profiles

        def on_data(self, trace) -> None:  # type: ignore[override]
            if stop_event.is_set():
                self.close()
                return
            with lock:
                for p in self._nodes:
                    if trace.stats.network == p["network"] and trace.stats.station == p["station"]:
                        streams[p["id"]].append(trace)

    threads: list[threading.Thread] = []
    clients: list[MultiNodeClient] = []

    def run_server(server_url: str, node_profiles: list[dict[str, Any]]) -> None:
        try:
            client = MultiNodeClient(server_url, node_profiles)
            clients.append(client)
            for p in node_profiles:
                loc = "" if p.get("location") in ("*", "", None) else str(p["location"])
                selector = f"{loc}{p['channel']}"
                client.select_stream(p["network"], p["station"], selector)
            client.run()
        except Exception as err:
            print(f"[Warnung] SeedLink {server_url}: {err}")

    for srv, nodes in by_server.items():
        t = threading.Thread(target=run_server, args=(srv, nodes), daemon=True)
        t.start()
        threads.append(t)

    print(f"Empfange {len(profiles)} Kontinentalknoten parallel fuer {duration_s} s ...")
    time.sleep(duration_s)
    stop_event.set()
    for c in clients:
        try:
            c.close()
        except Exception:
            pass
    for t in threads:
        t.join(timeout=3.0)

    out: dict[str, tuple[list[float], float, float]] = {}
    for p in profiles:
        st = streams[p["id"]]
        if len(st) == 0:
            out[p["id"]] = ([], 0.0, datetime.now(timezone.utc).timestamp())
            continue
        st.merge(method=1, fill_value="interpolate")
        tr = st[0]
        out[p["id"]] = ([float(x) for x in tr.data], float(tr.stats.sampling_rate), tr.stats.starttime.timestamp)
    return out


def load_from_dir(profiles: list[dict[str, Any]], input_dir: Path) -> dict[str, tuple[list[float], float, float]]:
    try:
        from obspy import read  # type: ignore
    except ImportError as exc:
        raise SystemExit("Fuer --mode dir wird ObsPy benoetigt (`pip install obspy`).") from exc

    out: dict[str, tuple[list[float], float, float]] = {}
    for p in profiles:
        candidates = list(input_dir.glob(f"*{p['network']}*{p['station']}*.mseed"))
        if not candidates:
            out[p["id"]] = ([], 0.0, datetime.now(timezone.utc).timestamp())
            continue
        st = read(str(candidates[0]))
        st.merge(method=1, fill_value="interpolate")
        tr = st[0]
        out[p["id"]] = ([float(x) for x in tr.data], float(tr.stats.sampling_rate), tr.stats.starttime.timestamp)
    return out


def print_report(results: list[dict[str, Any]], m_sdr: float) -> None:
    print("\n=== FKG V20 / Order 633 — 5-Knoten-Multi-SeedLink-Vergleich (26,000000 s) ===")
    if results:
        r0 = results[0]
        print(
            f"Referenz-Nennzeit (T_Nenn, Fensterstart t0): {r0['t_nenn_formatted']} | "
            f"Drift: {r0['t_nenn_drift_s']:+.2f} s | UTC: {r0['utc_iso']}"
        )
    header = (
        f"{'Knoten (NSLC)':<16} | {'T_Nenn (UNT-LC)':<25} | {'Drift s':>10} | "
        f"{'Dist km':>8} | {'Sign-Res':>9} | {'|Korr-Res|':>10} | {'Zyklus':>8} | {'Gate':<16}"
    )
    print(header)
    print("-" * len(header))

    valid_res: list[float] = []
    for r in results:
        if r["corr_residual_rad"] is None:
            sig_s = "    -    "
            corr_s = "    -     "
        else:
            sig_s = f"{r['corr_residual_signed_rad']:+.4f}"
            corr_s = f"{r['corr_residual_rad']:.4f}"
            valid_res.append(r["corr_residual_rad"])
        cyc_s = f"{r['live_cycle']:>3}/195"
        print(
            f"{r['nslc']:<16} | {r['t_nenn_formatted']:<25} | {r['t_nenn_drift_s']:>+10.2f} | "
            f"{r['dist_km']:>8.1f} | {sig_s:>9} | {corr_s:>10} | {cyc_s:>8} | {r['gate']:<16}"
        )

    print("-" * len(header))
    if valid_res:
        max_res = max(valid_res)
        mean_res = sum(valid_res) / len(valid_res)
        global_gate = "LOCKED (K-FEM stabil)" if max_res <= m_sdr else "BIFURCATION_WARN (Bulk-Ventil)"
        print(
            f"Aktive Knoten: {len(valid_res)}/{len(results)} | "
            f"Max |Korr-Residuum|: {max_res:.6f} rad | Mittel: {mean_res:.6f} rad | "
            f"m_SdR-Limit: {m_sdr:.6f} rad -> {global_gate}"
        )
    else:
        print("Keine vollstaendigen 26-s-Fenster empfangen -> OFFLINE_FALLBACK auf Anker-Sollphase.")


def main() -> None:
    parser = argparse.ArgumentParser(description="5-Knoten SeedLink 26-s Phasenresiduen-Vergleich (Order 633)")
    parser.add_argument("--constants", type=Path, default=DEFAULT_CONSTANTS_PATH)
    parser.add_argument("--mode", choices=["simulate", "live", "dir"], default="simulate")
    parser.add_argument("--duration", type=int, default=60, help="Streamdauer in Sekunden fuer --mode live")
    parser.add_argument("--input-dir", type=Path, default=Path("./seedlink_test"))
    parser.add_argument("--bulk-shift-rad", type=float, default=0.0005, help="Simulierter globaler Bulk-Phasenversatz")
    parser.add_argument("--json-out", type=Path, default=None, help="Optionaler JSON-Export fuer K-FEM-Weiterverarbeitung")
    args = parser.parse_args()

    cfg = load_constants(args.constants)
    profiles = [p for p in cfg["seismic_live"]["station_profiles"] if p.get("suitable_for_26s_phase", False)]
    ref_id = cfg["seismic_live"].get("reference_source_node_id", profiles[0]["id"])
    ref_profile = next((p for p in profiles if p["id"] == ref_id), profiles[0])

    if args.mode == "simulate":
        node_data = simulate_five_nodes(profiles, ref_profile, cfg, args.bulk_shift_rad)
    elif args.mode == "live":
        node_data = collect_live_obspy(profiles, args.duration)
    else:
        node_data = load_from_dir(profiles, args.input_dir)

    now_s = datetime.now(timezone.utc).timestamp()
    results = []
    for p in profiles:
        samples, fs, t0 = node_data[p["id"]]
        results.append(evaluate_node(p, ref_profile, samples, fs, t0, cfg, now_epoch_s=now_s))

    m_sdr = float(cfg["order_633_constants"]["m_sdr_rad"])
    print_report(results, m_sdr)

    if args.json_out is not None:
        args.json_out.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"\nK-FEM-Knotensnapshot gespeichert: {args.json_out}")


if __name__ == "__main__":
    main()
