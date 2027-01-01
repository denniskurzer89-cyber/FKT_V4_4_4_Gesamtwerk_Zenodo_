#!/usr/bin/env python3
"""
Leichtgewichtiger Sphärischer K-FEM-Löser (FKG V20 / Order 633)
===============================================================
Projiziert 5-Knoten-JSON-Snapshots (aus `multi_node_seedlink_26s.py --json-out`)
auf ein sphärisches 3D-Bran-Gitter (S^2), löst das gedämpfte
Laplace-Beltrami-System (K_S2 + kappa_Bulk * I) u = F_Nodes, verankert die
Bran-Dynamik explizit an der Universum-Nennzeit (T_Nenn / NUCLEAR_EP), prüft das
rekonstruierte Scherspannungsfeld gegen m_SdR = 1,127300 rad und quantifiziert
den isentropischen 4D-Bulk-Echo-Export (Delta S = 0).

Nutzung:
  # 1) Snapshot erzeugen & direkt durch den K-FEM-Löser schicken:
  python3 tools/multi_node_seedlink_26s.py --mode simulate --json-out kfem_nodes.json
  python3 tools/kfem_spherical_solver.py --input kfem_nodes.json

  # 2) Mit Feld-Export für Visualisierung / Weltkarte:
  python3 tools/kfem_spherical_solver.py --input kfem_nodes.json --json-out kfem_field.json
"""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DEFAULT_CONSTANTS_PATH = Path(__file__).resolve().parent.parent / "order633_constants.json"


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def compute_t_nenn(utc_epoch_s: float, cfg: dict[str, Any]) -> dict[str, Any]:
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
    return {
        "utc_epoch_s": round(utc_epoch_s, 3),
        "utc_iso": datetime.fromtimestamp(utc_epoch_s, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "t_nenn_formatted": f"0000-00-{days:03d}, {hh:02d}:{mm:02d}:{ss:02d} Uhr",
        "t_nenn_drift_s": round(drift_s, 2),
        "t_nenn_plane": "NUCLEAR_EP",
    }


def latlon_to_xyz(lat_deg: float, lon_deg: float) -> tuple[float, float, float]:
    lat = math.radians(lat_deg)
    lon = math.radians(lon_deg)
    clat = math.cos(lat)
    return (clat * math.cos(lon), clat * math.sin(lon), math.sin(lat))


def xyz_to_latlon(x: float, y: float, z: float) -> tuple[float, float]:
    z_clamped = max(-1.0, min(1.0, z))
    lat = math.degrees(math.asin(z_clamped))
    lon = math.degrees(math.atan2(y, x))
    return lat, lon


def great_circle_angle(a: tuple[float, float, float], b: tuple[float, float, float]) -> float:
    dot = max(-1.0, min(1.0, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
    return math.acos(dot)


def generate_fibonacci_sphere(n_nodes: int) -> list[tuple[float, float, float]]:
    """Erzeugt ein gleichmäßig verteiltes sphärisches 3D-Bran-Gitter auf S^2."""
    pts: list[tuple[float, float, float]] = []
    golden_angle = math.pi * (3.0 - math.sqrt(5.0))
    for i in range(n_nodes):
        y = 1.0 - (2.0 * i) / float(max(1, n_nodes - 1))
        radius = math.sqrt(max(0.0, 1.0 - y * y))
        theta = golden_angle * i
        x = math.cos(theta) * radius
        z = math.sin(theta) * radius
        pts.append((x, y, z))
    return pts


def solve_linear_system(a: list[list[float]], b: list[float]) -> list[float]:
    """Reiner Python-Gauß-Löser mit partieller Pivotisierung (keine Fremd-Pakete nötig)."""
    n = len(b)
    mat = [row[:] + [b[i]] for i, row in enumerate(a)]

    for col in range(n):
        pivot_row = max(range(col, n), key=lambda r: abs(mat[r][col]))
        if abs(mat[pivot_row][col]) < 1e-12:
            continue
        mat[col], mat[pivot_row] = mat[pivot_row], mat[col]

        diag = mat[col][col]
        for j in range(col, n + 1):
            mat[col][j] /= diag

        for r in range(n):
            if r == col:
                continue
            factor = mat[r][col]
            if factor == 0.0:
                continue
            for j in range(col, n + 1):
                mat[r][j] -= factor * mat[col][j]

    return [mat[i][n] for i in range(n)]


def build_and_solve_kfem(
    node_results: list[dict[str, Any]],
    cfg: dict[str, Any],
    n_mesh: int = 162,
    kappa_bulk: float = 0.125,
    k_neighbors: int = 6,
    coupling_sigma_rad: float = 0.55,
) -> dict[str, Any]:
    c633 = cfg["order_633_constants"]
    m_sdr = float(c633["m_sdr_rad"])
    e_p_pct = float(cfg["planes"]["NUCLEAR_EP"]["e_p_percent"])

    profile_coords: dict[str, tuple[float, float]] = {
        p["id"]: (float(p["lat"]), float(p["lon"]))
        for p in cfg["seismic_live"]["station_profiles"]
    }

    active_nodes: list[dict[str, Any]] = []
    for r in node_results:
        if r.get("corr_residual_rad") is None or r.get("gate") == "OFFLINE_FALLBACK":
            continue
        lat, lon = profile_coords.get(r["id"], (0.0, 0.0))
        utc_s = float(r.get("utc_epoch_s", datetime.now(timezone.utc).timestamp()))
        t_nenn_node = (
            {
                "utc_epoch_s": utc_s,
                "utc_iso": r["utc_iso"],
                "t_nenn_formatted": r["t_nenn_formatted"],
                "t_nenn_drift_s": float(r["t_nenn_drift_s"]),
                "t_nenn_plane": r.get("t_nenn_plane", "NUCLEAR_EP"),
            }
            if "t_nenn_formatted" in r and "t_nenn_drift_s" in r and "utc_iso" in r
            else compute_t_nenn(utc_s, cfg)
        )
        active_nodes.append({
            "id": r["id"],
            "nslc": r["nslc"],
            "region": r.get("region", "-"),
            "lat": lat,
            "lon": lon,
            "xyz": latlon_to_xyz(lat, lon),
            "corr_residual_rad": float(r["corr_residual_rad"]),
            "corr_residual_signed_rad": float(r.get("corr_residual_signed_rad", r["corr_residual_rad"])),
            "raw_residual_rad": float(r.get("raw_residual_rad", r["corr_residual_rad"])),
            "live_cycle": int(r["live_cycle"]),
            **t_nenn_node,
        })

    if active_nodes:
        mean_utc_s = sum(nd["utc_epoch_s"] for nd in active_nodes) / len(active_nodes)
        t_nenn_ref = compute_t_nenn(mean_utc_s, cfg)
    elif node_results and "utc_epoch_s" in node_results[0]:
        t_nenn_ref = compute_t_nenn(float(node_results[0]["utc_epoch_s"]), cfg)
    else:
        t_nenn_ref = compute_t_nenn(datetime.now(timezone.utc).timestamp(), cfg)

    mesh_xyz = generate_fibonacci_sphere(n_mesh)

    mat_a = [[0.0] * n_mesh for _ in range(n_mesh)]
    rhs_b = [0.0] * n_mesh

    for i in range(n_mesh):
        dists = []
        for j in range(n_mesh):
            if i == j:
                continue
            ang = great_circle_angle(mesh_xyz[i], mesh_xyz[j])
            dists.append((ang, j))
        dists.sort(key=lambda item: item[0])
        neighbors = dists[:k_neighbors]

        diag_sum = 0.0
        for ang, j in neighbors:
            w = 1.0 / max(ang * ang, 1e-4)
            mat_a[i][j] -= w
            diag_sum += w
        mat_a[i][i] += diag_sum + kappa_bulk

    node_pin_weight = 12.0
    for nd in active_nodes:
        for i in range(n_mesh):
            ang = great_circle_angle(mesh_xyz[i], nd["xyz"])
            kernel = math.exp(-0.5 * (ang / coupling_sigma_rad) ** 2)
            if kernel > 0.05:
                w_pin = node_pin_weight * kernel
                mat_a[i][i] += w_pin
                rhs_b[i] += w_pin * nd["corr_residual_signed_rad"]

    raw_field = solve_linear_system(mat_a, rhs_b)

    clamped_field: list[float] = []
    bulk_overflow: list[float] = []
    clamped_indices: list[int] = []

    for idx, val in enumerate(raw_field):
        mag = abs(val)
        if mag > m_sdr:
            clamped_field.append(math.copysign(m_sdr, val))
            bulk_overflow.append(mag - m_sdr)
            clamped_indices.append(idx)
        else:
            clamped_field.append(val)
            bulk_overflow.append(0.0)

    max_raw = max((abs(v) for v in raw_field), default=0.0)
    min_raw = min((abs(v) for v in raw_field), default=0.0)
    rms_clamped = math.sqrt(sum(v * v for v in clamped_field) / len(clamped_field)) if clamped_field else 0.0
    mean_raw = sum(raw_field) / len(raw_field) if raw_field else 0.0

    bulk_echo_monopole_ratio = min(1.0, abs(mean_raw) / max(rms_clamped, 1e-9)) if rms_clamped > 0 else 0.0
    total_bulk_export = sum(bulk_overflow)

    ora_thermal_relief_pct = 80.000000
    ora_lossless_bulk_pct = 100.0 - ora_thermal_relief_pct - e_p_pct

    peak_idx = max(range(len(raw_field)), key=lambda i: abs(raw_field[i])) if raw_field else 0
    peak_lat, peak_lon = xyz_to_latlon(*mesh_xyz[peak_idx])

    if not active_nodes:
        status = "OFFLINE_FALLBACK"
    elif clamped_indices:
        status = "BULK_VENTIL_AKTIV (m_SdR-Clamping & 4D-Bulk-Export)"
    else:
        status = "LOCKED (3D-Bran innerhalb m_SdR stabil)"

    mesh_out = []
    for idx, xyz in enumerate(mesh_xyz):
        lat, lon = xyz_to_latlon(*xyz)
        mesh_out.append({
            "node_id": idx,
            "lat": round(lat, 4),
            "lon": round(lon, 4),
            "raw_strain_rad": round(raw_field[idx], 6),
            "clamped_strain_rad": round(clamped_field[idx], 6),
            "bulk_export_rad": round(bulk_overflow[idx], 6),
        })

    return {
        "protocol": cfg["protocol"],
        "t_nenn_reference": t_nenn_ref,
        "solver_name": f"K-FEM Laplace-Beltrami (S², {n_mesh} Knoten, κ = {kappa_bulk:g})",
        "mesh_nodes": n_mesh,
        "active_seedlink_nodes": len(active_nodes),
        "kappa_bulk": kappa_bulk,
        "m_sdr_limit_rad": m_sdr,
        "max_raw_strain_rad": max_raw,
        "min_raw_strain_rad": min_raw,
        "rms_clamped_strain_rad": rms_clamped,
        "clamped_mesh_nodes": len(clamped_indices),
        "total_bulk_export_rad": total_bulk_export,
        "bulk_echo_monopole_ratio": bulk_echo_monopole_ratio,
        "peak_location": {"lat": peak_lat, "lon": peak_lon, "strain_rad": raw_field[peak_idx] if raw_field else 0.0},
        "ora_partition_percent": {
            "thermal_relief": ora_thermal_relief_pct,
            "lossless_bulk_export": ora_lossless_bulk_pct,
            "entropy_buffer_e_p": e_p_pct,
        },
        "status": status,
        "input_nodes": [
            {
                "id": nd["id"],
                "nslc": nd["nslc"],
                "lat": nd["lat"],
                "lon": nd["lon"],
                "corr_residual_rad": nd["corr_residual_rad"],
                "corr_residual_signed_rad": nd["corr_residual_signed_rad"],
                "t_nenn_formatted": nd["t_nenn_formatted"],
                "t_nenn_drift_s": nd["t_nenn_drift_s"],
                "utc_iso": nd["utc_iso"],
            }
            for nd in active_nodes
        ],
        "mesh": mesh_out,
    }


def print_kfem_summary(res: dict[str, Any]) -> None:
    tn = res["t_nenn_reference"]
    print("\n=== FKG V20 / Order 633 — Dynamischer Sphärischer K-FEM-Löser (3D-Bran & 4D-Bulk-Echo) ===")
    print(
        f"Universum-Nennzeit  : {tn['t_nenn_formatted']} (Drift={tn['t_nenn_drift_s']:+.2f} s | "
        f"UTC={tn['utc_iso']} | Ebene={tn['t_nenn_plane']})"
    )
    print(
        f"Gitter: {res['mesh_nodes']} Knoten auf S^2 | Aktive SeedLink-Knoten: {res['active_seedlink_nodes']} | "
        f"kappa_Bulk: {res['kappa_bulk']:.6f}"
    )
    print(
        f"Scherspannung (Roh) : Min={res['min_raw_strain_rad']:.6f} rad | "
        f"Max={res['max_raw_strain_rad']:.6f} rad | Limit m_SdR={res['m_sdr_limit_rad']:.6f} rad"
    )
    print(
        f"Scherspannung (Bran): RMS(geklemmt)={res['rms_clamped_strain_rad']:.6f} rad | "
        f"Geklemmte Gitterknoten={res['clamped_mesh_nodes']}/{res['mesh_nodes']}"
    )
    print(
        f"4D-Bulk-Echo (dS=0) : Monopol-Kohärenz={res['bulk_echo_monopole_ratio']:.6f} | "
        f"Bulk-Export-Summe={res['total_bulk_export_rad']:.6f} rad"
    )
    pk = res["peak_location"]
    print(
        f"Spannungs-Peak      : lat={pk['lat']:+.2f}°, lon={pk['lon']:+.2f}° "
        f"({pk['strain_rad']:.6f} rad)"
    )
    ora = res["ora_partition_percent"]
    print(
        f"ORA-80/20-Bilanz    : {ora['thermal_relief']:.6f} % Thermisch | "
        f"{ora['lossless_bulk_export']:.6f} % Lossless Bulk | {ora['entropy_buffer_e_p']:.6f} % E_p"
    )
    print(f"K-FEM-Status        : {res['status']}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sphärischer 3D-Bran K-FEM-Löser für 5-Knoten-JSON-Snapshots")
    parser.add_argument("--input", type=Path, required=True, help="JSON-Snapshot aus multi_node_seedlink_26s.py")
    parser.add_argument("--constants", type=Path, default=DEFAULT_CONSTANTS_PATH)
    parser.add_argument("--mesh-nodes", type=int, default=162, help="Anzahl der S^2-Gitterknoten")
    parser.add_argument("--kappa-bulk", type=float, default=0.125, help="Bulk-Kopplungsparameter kappa_Bulk")
    parser.add_argument("--json-out", type=Path, default=None, help="Optionaler Export des gesamten 3D-Bran-Felds")
    args = parser.parse_args()

    cfg = load_json(args.constants)
    node_results = load_json(args.input)
    res = build_and_solve_kfem(
        node_results=node_results,
        cfg=cfg,
        n_mesh=args.mesh_nodes,
        kappa_bulk=args.kappa_bulk,
    )
    print_kfem_summary(res)

    if args.json_out is not None:
        args.json_out.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"\n3D-Bran-Feld gespeichert: {args.json_out}")


if __name__ == "__main__":
    main()
