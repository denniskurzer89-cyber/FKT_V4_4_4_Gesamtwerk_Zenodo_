#!/usr/bin/env python3
"""
FKG V20 / Order 633 — Lokale Test-Bridge fuer die Web-App (Port 8633) [v2]
===========================================================================
Simuliert den lokalen K-FEM-Bridge-Dienst (http://localhost:8633) exakt nach
der Spezifikation aus FKG_V20_Bridge_Uebergabe_PC.pdf und dem Schema v2 aus
fkg_v20_order633_live_aufnahme_20270101_033127.PDF.

Aenderungen in v2:
  - Strikte Kennzeichnung im Simulate-Modus: bridge_source = "BRIDGE_SIMULATE"
    (erst eine echte SeedLink-Messung darf "BRIDGE_LIVE" melden).
  - Dynamische Latenz-Berechnung aus dem Zeitstempel-Delta
    (now_utc_ms - window_end_utc_ms) statt hartcodierter 450 ms.

Endpunkte:
  - GET /api/health      -> Status, Modus, Knotenanzahl, Solver-Label
  - GET /api/kfem/live   -> K-FEM-JSON mit 5 Knoten, 162-Knoten-S^2-Feld,
                            T_Nenn-Zeitbezug, CORS-Headern & Gate-Status
  - OPTIONS *            -> CORS-Preflight fuer direkten Browser-/Web-App-Zugriff

Nutzung:
  1. Automatisierter Selbsttest (prueft Endpunkte, CORS & Abnahmekriterien):
     python3 test_kfem_live_bridge_v2.py --self-test

  2. Dauerhafter Test-Betrieb fuer die Web-App auf Port 8633:
     python3 test_kfem_live_bridge_v2.py --mode simulate --port 8633
     python3 test_kfem_live_bridge_v2.py --mode simulate --scenario warn --port 8633
     python3 test_kfem_live_bridge_v2.py --mode simulate --scenario valve --port 8633
"""

import argparse
import http.client
import json
import math
import threading
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np

# ---------------------------------------------------------------------------
# 1. Eingefrorene Order-633-Normkonstanten (FKG_V20_Bridge_Uebergabe_PC.pdf)
# ---------------------------------------------------------------------------
ANCHOR_UTC_EPOCH_S = 1786044270.0  # 2026-08-06T19:24:30Z
ANCHOR_OFFSET_S = 66925.0
NUCLEAR_FACTOR = 0.99872889        # E_p = 0.00127111
BONY_PERIOD_S = 26.000000
BONY_CYCLES_REF = 195
MSDR_LIMIT_RAD = 1.127300
RAYLEIGH_SPEED_KMS = 3.500000
KFEM_NODES_COUNT = 162
KFEM_KAPPA = 0.125
SAMPLE_RATE_HZ = 2
WINDOW_DURATION_MS = 52000         # 2 * 26,0 s Bony-Fenster
FILTER_SPEC = "linear_detrend_tukey10_zero_phase_rc_fft_0.034_0.044Hz_decim_2Hz"

