#!/usr/bin/env python3
"""
Lokaler Live-Bridge-Server für Manus & Web-Frontend (FKG V20 / Order 633)
========================================================================
Bindeglied zwischen den echten binären miniSEED/SeedLink-Streams (ObsPy)
und der statischen React-/Web-App: fragt alle 5 Kontinentalknoten
(G.EDA, GE.BKB, NL.HGN, IU.ANMO, IU.KIP) zyklisch ab, berechnet T_Nenn,
rechnet die 3,5-km/s-Rayleigh-Laufzeit heraus, löst das sphärische K-FEM-Netz
und stellt das ungeklemmte Live-Bran-Feld (raw_strain_rad) mit m_SdR = 1,127300 rad
als Gate-Schwelle über CORS-fähiges HTTP/JSON bereit.

Nutzung:
  # 1) Offline-Demo / Frontend-Integrationstest (ohne ObsPy / Netzwerk):
  python3 tools/kfem_live_bridge.py --mode simulate --port 8633

  # 2) Echter 5-Kontinente-SeedLink-Livebetrieb (benötigt `pip install obspy`):
  python3 tools/kfem_live_bridge.py --mode live --duration 60 --interval 60 --port 8633

Endpunkte:
  GET  /api/health         -> Serverstatus, Modus, Protokoll & aktuelle T_Nenn
  GET  /api/kfem/live      -> Komplettes Live-JSON (5 Knoten + K-FEM-Rohfeld u)
  GET  /api/kfem/nodes     -> Nur die 5 Kontinentalknoten inkl. T_Nenn & Residuen
  POST /api/kfem/refresh   -> Sofortige Neuberechnung anstoßen
"""

from __future__ import annotations

import argparse
import json
import sys
import threading
import time
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import kfem_spherical_solver as kfem  # noqa: E402
import multi_node_seedlink_26s as mn  # noqa: E402

DEFAULT_CONSTANTS_PATH = TOOLS_DIR.parent / "order633_constants.json"


class LiveBridgeState:
    def __init__(
        self,
        cfg: dict[str, Any],
        mode: str,
        duration_s: int,
        interval_s: int,
        mesh_nodes: int,
        kappa_bulk: float,
        bulk_shift_rad: float,
    ) -> None:
        self.cfg = cfg
        self.mode = mode
        self.duration_s = duration_s
        self.interval_s = interval_s
        self.mesh_nodes = mesh_nodes
        self.kappa_bulk = kappa_bulk
        self.bulk_shift_rad = bulk_shift_rad

        self.lock = threading.Lock()
        self.refresh_lock = threading.Lock()
        self.latest_payload: dict[str, Any] | None = None
        self.last_error: str | None = None
        self.update_count = 0
        self.stop_event = threading.Event()

    def compute_once(self) -> dict[str, Any]:
        with self.refresh_lock:
            profiles = [
                p
                for p in self.cfg["seismic_live"]["station_profiles"]
                if p.get("suitable_for_26s_phase", False)
            ]
            ref_id = self.cfg["seismic_live"].get(
                "reference_source_node_id", profiles[0]["id"]
            )
            ref_profile = next(
                (p for p in profiles if p["id"] == ref_id), profiles[0]
            )

            if self.mode == "simulate":
                node_data = mn.simulate_five_nodes(
                    profiles, ref_profile, self.cfg, self.bulk_shift_rad
                )
            elif self.mode == "live":
                node_data = mn.collect_live_obspy(profiles, self.duration_s)
            else:
                raise ValueError(f"Unbekannter Modus: {self.mode}")

            node_results = []
            for p in profiles:
                samples, fs, t0 = node_data[p["id"]]
                node_results.append(
                    mn.evaluate_node(p, ref_profile, samples, fs, t0, self.cfg)
                )

            field_res = kfem.build_and_solve_kfem(
                node_results=node_results,
                cfg=self.cfg,
                n_mesh=self.mesh_nodes,
                kappa_bulk=self.kappa_bulk,
            )

            now_s = datetime.now(timezone.utc).timestamp()
            t_nenn_now = mn.compute_t_nenn(now_s, self.cfg)
            m_sdr = float(self.cfg["order_633_constants"]["m_sdr_rad"])

            valid_res = [
                r["corr_residual_rad"]
                for r in node_results
                if r["corr_residual_rad"] is not None
            ]
            max_res = max(valid_res) if valid_res else None
            overall_gate = (
                "OFFLINE_FALLBACK"
                if max_res is None
                else ("LOCKED" if max_res <= m_sdr else "BIFURCATION_WARN")
            )

            payload = {
                "protocol": self.cfg["protocol"],
                "bridge_version": "1.1.0",
                "bridge_snapshot_utc_ms": int(round(now_s * 1000.0)),
                "bridge_snapshot_utc_iso": t_nenn_now["utc_iso"],
                "mode": self.mode,
                "live_display_rule": "UNCLAMPED_RAW_FIELD",
                "m_sdr_limit_rad": m_sdr,
                "updated_utc_iso": t_nenn_now["utc_iso"],
                "t_nenn_reference": t_nenn_now,
                "overall_gate": overall_gate,
                "active_nodes": len(valid_res),
                "total_nodes": len(node_results),
                "max_corrected_residual_rad": max_res,
                "nodes": node_results,
                "kfem_field": field_res,
            }

            with self.lock:
                self.latest_payload = payload
                self.last_error = None
                self.update_count += 1
            return payload

    def get_snapshot(self, force_refresh: bool = False) -> dict[str, Any]:
        if force_refresh or self.latest_payload is None:
            return self.compute_once()
        with self.lock:
            assert self.latest_payload is not None
            return self.latest_payload

    def background_loop(self) -> None:
        while not self.stop_event.is_set():
            try:
                self.compute_once()
            except Exception as exc:
                with self.lock:
                    self.last_error = str(exc)
                print(f"[Bridge-Fehler] {exc}", file=sys.stderr)
            self.stop_event.wait(self.interval_s)


