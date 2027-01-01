#!/usr/bin/env python3
"""
Globale 3D-Bran-Weltkarte für K-FEM-Felder (FKG V20 / Order 633)
=================================================================
Rendert einen oder zwei `kfem_field.json`-Exporte (aus `kfem_spherical_solver.py`)
als globale Längen-/Breitengrad-Weltkarte inklusive der 5 Kontinentalknoten
(G.EDA, GE.BKB, NL.HGN, IU.ANMO, IU.KIP), Großkreis-Verbindungen ab G.EDA,
Scherspannungsfeld, m_SdR-Clamping-Status und expliziter Universum-Nennzeit (T_Nenn).

Nutzung:
  # Einzelne Live-Messung rendern:
  python3 tools/plot_kfem_worldmap.py --input kfem_field.json --output kfem_3d_bran_weltkarte.png

  # Zwei Zustände nebeneinander vergleichen (z. B. LOCKED vs. BULK_VENTIL_AKTIV):
  python3 tools/plot_kfem_worldmap.py --input kfem_field_locked.json --compare kfem_field_bulk.json --output kfem_vergleich.png
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.tri as mtri
import numpy as np


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def great_circle_points(
    lat1: float, lon1: float, lat2: float, lon2: float, n_pts: int = 48
) -> tuple[list[float], list[float]]:
    phi1, lam1 = math.radians(lat1), math.radians(lon1)
    phi2, lam2 = math.radians(lat2), math.radians(lon2)
    p1 = np.array([math.cos(phi1) * math.cos(lam1), math.cos(phi1) * math.sin(lam1), math.sin(phi1)])
    p2 = np.array([math.cos(phi2) * math.cos(lam2), math.cos(phi2) * math.sin(lam2), math.sin(phi2)])
    dot = float(np.clip(np.dot(p1, p2), -1.0, 1.0))
    omega = math.acos(dot)
    if omega < 1e-6:
        return [lon1, lon2], [lat1, lat2]

    lats, lons = [], []
    sin_omega = math.sin(omega)
    for t in np.linspace(0.0, 1.0, n_pts):
        vec = (math.sin((1.0 - t) * omega) * p1 + math.sin(t * omega) * p2) / sin_omega
        lat = math.degrees(math.asin(np.clip(vec[2], -1.0, 1.0)))
        lon = math.degrees(math.atan2(vec[1], vec[0]))
        lats.append(lat)
        lons.append(lon)
    return lons, lats


def split_antimeridian(lons: list[float], lats: list[float]) -> list[tuple[list[float], list[float]]]:
    segments: list[tuple[list[float], list[float]]] = []
    cur_lon, cur_lat = [lons[0]], [lats[0]]
    for i in range(1, len(lons)):
        if abs(lons[i] - lons[i - 1]) > 180.0:
            segments.append((cur_lon, cur_lat))
            cur_lon, cur_lat = [lons[i]], [lats[i]]
        else:
            cur_lon.append(lons[i])
            cur_lat.append(lats[i])
    segments.append((cur_lon, cur_lat))
    return segments


def render_panel(ax: plt.Axes, field: dict[str, Any], vmax_limit: float) -> Any:
    mesh = field["mesh"]
    lons = np.array([m["lon"] for m in mesh], dtype=float)
    lats = np.array([m["lat"] for m in mesh], dtype=float)
    vals = np.array([abs(m["clamped_strain_rad"]) for m in mesh], dtype=float)

    # Periodische Randpunkte bei +-180 deg für saubere globale Triangulation
    aug_lons = np.concatenate([lons, lons - 360.0, lons + 360.0])
    aug_lats = np.concatenate([lats, lats, lats])
    aug_vals = np.concatenate([vals, vals, vals])

    tri = mtri.Triangulation(aug_lons, aug_lats)
    levels = np.linspace(0.0, vmax_limit, 24)
    cf = ax.tricontourf(
        tri, aug_vals, levels=levels, cmap="viridis", extend="max", alpha=0.88
    )

    # Gitter & Äquator
    ax.set_xlim(-180, 180)
    ax.set_ylim(-85, 85)
    ax.set_xticks([-150, -100, -50, 0, 50, 100, 150])
    ax.set_yticks([-60, -30, 0, 30, 60])
    ax.grid(True, linestyle=":", linewidth=0.6, color="#888888", alpha=0.55)
    ax.axhline(0.0, color="#666666", linewidth=0.7, linestyle="--", alpha=0.6)
    ax.set_xlabel("Längengrad (°)")
    ax.set_ylabel("Breitengrad (°)")

    # Großkreise ab G.EDA + Kontinentalknoten
    nodes = field.get("input_nodes", [])
    ref = next((n for n in nodes if "EDA" in n["nslc"]), nodes[0] if nodes else None)
    if ref is not None:
        for nd in nodes:
            if nd["nslc"] == ref["nslc"]:
                continue
            gc_lons, gc_lats = great_circle_points(ref["lat"], ref["lon"], nd["lat"], nd["lon"])
            for seg_lon, seg_lat in split_antimeridian(gc_lons, gc_lats):
                ax.plot(seg_lon, seg_lat, color="#ffffff", linewidth=1.1, linestyle="--", alpha=0.75)

    for nd in nodes:
        is_ref = ref is not None and nd["nslc"] == ref["nslc"]
        marker = "*" if is_ref else "o"
        size = 170 if is_ref else 85
        color = "#e69f00" if is_ref else "#ff5500"
        ax.scatter(
            nd["lon"], nd["lat"], s=size, marker=marker, color=color,
            edgecolors="#111111", linewidths=1.0, zorder=5
        )
        dx = 5.0 if nd["lon"] < 140 else -42.0
        dy = 4.5 if nd["lat"] < 65 else -10.0
        label = f"{nd['nslc'].split('.')[0]}.{nd['nslc'].split('.')[1]}\n({nd['corr_residual_rad']:.4f} rad)"
        ax.text(
            nd["lon"] + dx, nd["lat"] + dy, label,
            fontsize=8.0, fontweight="bold", color="#111111",
            bbox=dict(boxstyle="round,pad=0.2", facecolor="#ffffff", edgecolor="#cccccc", alpha=0.88),
            zorder=6,
        )

    # Peak-Marker
    pk = field.get("peak_location")
    if pk is not None:
        ax.scatter(pk["lon"], pk["lat"], s=90, marker="x", color="#ffffff", linewidths=1.8, zorder=6)

    tn = field.get("t_nenn_reference", {})
    t_nenn_str = tn.get("t_nenn_formatted", "-")
    drift_str = f"{tn['t_nenn_drift_s']:+.2f} s" if "t_nenn_drift_s" in tn else "-"

    panel_title = (
        f"{field['status']}\n"
        f"T_Nenn: {t_nenn_str} (Drift {drift_str}) | "
        f"RMS={field['rms_clamped_strain_rad']:.4f} rad | "
        f"Bulk-Export={field['total_bulk_export_rad']:.2f} rad | "
        f"Geklemmt={field['clamped_mesh_nodes']}/{field['mesh_nodes']}"
    )
    ax.set_title(panel_title, fontsize=9.5, fontweight="bold", loc="left", pad=8)
    return cf


def main() -> None:
    parser = argparse.ArgumentParser(description="Rendert 3D-Bran K-FEM-Felder als globale Weltkarte")
    parser.add_argument("--input", type=Path, required=True, help="Pfad zu kfem_field.json")
    parser.add_argument("--compare", type=Path, default=None, help="Optionales zweites kfem_field.json für Vergleich")
    parser.add_argument("--output", type=Path, default=Path("kfem_3d_bran_weltkarte.png"), help="Ausgabe-PNG")
    parser.add_argument("--dpi", type=int, default=200)
    args = parser.parse_args()

    f1 = load_json(args.input)
    m_sdr = float(f1.get("m_sdr_limit_rad", 1.127300))

    if args.compare is not None:
        f2 = load_json(args.compare)
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 6.2), constrained_layout=True)
        cf1 = render_panel(ax1, f1, m_sdr)
        cf2 = render_panel(ax2, f2, m_sdr)
        cbar = fig.colorbar(cf2, ax=[ax1, ax2], orientation="horizontal", fraction=0.05, pad=0.08)
        cbar.set_label(f"Geklemmte 3D-Bran-Scherspannung [rad] (Order-633-Limit m_SdR = {m_sdr:.6f} rad)")
        fig.suptitle(
            "FKG V20 / Order 633 — Globale 3D-Bran K-FEM-Projektion (5 Kontinentalknoten)",
            fontsize=13, fontweight="bold", x=0.02, ha="left",
        )
    else:
        fig, ax = plt.subplots(1, 1, figsize=(11, 5.8), constrained_layout=True)
        cf = render_panel(ax, f1, m_sdr)
        cbar = fig.colorbar(cf, ax=ax, orientation="horizontal", fraction=0.06, pad=0.10)
        cbar.set_label(f"Geklemmte 3D-Bran-Scherspannung [rad] (Order-633-Limit m_SdR = {m_sdr:.6f} rad)")
        fig.suptitle(
            "FKG V20 / Order 633 — Globale 3D-Bran K-FEM-Projektion (5 Kontinentalknoten)",
            fontsize=13, fontweight="bold", x=0.02, ha="left",
        )

    fig.text(
        0.02, 0.005,
        "Quelle: SeedLink-Multi-Knoten-Kopplung (G.EDA, GE.BKB, NL.HGN, IU.ANMO, IU.KIP) | T_Nenn (NUCLEAR_EP) | FKG V20",
        fontsize=8, color="#666666", style="italic",
    )
    fig.savefig(args.output, dpi=args.dpi, bbox_inches="tight")
    plt.close(fig)
    print(f"Weltkarte gespeichert: {args.output}")


if __name__ == "__main__":
    main()