STATIONS = [
    {
        "id": "epos_france_g_eda",
        "nslc": "G.EDA.00.LHZ",
        "region": "Afrika (Golf von Guinea / Kamerun)",
        "lat_deg": 3.87,
        "lon_deg": 11.52,
        "distance_km": 0.0,
        "rayleigh_delay_sec": 0.0,
        "base_residual_rad": -0.0005,
        "sim_feed_delay_ms": 420,
    },
    {
        "id": "geofon_ge_bkb",
        "nslc": "GE.BKB.--.BHZ",
        "region": "Asien (Balikpapan, Indonesien)",
        "lat_deg": -1.11,
        "lon_deg": 116.90,
        "distance_km": 11902.159,
        "rayleigh_delay_sec": 3400.617,
        "base_residual_rad": 0.0005,
        "sim_feed_delay_ms": 510,
    },
    {
        "id": "orfeus_eida_ws",
        "nslc": "NL.HGN.--.BHZ",
        "region": "Europa (Heimansgroeve, Niederlande)",
        "lat_deg": 50.76,
        "lon_deg": 5.93,
        "distance_km": 5354.258,
        "rayleigh_delay_sec": 1529.788,
        "base_residual_rad": -0.0004,
        "sim_feed_delay_ms": 385,
    },
    {
        "id": "earthscope_tls",
        "nslc": "IU.ANMO.00.LHZ",
        "region": "Nordamerika (Albuquerque, NM, USA)",
        "lat_deg": 34.95,
        "lon_deg": -106.46,
        "distance_km": 12192.105,
        "rayleigh_delay_sec": 3483.459,
        "base_residual_rad": 0.0006,
        "sim_feed_delay_ms": 465,
    },
    {
        "id": "earthscope_iu_kip",
        "nslc": "IU.KIP.10.BHZ",
        "region": "Pazifik (Kipapa, Hawaii, USA)",
        "lat_deg": 21.42,
        "lon_deg": -158.01,
        "distance_km": 17024.862,
        "rayleigh_delay_sec": 4864.246,
        "base_residual_rad": -0.0005,
        "sim_feed_delay_ms": 540,
    },
]


# ---------------------------------------------------------------------------
# 2. Sphaerisches 162-Knoten-Gitter (S^2 Fibonacci) & Laplace-Beltrami-Kopplung
# ---------------------------------------------------------------------------

def build_s2_grid(n_nodes: int = KFEM_NODES_COUNT) -> tuple[np.ndarray, np.ndarray]:
    """Erzeugt ein gleichverteiltes S^2-Gitter mit 162 Knoten."""
    indices = np.arange(0, n_nodes, dtype=np.float64) + 0.5
    phi = np.arccos(1.0 - 2.0 * indices / n_nodes)
    theta = math.pi * (1.0 + math.sqrt(5.0)) * indices
    x = np.cos(theta) * np.sin(phi)
    y = np.sin(theta) * np.sin(phi)
    z = np.cos(phi)
    xyz = np.column_stack([x, y, z])
    lat_deg = 90.0 - np.degrees(phi)
    lon_deg = (np.degrees(theta) + 180.0) % 360.0 - 180.0
    latlon = np.column_stack([lat_deg, lon_deg])
    return xyz, latlon


def latlon_to_xyz(lat_deg: float, lon_deg: float) -> np.ndarray:
    lat = math.radians(lat_deg)
    lon = math.radians(lon_deg)
    return np.array([
        math.cos(lat) * math.cos(lon),
        math.cos(lat) * math.sin(lon),
        math.sin(lat),
    ])


S2_XYZ, S2_LATLON = build_s2_grid(KFEM_NODES_COUNT)
STATION_XYZ = np.array([latlon_to_xyz(s["lat_deg"], s["lon_deg"]) for s in STATIONS])
_COS_DIST = np.clip(S2_XYZ @ STATION_XYZ.T, -1.0, 1.0)
_ANG_DIST = np.arccos(_COS_DIST)
_KERNEL = np.exp(-_ANG_DIST / max(KFEM_KAPPA * 4.0, 0.1))
_KERNEL /= np.sum(_KERNEL, axis=1, keepdims=True)


def wrap_pi(angle: float) -> float:
    """Wrappt Winkel exakt in [-pi, +pi]."""
    return float((angle + math.pi) % (2.0 * math.pi) - math.pi)