def make_handler(state: LiveBridgeState) -> type[BaseHTTPRequestHandler]:
    class KfemBridgeHandler(BaseHTTPRequestHandler):
        def _send_cors_headers(self) -> None:
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Cache-Control", "no-store")

        def _send_json(self, code: int, body: Any) -> None:
            raw = json.dumps(body, indent=2, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(raw)

        def do_OPTIONS(self) -> None:  # noqa: N802
            self.send_response(HTTPStatus.NO_CONTENT)
            self._send_cors_headers()
            self.end_headers()

        def do_GET(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            qs = parse_qs(parsed.query)
            force = qs.get("refresh", ["0"])[0] in ("1", "true", "yes")

            if parsed.path in ("/", "/api/health"):
                now_s = datetime.now(timezone.utc).timestamp()
                t_nenn = mn.compute_t_nenn(now_s, state.cfg)
                with state.lock:
                    err = state.last_error
                    updates = state.update_count
                    has_data = state.latest_payload is not None
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "status": "ok" if err is None else "degraded",
                        "protocol": state.cfg["protocol"],
                        "mode": state.mode,
                        "live_display_rule": "UNCLAMPED_RAW_FIELD",
                        "m_sdr_limit_rad": state.cfg["order_633_constants"]["m_sdr_rad"],
                        "updates": updates,
                        "has_snapshot": has_data,
                        "last_error": err,
                        "t_nenn_now": t_nenn,
                    },
                )
                return

            if parsed.path == "/api/kfem/live":
                try:
                    snap = state.get_snapshot(force_refresh=force)
                    self._send_json(HTTPStatus.OK, snap)
                except Exception as exc:
                    self._send_json(
                        HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)}
                    )
                return

            if parsed.path == "/api/kfem/nodes":
                try:
                    snap = state.get_snapshot(force_refresh=force)
                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "protocol": snap["protocol"],
                            "mode": snap["mode"],
                            "t_nenn_reference": snap["t_nenn_reference"],
                            "overall_gate": snap["overall_gate"],
                            "m_sdr_limit_rad": snap["m_sdr_limit_rad"],
                            "nodes": snap["nodes"],
                        },
                    )
                except Exception as exc:
                    self._send_json(
                        HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)}
                    )
                return

            self._send_json(
                HTTPStatus.NOT_FOUND,
                {
                    "error": f"Unbekannter Pfad: {parsed.path}",
                    "endpoints": [
                        "/api/health",
                        "/api/kfem/live",
                        "/api/kfem/nodes",
                        "/api/kfem/refresh",
                    ],
                },
            )

        def do_POST(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            if parsed.path == "/api/kfem/refresh":
                try:
                    snap = state.get_snapshot(force_refresh=True)
                    self._send_json(HTTPStatus.OK, snap)
                except Exception as exc:
                    self._send_json(
                        HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)}
                    )
                return
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Unbekannter Pfad: {parsed.path}"})

        def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
            ts = datetime.now(timezone.utc).strftime("%H:%M:%S")
            print(f"[{ts}] {self.address_string()} - {format % args}")

    return KfemBridgeHandler


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Lokaler Live-Bridge-Server (SeedLink miniSEED -> K-FEM JSON/HTTP)"
    )
    parser.add_argument("--constants", type=Path, default=DEFAULT_CONSTANTS_PATH)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8633)
    parser.add_argument("--mode", choices=["simulate", "live"], default="simulate")
    parser.add_argument("--duration", type=int, default=60, help="SeedLink-Fensterdauer (s) im Live-Modus")
    parser.add_argument("--interval", type=int, default=60, help="Aktualisierungsintervall (s) im Hintergrund")
    parser.add_argument("--mesh-nodes", type=int, default=162)
    parser.add_argument("--kappa-bulk", type=float, default=0.125)
    parser.add_argument("--bulk-shift-rad", type=float, default=0.0005)
    args = parser.parse_args()

    cfg = mn.load_constants(args.constants)
    state = LiveBridgeState(
        cfg=cfg,
        mode=args.mode,
        duration_s=args.duration,
        interval_s=args.interval,
        mesh_nodes=args.mesh_nodes,
        kappa_bulk=args.kappa_bulk,
        bulk_shift_rad=args.bulk_shift_rad,
    )

    print("Initialisiere ersten 5-Knoten-K-FEM-Snapshot ...")
    try:
        snap = state.compute_once()
        print(
            f"Initialisierung OK | T_Nenn={snap['t_nenn_reference']['t_nenn_formatted']} | "
            f"Aktive Knoten={snap['active_nodes']}/{snap['total_nodes']} | "
            f"Gate={snap['overall_gate']}"
        )
    except Exception as exc:
        state.last_error = str(exc)
        print(f"[Warnung] Initialer Snapshot fehlgeschlagen: {exc}", file=sys.stderr)

    worker = threading.Thread(target=state.background_loop, daemon=True)
    worker.start()

    server = ThreadingHTTPServer((args.host, args.port), make_handler(state))
    print(f"KFEM Live-Bridge läuft auf http://{args.host}:{args.port} (Modus: {args.mode})")
    print("Endpunkte: GET /api/health | GET /api/kfem/live | GET /api/kfem/nodes | POST /api/kfem/refresh")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBeende Live-Bridge ...")
    finally:
        state.stop_event.set()
        server.server_close()


if __name__ == "__main__":
    main()
