#!/usr/bin/env python3
"""
FKG V20 / Order 633 — ObsPy SeedLink Live-Testskript für die 5 Globalen Stationen
=================================================================================
Prüft am PC (mit aktivem Internetzugang und installiertem `obspy`), ob alle
5 Referenz-Stationen aktuell Live-miniSEED-Pakete über SeedLink liefern:

  1. G.EDA.00.LHZ   -> rtserve.resif.fr:18000       (EPOS-France / RESIF)
  2. GE.BKB.--.BHZ  -> geofon.gfz.de:18000          (GFZ GEOFON)
  3. NL.HGN.--.BHZ  -> eida.orfeus-eu.org:18000     (ORFEUS / EIDA)
  4. IU.ANMO.00.LHZ -> rtserve.earthscope.org:18000 (EarthScope, ex-IRIS)
  5. IU.KIP.10.BHZ  -> rtserve.earthscope.org:18000 (EarthScope, ex-IRIS)

Funktionen:
  - Parallele oder sequentielle Abfrage per ObsPy `EasySeedLinkClient`
  - Zeitbegrenzter Empfang (`--timeout`, Standard: 20 s) via `conn.terminate()`
  - Optionale `INFO:STREAMS`-Prüfung zur Verifikation von Location-Codes (`--info`)
  - Berechnung der aktuellen Daten-Latenz (ms) und Abtastrate (Hz)
  - Optionaler JSON-Bericht (`--out-json`) zur Übergabe an `order633_constants.json`
  - Integrierter `--self-test` (Mock-Modus ohne Internet/ObsPy)

Quellenbasis:
  - FKG_V20_Bridge_Uebergabe_PC.pdf (Bau-/Startschritte & Location-Code-Check)
  - gempa GmbH / EPOS-France / ORFEUS / ObsPy easyseedlink.py
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import threading
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from typing import Any, Callable


# ---------------------------------------------------------------------------
# 1. Stations-Konfiguration (5 globale FKG-V20-Knoten)
# ---------------------------------------------------------------------------

STATIONS_CONFIG: list[dict[str, Any]] = [
    {
        "id": "epos_france_g_eda",
        "nslc": "G.EDA.00.LHZ",
        "net": "G",
        "sta": "EDA",
        "loc": "00",
        "cha": "LHZ",
        "selector": "00LHZ",
        "server": "rtserve.resif.fr:18000",
        "region": "Afrika (Golf von Guinea / Kamerun)",
        "distance_km": 0.0,
    },
    {
        "id": "geofon_ge_bkb",
        "nslc": "GE.BKB.--.BHZ",
        "net": "GE",
        "sta": "BKB",
        "loc": "--",
        "cha": "BHZ",
        "selector": "BHZ",
        "server": "geofon.gfz.de:18000",
        "region": "Asien (Balikpapan, Indonesien)",
        "distance_km": 11902.159,
    },
    {
        "id": "orfeus_eida_ws",
        "nslc": "NL.HGN.--.BHZ",
        "net": "NL",
        "sta": "HGN",
        "loc": "--",
        "cha": "BHZ",
        "selector": "BHZ",
        "server": "eida.orfeus-eu.org:18000",
        "region": "Europa (Heimansgroeve, Niederlande)",
        "distance_km": 5354.258,
    },
    {
        "id": "earthscope_tls",
        "nslc": "IU.ANMO.00.LHZ",
        "net": "IU",
        "sta": "ANMO",
        "loc": "00",
        "cha": "LHZ",
        "selector": "00LHZ",
        "server": "rtserve.earthscope.org:18000",
        "region": "Nordamerika (Albuquerque, NM, USA)",
        "distance_km": 12192.105,
    },
    {
        "id": "earthscope_iu_kip",
        "nslc": "IU.KIP.10.BHZ",
        "net": "IU",
        "sta": "KIP",
        "loc": "10",
        "cha": "BHZ",
        "selector": "10BHZ",
        "server": "rtserve.earthscope.org:18000",
        "region": "Pazifik (Kipapa, Hawaii, USA)",
        "distance_km": 17024.862,
    },
]


@dataclass
class StationProbeResult:
    id: str
    nslc: str
    server: str
    region: str
    status: str  # LIVE_OK | NO_PACKETS_TIMEOUT | ERROR
    packets_received: int = 0
    total_samples: int = 0
    sampling_rate_hz: float | None = None
    first_sample_utc: str | None = None
    last_sample_utc: str | None = None
    latency_ms: int | None = None
    observed_trace_id: str | None = None
    info_streams_match: bool | None = None
    elapsed_sec: float = 0.0
    error_message: str | None = None


# ---------------------------------------------------------------------------
# 2. ObsPy SeedLink Probe-Logik
# ---------------------------------------------------------------------------

def _iso_from_timestamp(ts_epoch: float) -> str:
    return datetime.fromtimestamp(ts_epoch, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


def probe_station_seedlink(
    station: dict[str, Any],
    timeout_sec: float = 20.0,
    max_packets: int = 2,
    check_info: bool = False,
    client_factory: Callable[[str], Any] | None = None,
) -> StationProbeResult:
    """
    Verbindet sich mit dem SeedLink-Server der Station, abonniert den Stream
    und wartet maximal `timeout_sec` Sekunden auf bis zu `max_packets` Pakete.
    """
    t0 = time.monotonic()
    result = StationProbeResult(
        id=station["id"],
        nslc=station["nslc"],
        server=station["server"],
        region=station["region"],
        status="NO_PACKETS_TIMEOUT",
    )

    if client_factory is None:
        try:
            from obspy.clients.seedlink.easyseedlink import EasySeedLinkClient
        except ImportError as exc:
            result.status = "ERROR"
            result.error_message = (
                f"ObsPy nicht installiert ({exc}). Bitte `pip install obspy` oder `conda install obspy` ausführen."
            )
            result.elapsed_sec = round(time.monotonic() - t0, 3)
            return result
        base_cls = EasySeedLinkClient
    else:
        base_cls = client_factory

    stop_event = threading.Event()

    class ProbeClient(base_cls):  # type: ignore[misc,valid-type]
        def __init__(self, server_url: str):
            super().__init__(server_url, autoconnect=True)

        def on_data(self, trace: Any) -> None:
            now_epoch = time.time()
            result.packets_received += 1
            npts = int(getattr(trace.stats, "npts", len(getattr(trace, "data", []))))
            result.total_samples += npts
            result.sampling_rate_hz = float(getattr(trace.stats, "sampling_rate", 0.0))
            result.observed_trace_id = str(getattr(trace, "id", station["nslc"]))

            start_ts = float(trace.stats.starttime.timestamp)
            end_ts = float(trace.stats.endtime.timestamp)
            if result.first_sample_utc is None:
                result.first_sample_utc = _iso_from_timestamp(start_ts)
            result.last_sample_utc = _iso_from_timestamp(end_ts)
            result.latency_ms = max(0, int(round((now_epoch - end_ts) * 1000.0)))
            result.status = "LIVE_OK"

            if result.packets_received >= max_packets:
                stop_event.set()
                try:
                    self.conn.terminate()
                except Exception:
                    pass

        def on_seedlink_error(self) -> None:
            if result.packets_received == 0:
                result.status = "ERROR"
                result.error_message = "SeedLink-Server meldete ERROR (z. B. ungültiger Selector/Station)."
            stop_event.set()
            try:
                self.conn.terminate()
            except Exception:
                pass

        def on_terminate(self) -> None:
            stop_event.set()

    client = None
    timer = None
    try:
        client = ProbeClient(station["server"])

        if check_info:
            try:
                streams_xml = client.get_info("STREAMS")
                # Grober Abgleich, ob Station und Kanal im INFO:STREAMS XML vorkommen
                result.info_streams_match = (
                    station["sta"] in streams_xml and station["cha"] in streams_xml
                )
            except Exception:
                result.info_streams_match = None

        # Multi-Station-Stream-Auswahl gemäß ObsPy EasySeedLinkClient
        try:
            client.select_stream(station["net"], station["sta"], station["selector"])
        except Exception:
            # Fallback auf reinen Kanal-Selector (z. B. 'LHZ' statt '00LHZ'), falls Server Location-Präfix ablehnt
            client.select_stream(station["net"], station["sta"], station["cha"])

        def _abort_on_timeout() -> None:
            if not stop_event.is_set():
                stop_event.set()
                try:
                    client.conn.terminate()
                except Exception:
                    pass

        timer = threading.Timer(timeout_sec, _abort_on_timeout)
        timer.daemon = True
        timer.start()

        client.run()
    except Exception as exc:
        if result.packets_received == 0:
            result.status = "ERROR"
            result.error_message = f"{type(exc).__name__}: {exc}"
    finally:
        if timer is not None:
            timer.cancel()
        if client is not None:
            try:
                client.close()
            except Exception:
                pass

    result.elapsed_sec = round(time.monotonic() - t0, 3)
    return result


def run_all_probes(
    stations: list[dict[str, Any]],
    timeout_sec: float = 20.0,
    max_packets: int = 2,
    check_info: bool = False,
    parallel: bool = True,
    client_factory: Callable[[str], Any] | None = None,
) -> list[StationProbeResult]:
    """Führt den SeedLink-Test für alle ausgewählten Stationen aus."""
    if not parallel or len(stations) <= 1:
        return [
            probe_station_seedlink(
                st,
                timeout_sec=timeout_sec,
                max_packets=max_packets,
                check_info=check_info,
                client_factory=client_factory,
            )
            for st in stations
        ]

    results: list[StationProbeResult | None] = [None] * len(stations)
    threads: list[threading.Thread] = []

    def _worker(idx: int, st: dict[str, Any]) -> None:
        results[idx] = probe_station_seedlink(
            st,
            timeout_sec=timeout_sec,
            max_packets=max_packets,
            check_info=check_info,
            client_factory=client_factory,
        )

    for i, st in enumerate(stations):
        t = threading.Thread(target=_worker, args=(i, st), daemon=True)
        t.start()
        threads.append(t)

    for t in threads:
        t.join(timeout=timeout_sec + 5.0)

    return [r for r in results if r is not None]


# ---------------------------------------------------------------------------
# 3. Ausgabe & Selbsttest (ohne Internet/ObsPy lauffähig)
# ---------------------------------------------------------------------------

def print_summary_table(results: list[StationProbeResult]) -> None:
    print("\n=== FKG V20 / Order 633 — ObsPy SeedLink 5-Stationen-Test ===")
    header = (
        f"{'NSLC':<16} | {'Server':<28} | {'Status':<18} | {'Pakete':>6} | "
        f"{'Samples':>7} | {'Hz':>5} | {'Latenz(ms)':>10} | {'Dauer(s)':>8}"
    )
    print(header)
    print("-" * len(header))
    for r in results:
        hz_str = f"{r.sampling_rate_hz:.1f}" if r.sampling_rate_hz is not None else "-"
        lat_str = f"{r.latency_ms}" if r.latency_ms is not None else "-"
        print(
            f"{r.nslc:<16} | {r.server:<28} | {r.status:<18} | {r.packets_received:>6} | "
            f"{r.total_samples:>7} | {hz_str:>5} | {lat_str:>10} | {r.elapsed_sec:>8.2f}"
        )
        if r.error_message:
            print(f"   -> Hinweis: {r.error_message}")
        elif r.observed_trace_id and r.observed_trace_id != r.nslc:
            print(f"   -> Beobachtete Trace-ID: {r.observed_trace_id}")

    live_count = sum(1 for r in results if r.status == "LIVE_OK")
    print(f"\nErgebnis: {live_count}/{len(results)} Stationen liefern aktiv Live-Pakete.")


def run_self_test() -> None:
    """Testet den kompletten Probe-Ablauf mit einem simulierten EasySeedLinkClient."""

    class _FakeTimestamp:
        def __init__(self, epoch: float):
            self.timestamp = epoch

    class _FakeStats:
        def __init__(self, npts: int, sr: float, start_ep: float, end_ep: float):
            self.npts = npts
            self.sampling_rate = sr
            self.starttime = _FakeTimestamp(start_ep)
            self.endtime = _FakeTimestamp(end_ep)

    class _FakeTrace:
        def __init__(self, trace_id: str, npts: int, sr: float, end_offset_s: float = 0.45):
            now = time.time()
            end_ep = now - end_offset_s
            start_ep = end_ep - (npts / sr)
            self.id = trace_id
            self.stats = _FakeStats(npts, sr, start_ep, end_ep)
            self.data = [0.0] * npts

    class _FakeConn:
        def __init__(self):
            self.terminated = False

        def terminate(self) -> None:
            self.terminated = True

    class _MockEasySeedLinkClient:
        def __init__(self, server_url: str, autoconnect: bool = True):
            self.server_url = server_url
            self.conn = _FakeConn()
            self.selected: list[tuple[str, str, str | None]] = []

        def get_info(self, level: str) -> str:
            return "<seedlink><station name='BKB' network='GE'><stream seedname='BHZ'/></station></seedlink>"

        def select_stream(self, net: str, station: str, selector: str | None = None) -> None:
            self.selected.append((net, station, selector))

        def run(self) -> None:
            net, sta, sel = self.selected[0]
            # Simuliere Timeout bei einer Teststation? Nein, bei allen 5 Stationen 2 Pakete liefern
            cha = sel[-3:] if sel else "BHZ"
            loc = sel[:-3] if (sel and len(sel) > 3) else ""
            trace_id = f"{net}.{sta}.{loc}.{cha}"
            sr = 1.0 if cha == "LHZ" else 20.0
            for _ in range(2):
                if self.conn.terminated:
                    break
                self.on_data(_FakeTrace(trace_id, npts=int(sr * 10), sr=sr))
                time.sleep(0.01)

        def close(self) -> None:
            pass

        def on_data(self, trace: Any) -> None:
            pass

    results = run_all_probes(
        STATIONS_CONFIG,
        timeout_sec=5.0,
        max_packets=2,
        check_info=True,
        parallel=True,
        client_factory=_MockEasySeedLinkClient,
    )
    assert len(results) == 5
    assert all(r.status == "LIVE_OK" for r in results)
    assert all(r.packets_received == 2 for r in results)
    assert all(r.latency_ms is not None and 200 <= r.latency_ms <= 2000 for r in results)
    print("[OK] Selbsttest bestanden: Alle 5 Stationen im Mock-SeedLink-Lauf geprueft (LIVE_OK).")
    print_summary_table(results)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="FKG V20 / Order 633 — ObsPy SeedLink Live-Test für die 5 globalen Stationen"
    )
    parser.add_argument(
        "--station",
        type=str,
        default=None,
        help="Optionaler Filter auf eine Station (z. B. G.EDA, GE.BKB, NL.HGN, IU.ANMO, IU.KIP)",
    )
    parser.add_argument("--timeout", type=float, default=20.0, help="Timeout pro Station in Sekunden (Standard: 20)")
    parser.add_argument("--packets", type=int, default=2, help="Anzahl erwarteter Pakete pro Station (Standard: 2)")
    parser.add_argument("--info", action="store_true", help="Prüft zusätzlich INFO:STREAMS auf dem Server")
    parser.add_argument("--sequential", action="store_true", help="Stationen nacheinander statt parallel abfragen")
    parser.add_argument("--out-json", type=str, default=None, help="Optionaler JSON-Export der Testergebnisse")
    parser.add_argument("--self-test", action="store_true", help="Führt lokalen Mock-Selbsttest ohne Internet aus")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return 0

    selected = STATIONS_CONFIG
    if args.station:
        q = args.station.strip().upper()
        selected = [s for s in STATIONS_CONFIG if q in s["nslc"].upper() or q in s["id"].upper()]
        if not selected:
            print(f"Fehler: Keine Station passend zu '{args.station}' gefunden.", file=sys.stderr)
            return 2

    results = run_all_probes(
        selected,
        timeout_sec=args.timeout,
        max_packets=args.packets,
        check_info=args.info,
        parallel=not args.sequential,
    )
    print_summary_table(results)

    if args.out_json:
        payload = {
            "checked_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "timeout_sec": args.timeout,
            "target_packets": args.packets,
            "live_stations_count": sum(1 for r in results if r.status == "LIVE_OK"),
            "total_stations_count": len(results),
            "stations": [asdict(r) for r in results],
        }
        os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
        print(f"\n[Export] JSON-Bericht gespeichert: {args.out_json}")

    live_count = sum(1 for r in results if r.status == "LIVE_OK")
    return 0 if live_count == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