def compute_t_nenn(utc_s: float) -> dict:
    """Berechnet Universum-Nennzeit (NUCLEAR_EP) ab Anchor 2026-08-06T19:24:30Z."""
    elapsed_utc = utc_s - ANCHOR_UTC_EPOCH_S
    t_nenn_elapsed = elapsed_utc * NUCLEAR_FACTOR
    utc_lead_s = elapsed_utc - t_nenn_elapsed
    total_nenn_s = ANCHOR_OFFSET_S + t_nenn_elapsed
    days = int(total_nenn_s // 86400)
    rem = total_nenn_s % 86400
    hh = int(rem // 3600)
    mm = int((rem % 3600) // 60)
    ss = int(rem % 60)
    cycle_float = (utc_s - ANCHOR_UTC_EPOCH_S) / BONY_PERIOD_S
    cycle_idx = int(cycle_float) % BONY_CYCLES_REF
    expected_phase = float((cycle_float % 1.0) * 2.0 * math.pi)
    return {
        "t_nenn_formatted": f"0000-00-{days:03d}, {hh:02d}:{mm:02d}:{ss:02d} Uhr",
        "utc_lead_sec_since_anchor": round(utc_lead_s, 6),
        "bony_cycle_index": cycle_idx,
        "bony_expected_phase_t0_rad": round(expected_phase, 6),
    }


def generate_kfem_payload(scenario: str = "locked", now_s: float | None = None) -> dict:
    """
    Erzeugt ein vollstaendiges K-FEM-JSON-Payload fuer GET /api/kfem/live.
    Im Simulate-Modus wird bridge_source strikt auf 'BRIDGE_SIMULATE' gesetzt.
    """
    utc_s = now_s if now_s is not None else time.time()
    now_ms = int(round(utc_s * 1000.0))
    utc_iso = datetime.fromtimestamp(utc_s, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"
    t_nenn_info = compute_t_nenn(utc_s)

    if scenario == "warn":
        offset = 1.0800
    elif scenario == "valve":
        offset = 1.4363
    else:
        offset = 0.0

    nodes_out = []
    signed_residuals = []
    window_ends_ms = []

    for idx, st in enumerate(STATIONS):
        jitter = 0.00006 * math.sin(utc_s * 0.4 + idx * 1.1)
        res_signed = wrap_pi(offset + st["base_residual_rad"] + jitter)
        res_abs = abs(res_signed)
        signed_residuals.append(res_signed)

        # Simulierte Paketlaufzeit -> echte Latenz als Zeitstempel-Delta (now_ms - window_end_ms)
        sim_jitter_ms = int(round(35.0 * math.sin(utc_s * 0.7 + idx)))
        st_end_ms = now_ms - max(50, st["sim_feed_delay_ms"] + sim_jitter_ms)
        st_start_ms = st_end_ms - WINDOW_DURATION_MS
        measured_latency_ms = max(0, now_ms - st_end_ms)
        window_ends_ms.append(st_end_ms)

        node_gate = "WARN" if res_abs >= 0.90 * MSDR_LIMIT_RAD else "PASS"
        nodes_out.append({
            "id": st["id"],
            "nslc": st["nslc"],
            "region": st["region"],
            "distance_km": st["distance_km"],
            "rayleigh_delay_sec": st["rayleigh_delay_sec"],
            "window_start_utc_ms": st_start_ms,
            "window_end_utc_ms": st_end_ms,
            "sample_rate_hz": SAMPLE_RATE_HZ,
            "filter_spec": FILTER_SPEC,
            "latency_ms": measured_latency_ms,
            "corr_residual_signed_rad": round(res_signed, 6),
            "abs_residual_rad": round(res_abs, 6),
            "gate_status": node_gate,
        })

    # Datenalter bezogen auf den aeltesten/aktuellsten Knotenzeitstempel
    oldest_end_ms = min(window_ends_ms)
    bridge_data_age_ms = max(0, now_ms - oldest_end_ms)
    bridge_data_utc_iso = (
        datetime.fromtimestamp(oldest_end_ms / 1000.0, tz=timezone.utc)
        .strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3]
        + "Z"
    )

    res_vec = np.array(signed_residuals, dtype=np.float64)
    raw_field = _KERNEL @ res_vec
    raw_max_abs = float(np.max(np.abs(raw_field)))
    clamped_field = np.clip(raw_field, -MSDR_LIMIT_RAD, MSDR_LIMIT_RAD)
    clamped_count = int(np.sum(np.abs(raw_field) > MSDR_LIMIT_RAD))
    rms_clamped = float(np.sqrt(np.mean(clamped_field ** 2)))
    bulk_export_rad = float(np.sum(np.maximum(0.0, np.abs(raw_field) - MSDR_LIMIT_RAD)) * 0.20)
    monopole_coherence = float(abs(np.mean(raw_field)) / max(raw_max_abs, 1e-12))

    kfem_gate_status = "VALVE_ACTIVE" if raw_max_abs >= MSDR_LIMIT_RAD else "LOCKED"

    return {
        "schema_version": "fkg-v20-order633-bridge-v2",
        "governance": "ORA Governance Order 633",
        "plane": "NUCLEAR_EP",
        "utc_iso": utc_iso,
        "bridge_source": "BRIDGE_SIMULATE",
        "bridge_mode": f"SIMULATE_{scenario.upper()}",
        "bridge_data_utc_iso": bridge_data_utc_iso,
        "bridge_data_age_ms": bridge_data_age_ms,
        "m_sdr_limit_rad": MSDR_LIMIT_RAD,
        "kfem_solver_label": f"Laplace-Beltrami S² ({KFEM_NODES_COUNT} Knoten, κ = {KFEM_KAPPA})",
        "kfem_nodes_count": KFEM_NODES_COUNT,
        "kfem_kappa": KFEM_KAPPA,
        "kfem_raw_max_abs_rad": round(raw_max_abs, 6),
        "kfem_rms_clamped_rad": round(rms_clamped, 6),
        "kfem_clamped_nodes_count": clamped_count,
        "kfem_bulk_export_rad": round(bulk_export_rad, 6),
        "kfem_monopole_coherence": round(monopole_coherence, 3),
        "kfem_gate_status": kfem_gate_status,
        "t_nenn_formatted": t_nenn_info["t_nenn_formatted"],
        "utc_lead_sec_since_anchor": t_nenn_info["utc_lead_sec_since_anchor"],
        "bony_cycle_index": t_nenn_info["bony_cycle_index"],
        "bony_expected_phase_t0_rad": t_nenn_info["bony_expected_phase_t0_rad"],
        "nodes": nodes_out,
        "grid_preview": [
            {
                "lat_deg": round(float(S2_LATLON[i, 0]), 2),
                "lon_deg": round(float(S2_LATLON[i, 1]), 2),
                "u_raw_rad": round(float(raw_field[i]), 6),
                "u_clamped_rad": round(float(clamped_field[i]), 6),
            }
            for i in range(KFEM_NODES_COUNT)
        ],
    }


# ---------------------------------------------------------------------------
# 3. HTTP-Server mit CORS-Unterstuetzung
# ---------------------------------------------------------------------------

def make_handler(scenario: str):
    class KFEMBridgeHandler(BaseHTTPRequestHandler):
        def _send_cors_headers(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")

        def _send_json(self, status_code: int, payload: dict):
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self):
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()

        def do_GET(self):
            path = self.path.split("?")[0]
            if path == "/api/health":
                self._send_json(
                    200,
                    {
                        "status": "ok",
                        "bridge_source": "BRIDGE_SIMULATE",
                        "mode": f"simulate:{scenario}",
                        "solver": f"Laplace-Beltrami S² ({KFEM_NODES_COUNT} Knoten, κ = {KFEM_KAPPA})",
                        "stations": len(STATIONS),
                        "utc_iso": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    },
                )
            elif path == "/api/kfem/live":
                payload = generate_kfem_payload(scenario=scenario)
                self._send_json(200, payload)
            else:
                self._send_json(404, {"error": f"Unbekannter Endpunkt: {path}"})

        def log_message(self, format, *args):
            print(f"[Bridge 8633] {self.address_string()} - {format % args}")

    return KFEMBridgeHandler


# ---------------------------------------------------------------------------
# 4. Automatisierter Selbsttest gegen alle Abnahmekriterien
# ---------------------------------------------------------------------------

def run_self_test() -> None:
    """Startet lokalen Test-Server und prueft alle Endpunkte & Abnahmekriterien."""
    server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler("locked"))
    port = server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    try:
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)

        conn.request("OPTIONS", "/api/kfem/live")
        opt_resp = conn.getresponse()
        opt_resp.read()
        assert opt_resp.status == 204
        assert opt_resp.getheader("Access-Control-Allow-Origin") == "*"

        conn.request("GET", "/api/health")
        h_resp = conn.getresponse()
        health = json.loads(h_resp.read().decode("utf-8"))
        assert h_resp.status == 200
        assert health["status"] == "ok"
        assert health["bridge_source"] == "BRIDGE_SIMULATE"
        assert health["stations"] == 5

        conn.request("GET", "/api/kfem/live")
        l_resp = conn.getresponse()
        live = json.loads(l_resp.read().decode("utf-8"))
        conn.close()

        assert l_resp.status == 200
        assert l_resp.getheader("Access-Control-Allow-Origin") == "*"
        assert live["bridge_source"] == "BRIDGE_SIMULATE"
        assert live["kfem_nodes_count"] == 162
        assert 0.0 < live["kfem_raw_max_abs_rad"] < MSDR_LIMIT_RAD
        assert live["kfem_gate_status"] == "LOCKED"
        assert live["bridge_data_age_ms"] > 0
        assert len(live["nodes"]) == 5
        assert len(live["grid_preview"]) == 162

        latencies = {node["latency_ms"] for node in live["nodes"]}
        assert len(latencies) > 1, "Latenz muss pro Knoten aus Zeitstempel-Delta berechnet sein."
        assert live["bridge_data_age_ms"] == max(node["latency_ms"] for node in live["nodes"])

        for node in live["nodes"]:
            assert node["corr_residual_signed_rad"] != 0.0
            assert abs(node["corr_residual_signed_rad"]) <= math.pi
            assert node["sample_rate_hz"] == 2
            assert node["filter_spec"] == FILTER_SPEC
            assert node["window_start_utc_ms"] < node["window_end_utc_ms"]

        valve_payload = generate_kfem_payload(scenario="valve")
        assert valve_payload["bridge_source"] == "BRIDGE_SIMULATE"
        assert valve_payload["kfem_raw_max_abs_rad"] >= MSDR_LIMIT_RAD
        assert valve_payload["kfem_gate_status"] == "VALVE_ACTIVE"
        assert valve_payload["kfem_clamped_nodes_count"] > 0
        assert valve_payload["kfem_bulk_export_rad"] > 0.0

        print(
            "[OK] Alle Bridge-Selbsttests bestanden "
            "(CORS, Health, BRIDGE_SIMULATE, dynamische Latenz, 5 Knoten, 162-S^2-Feld, VALVE-Trigger)."
        )
        print(json.dumps({k: v for k, v in live.items() if k != "grid_preview"}, indent=2, ensure_ascii=False))
    finally:
        server.shutdown()
        server.server_close()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="FKG V20 / Order 633 Test-Bridge fuer die Web-App (http://localhost:8633)"
    )
    parser.add_argument("--mode", choices=["simulate"], default="simulate", help="Betriebsmodus der Test-Bridge")
    parser.add_argument("--scenario", choices=["locked", "warn", "valve"], default="locked", help="Testszenario (locked, warn, valve)")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="Bind-Adresse (Standard: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8633, help="HTTP-Port (Standard: 8633)")
    parser.add_argument("--self-test", action="store_true", help="Fuehrt automatisierten HTTP- & Schema-Test aus und beendet sich")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return 0

    server = ThreadingHTTPServer((args.host, args.port), make_handler(args.scenario))
    print(f"FKG V20 Test-Bridge (BRIDGE_SIMULATE) laeuft auf http://{args.host}:{args.port} (Szenario: {args.scenario})")
    print(f"  - Health : http://{args.host}:{args.port}/api/health")
    print(f"  - Live   : http://{args.host}:{args.port}/api/kfem/live")
    print("Beenden mit Strg+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBridge wird beendet...")
    finally:
        server.shutdown()
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
