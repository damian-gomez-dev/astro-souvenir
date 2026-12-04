from __future__ import annotations

import json
import math
import pathlib
import random
import shutil
import swisseph as swe

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
EPHE_DIR = ROOT / "backend" / "ephe"
SRC_KB = ROOT / "backend" / "app" / "knowledge"
DST_KB = ROOT / "mobile" / "src" / "knowledge"

swe.set_ephe_path(str(EPHE_DIR))


def build_chiron_hermite_table() -> None:
    out_ephe_dir = DST_KB / "ephe"
    out_file = out_ephe_dir / "chiron_1920_2050.json"
    if out_file.exists() and out_file.stat().st_size > 100_000:
        print(f"Chiron table already up to date ({out_file.stat().st_size / 1024:.1f} KB)")
        return

    jd_start = swe.julday(1920, 1, 1, 0.0)
    jd_end = swe.julday(2050, 1, 1, 0.0)
    step = 5.0
    n_steps = int(math.ceil((jd_end - jd_start) / step)) + 1

    lons_unwrapped: list[float] = []
    speeds: list[float] = []
    prev_raw = None
    offset = 0.0

    for i in range(n_steps):
        jd = jd_start + i * step
        xx, _ = swe.calc_ut(jd, swe.CHIRON, swe.FLG_SWIEPH | swe.FLG_SPEED)
        raw_lon = float(xx[0])
        spd = float(xx[3])
        if prev_raw is not None:
            diff = raw_lon - prev_raw
            if diff < -180.0:
                offset += 360.0
            elif diff > 180.0:
                offset -= 360.0
        prev_raw = raw_lon
        lons_unwrapped.append(round(raw_lon + offset, 5))
        speeds.append(round(spd, 6))

    out_ephe_dir.mkdir(parents=True, exist_ok=True)
    table_obj = {
        "body": "chiron",
        "jd_start": jd_start,
        "step_days": step,
        "count": n_steps,
        "lon": lons_unwrapped,
        "spd": speeds,
    }
    out_file.write_text(json.dumps(table_obj, separators=(",", ":")), encoding="utf-8")
    print(f"Chiron table written: {out_file.stat().st_size / 1024:.1f} KB")


def sync_dir(rel_path: str) -> int:
    src = SRC_KB / rel_path
    if not src.exists():
        return 0
    dst = DST_KB / rel_path
    dst.mkdir(parents=True, exist_ok=True)
    count = 0
    for jf in sorted(src.glob("*.json")):
        shutil.copy2(jf, dst / jf.name)
        count += 1
    return count


def merge_carutti_ascendants() -> int:
    src_dir = SRC_KB / "carutti"
    p1 = src_dir / "ascendants_part1.json"
    p2 = src_dir / "ascendants_part2.json"
    if not (p1.exists() and p2.exists()):
        return 0
    d1 = json.loads(p1.read_text(encoding="utf-8"))
    d2 = json.loads(p2.read_text(encoding="utf-8"))
    merged = {
        "source": d1.get("source", {"author": "Eugenio Carutti", "title": "Ascendentes en Astrología"}),
        "ascendants": {**d1.get("ascendants", {}), **d2.get("ascendants", {})},
    }
    out_src = src_dir / "ascendants.json"
    out_src.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
    dst_dir = DST_KB / "carutti"
    dst_dir.mkdir(parents=True, exist_ok=True)
    (dst_dir / "ascendants.json").write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
    return len(merged["ascendants"])


def sync_all_kb() -> None:
    n_sas = sync_dir("sasportas/planets_in_houses")
    n_arr = sync_dir("arroyo/planets_in_signs")
    n_tom = sync_dir("tompkins/aspects")
    n_vid = sync_dir("vidal")
    n_car = merge_carutti_ascendants()
    if (SRC_KB / "manifest.json").exists():
        shutil.copy2(SRC_KB / "manifest.json", DST_KB / "manifest.json")
    print(
        f"Synced KB -> Sasportas:{n_sas} files | Arroyo:{n_arr} files | "
        f"Tompkins:{n_tom} files | Vidal:{n_vid} files | Carutti:{n_car} ascendants"
    )


if __name__ == "__main__":
    build_chiron_hermite_table()
    sync_all_kb()
