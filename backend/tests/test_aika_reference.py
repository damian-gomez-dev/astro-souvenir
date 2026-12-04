from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.core.ephemeris import calculate_raw_chart
from app.core.interpreter import build_chart_analysis
from app.schemas import ChartRequest, LocationInput


def test_aika_reference_chart() -> FullResult:  # type: ignore[name-defined]
    req = ChartRequest(
        full_name="Aika",
        birth_date="1997-12-15",
        birth_time="15:00",
        location=LocationInput(query="Haedo, Buenos Aires, Argentina"),
        house_system="P",
        include_analysis=True,
    )
    raw = calculate_raw_chart(req)
    analysis = build_chart_analysis(raw)

    # 1. Validar metadatos temporales y geográficos contra Referencia/Aika.png
    assert raw.metadata.utc_datetime == "1997-12-15 18:00:00 UTC", raw.metadata.utc_datetime
    assert raw.metadata.sidereal_time == "19:43:19", raw.metadata.sidereal_time
    assert raw.metadata.sun_sign_es == "Sagitario"
    assert raw.metadata.ascendant_sign_es == "Aries"
    assert raw.metadata.location.latitude_dms == "34°39'S"
    assert raw.metadata.location.longitude_dms == "58°36'W"

    # 2. Validar los 12 cuerpos celestes al segundo de arco exacto + retrogradación + casa Placidus
    expected_planets = {
        "sun": ("23° Sag 48'13\"", False, 9),
        "moon": ("14° Can 18'05\"", False, 3),
        "mercury": ("27° Sag 33'46\" r", True, 9),
        "venus": (" 1° Aqu 36'14\"", False, 10),
        "mars": ("28° Cap 01'41\"", False, 10),
        "jupiter": ("19° Aqu 03'19\"", False, 10),
        "saturn": ("13° Ari 32'05\" r", True, 12),
        "uranus": (" 6° Aqu 17'58\"", False, 10),
        "neptune": ("28° Cap 22'49\"", False, 10),
        "pluto": (" 6° Sag 10'27\"", False, 8),
        "true_node": ("14° Vir 00'19\"", False, 5),
        "chiron": ("13° Sco 42'33\"", False, 7),
    }

    by_key = {p.key: p for p in raw.planets}
    for key, (exp_fmt, exp_disp_r, exp_house) in expected_planets.items():
        got = by_key[key]
        assert got.formatted == exp_fmt, f"{key}: expected '{exp_fmt}', got '{got.formatted}'"
        assert got.display_retrograde == exp_disp_r, f"{key} retro mismatch"
        assert got.house == exp_house, f"{key}: expected house {exp_house}, got {got.house}"

    # 3. Validar cúspides de casas Placidus contra Referencia/Aika.png
    expected_cusps = {
        1: "21° Ari 36'",
        2: "19° Tau 47'",
        3: "20° Gem 54'",
        4: "23° Can 57'",
        5: "26° Leo 35'",
        6: "26° Vir 13'",
        7: "21° Lib 36'",
        8: "19° Sco 47'",
        9: "20° Sag 54'",
        10: "23° Cap 57'",
        11: "26° Aqu 35'",
        12: "26° Pis 13'",
    }
    for h in raw.houses:
        assert h.formatted == expected_cusps[h.house], f"House {h.house}: {h.formatted} != {expected_cusps[h.house]}"

    # 4. Validar matriz de Elementos x Modalidades (12 cuerpos + AC + MC = 14 puntos)
    assert raw.element_totals == {"fire": 5, "earth": 4, "air": 3, "water": 2}, raw.element_totals
    assert raw.modality_totals == {"cardinal": 6, "fixed": 4, "mutable": 4}, raw.modality_totals

    # 5. Validar cobertura bibliográfica Sasportas (12/12 cuerpos en casas cubiertos)
    assert analysis.corpus_status["covered_placements"] == 12
    assert len(analysis.houses_by_sign_analogy) == 12
    assert len(analysis.pending_modules) == 2

    return {"raw_chart": raw.model_dump(), "analysis": analysis.model_dump()}


if __name__ == "__main__":
    bundle = test_aika_reference_chart()
    out_path = ROOT.parent / "backend" / "app" / "knowledge" / "aika_verified_sample.json"
    out_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    print("ALL 19 ASTRODIENST REFERENCE CHECKS + 12 SASPORTAS INTERPRETATIONS PASSED!")
    print(f"Saved sample bundle to: {out_path}")
