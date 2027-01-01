#!/usr/bin/env python3
"""
Prueft empfangene MiniSEED-Dateien (.mseed) fuer den 26-s-Bony-Puls
gegen die Order-633-Norm (m_SdR = 1,127300 rad) und weist zu jedem
seismischen Mitschnitt die zugehoerige Universum-Nennzeit (T_Nenn / NUCLEAR_EP) aus.
Nutzt obspy fuer die Steim-1/2-Dekompression und 26-s-Quadraturphase;
faellt ohne obspy auf eine reine struct-Header-Inspektion zurueck.
"""

import math
import struct
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ANCHOR_UTC = datetime(2026, 8, 6, 19, 24, 30, tzinfo=timezone.utc).timestamp()
T_NENN_OFFSET_S = 66925.0
NUCLEAR_EP_SCALE = 0.99872889
BONY_PERIOD_S = 26.000000
BONY_HZ = 1.0 / BONY_PERIOD_S
BULK_HZ = 7.500000
Q_PHASE = 195
M_SDR_RAD = 1.127300


def compute_t_nenn(utc_epoch_s: float) -> tuple[str, float]:
    dt_real = utc_epoch_s - ANCHOR_UTC
    dt_nenn = dt_real * NUCLEAR_EP_SCALE
    drift_s = dt_nenn - dt_real
    total_s = int(math.floor(T_NENN_OFFSET_S + dt_nenn))
    days = total_s // 86400
    rem = total_s % 86400
    hh = rem // 3600
    mm = (rem % 3600) // 60
    ss = rem % 60
    return f"0000-00-{days:03d}, {hh:02d}:{mm:02d}:{ss:02d} Uhr", drift_s


def expected_bony_phase_rad(utc_epoch_s: float) -> float:
    dt_utc = utc_epoch_s - ANCHOR_UTC
    return (2.0 * math.pi * ((dt_utc % BONY_PERIOD_S) / BONY_PERIOD_S)) % (2.0 * math.pi)


def wrap_diff_rad(a: float, b: float) -> float:
    return (a - b + math.pi) % (2.0 * math.pi) - math.pi


def evaluate_26s_samples(samples: list[float], fs: float, t0_epoch: float) -> dict:
    duration_s = len(samples) / fs
    t_nenn_fmt, drift_s = compute_t_nenn(t0_epoch)
    if duration_s < BONY_PERIOD_S or fs <= 0.0:
        return {
            "gate": "OFFLINE_FALLBACK",
            "duration_s": duration_s,
            "t_nenn_formatted": t_nenn_fmt,
            "t_nenn_drift_s": drift_s,
        }

    mean = sum(samples) / len(samples)
    omega = (2.0 * math.pi * BONY_HZ) / fs
    re = sum((x - mean) * math.cos(omega * i) for i, x in enumerate(samples))
    im = -sum((x - mean) * math.sin(omega * i) for i, x in enumerate(samples))

    measured_rad = math.atan2(im, re) % (2.0 * math.pi)
    expected_rad = expected_bony_phase_rad(t0_epoch)
    residual_rad = abs(wrap_diff_rad(measured_rad, expected_rad))
    live_cycle = int(math.floor(((measured_rad / (2.0 * math.pi)) * BONY_PERIOD_S) * BULK_HZ)) % Q_PHASE
    soll_cycle = int(math.floor(((expected_rad / (2.0 * math.pi)) * BONY_PERIOD_S) * BULK_HZ)) % Q_PHASE
    gate = "LOCKED" if residual_rad <= M_SDR_RAD else "BIFURCATION_WARN"

    return {
        "gate": gate,
        "duration_s": duration_s,
        "t_nenn_formatted": t_nenn_fmt,
        "t_nenn_drift_s": drift_s,
        "expected_rad": expected_rad,
        "measured_rad": measured_rad,
        "residual_rad": residual_rad,
        "soll_cycle": soll_cycle,
        "live_cycle": live_cycle,
    }


def analyze_with_obspy(mseed_path: Path) -> None:
    from obspy import read  # type: ignore

    st = read(str(mseed_path))
    st.merge(method=1, fill_value="interpolate")
    tr = st[0]
    fs = float(tr.stats.sampling_rate)
    samples = [float(x) for x in tr.data]
    t0_epoch = tr.stats.starttime.timestamp
    res = evaluate_26s_samples(samples, fs, t0_epoch)

    print(f"   [ObsPy] {tr.id} | fs={fs:.2f} Hz | Samples={len(samples)} | Dauer={res['duration_s']:.1f} s")
    print(f"   [T_Nenn] {res['t_nenn_formatted']} (Drift={res['t_nenn_drift_s']:+.2f} s | UTC={tr.stats.starttime.isoformat()})")

    if res["gate"] == "OFFLINE_FALLBACK":
        print(f"   [Gate]  OFFLINE_FALLBACK (Fenster < {BONY_PERIOD_S:.0f} s; laengere Aufnahme noetig)")
        return

    print(
        f"   [26s]   Soll={res['expected_rad']:.6f} rad (Zyklus {res['soll_cycle']}/195) | "
        f"Live={res['measured_rad']:.6f} rad (Zyklus {res['live_cycle']}/195)"
    )
    print(f"   [Gate]  Residuum={res['residual_rad']:.6f} rad (Limit {M_SDR_RAD:.6f} rad) -> {res['gate']}")


def inspect_mseed_header_struct(mseed_path: Path) -> None:
    raw = mseed_path.read_bytes()
    if len(raw) < 48:
        print("   [Struct] Datei kleiner als 48-Byte-MiniSEED-Header.")
        return

    seq, qual, _, sta, loc, cha, net = struct.unpack(">6scx5s2s3s2s", raw[:20])
    year, doy, hh, mm, ss, _, ttt, nsamples, sr_fact, sr_mult = struct.unpack(">HHBBBBHHhh", raw[20:36])
    t0 = datetime(year, 1, 1, hh, mm, ss, ttt * 100, tzinfo=timezone.utc) + timedelta(days=doy - 1)
    t_nenn_fmt, drift_s = compute_t_nenn(t0.timestamp())
    records = len(raw) // 512

    print(
        f"   [Struct] {net.decode(errors='ignore').strip()}.{sta.decode(errors='ignore').strip()}."
        f"{loc.decode(errors='ignore').strip()}.{cha.decode(errors='ignore').strip()} "
        f"| Pakete={records} | Samples(Paket 1)={nsamples} | Start={t0.isoformat()}"
    )
    print(f"   [T_Nenn] {t_nenn_fmt} (Drift={drift_s:+.2f} s)")
    print("   [Info]   Fuer Steim-1/2-Dekompression und 26s-Phasenrechnung bitte `pip install obspy` ausfuehren.")


def main() -> None:
    if len(sys.argv) < 2:
        print("Nutzung: verify_mseed_26s.py <datei.mseed>")
        sys.exit(1)

    path = Path(sys.argv[1])
    if not path.exists() or path.stat().st_size == 0:
        print(f"   Keine gueltigen Daten in {path}")
        return

    try:
        import obspy  # noqa: F401
        analyze_with_obspy(path)
    except ImportError:
        inspect_mseed_header_struct(path)


if __name__ == "__main__":
    main()
