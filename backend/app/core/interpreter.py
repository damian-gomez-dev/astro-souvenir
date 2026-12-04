from __future__ import annotations

from functools import lru_cache
import json
import pathlib

from app.schemas import (
    BibliographicCitation,
    ChartAnalysis,
    HouseCuspInterpretation,
    PendingModuleNotice,
    PlacementInterpretation,
    RawChartResponse,
)

KNOWLEDGE_DIR = pathlib.Path(__file__).resolve().parent.parent / "knowledge"
SASPORTAS_DIR = KNOWLEDGE_DIR / "sasportas" / "planets_in_houses"
MANIFEST_PATH = KNOWLEDGE_DIR / "manifest.json"

ROMAN = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
    7: "VII",
    8: "VIII",
    9: "IX",
    10: "X",
    11: "XI",
    12: "XII",
}

KB_FILE_MAP = {
    "sun": "sun",
    "moon": "moon",
    "mercury": "mercury",
    "venus": "venus",
    "mars": "mars",
    "jupiter": "jupiter",
    "saturn": "saturn",
    "uranus": "uranus",
    "neptune": "neptune",
    "pluto": "pluto",
    "chiron": "chiron",
    "true_node": "nodes",
}


@lru_cache(maxsize=1)
def load_manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


@lru_cache(maxsize=32)
def load_planet_kb(kb_key: str) -> dict:
    path = SASPORTAS_DIR / f"{kb_key}.json"
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def build_chart_analysis(raw_chart: RawChartResponse) -> ChartAnalysis:
    manifest = load_manifest()
    placements_out: list[PlacementInterpretation] = []

    for p in raw_chart.planets:
        kb_key = KB_FILE_MAP.get(p.key)
        kb_data = load_planet_kb(kb_key) if kb_key else {}
        house_str = str(p.house)
        house_entry = kb_data.get("houses", {}).get(house_str)
        source_meta = kb_data.get("source", {})

        next_house = (p.house % 12) + 1
        cusp_note = None
        if p.distance_to_next_cusp <= 8.5:
            cusp_note = (
                f"{p.name_es} se ubica a {p.distance_to_next_cusp:.1f}° de la cúspide de la Casa {ROMAN[next_house]}. "
                f"En astrología psicológica suele percibirse como puente hacia los asuntos de la Casa {ROMAN[next_house]}."
            )

        if house_entry:
            opposite_house = ((p.house + 5) % 12) + 1
            if p.key == "true_node":
                heading = (
                    f"Nodo Norte en Casa {ROMAN[p.house]} ({p.sign_es}) · "
                    f"Nodo Sur en Casa {ROMAN[opposite_house]}"
                )
            else:
                rx_label = " Retrógrado" if p.display_retrograde else ""
                heading = f"{p.name_es}{rx_label} en Casa {ROMAN[p.house]}"

            placements_out.append(
                PlacementInterpretation(
                    planet_key=p.key,
                    planet_es=p.name_es,
                    planet_glyph=p.glyph,
                    sign_es=p.sign_es,
                    formatted_position=p.formatted,
                    house=p.house,
                    retrograde=p.display_retrograde,
                    near_next_cusp=p.near_next_cusp,
                    next_house=next_house if p.distance_to_next_cusp <= 8.5 else None,
                    status="available",
                    heading=heading,
                    summary=house_entry.get("summary", ""),
                    keywords=house_entry.get("keywords", []),
                    light=house_entry.get("light", []),
                    shadow=house_entry.get("shadow", []),
                    growth_advice=house_entry.get("growth_advice", ""),
                    aspect_notes=house_entry.get("aspect_notes"),
                    cusp_transition_note=cusp_note,
                    citation=BibliographicCitation(
                        author=source_meta.get("author", "Howard Sasportas"),
                        title=source_meta.get("title", "Las doce casas"),
                        chapter=source_meta.get("chapter", ""),
                        pdf_page=house_entry.get("pdf_page"),
                    ),
                )
            )
        else:
            placements_out.append(
                PlacementInterpretation(
                    planet_key=p.key,
                    planet_es=p.name_es,
                    planet_glyph=p.glyph,
                    sign_es=p.sign_es,
                    formatted_position=p.formatted,
                    house=p.house,
                    retrograde=p.display_retrograde,
                    near_next_cusp=p.near_next_cusp,
                    status="pending_bibliography",
                    heading=f"{p.name_es} en Casa {ROMAN[p.house]}",
                    summary="En espera de nueva documentación bibliográfica en la carpeta Bibliografia/.",
                    keywords=[],
                    light=[],
                    shadow=[],
                    growth_advice="",
                )
            )

    # Analogía de Signos en las Cúspides según Sasportas (cada capítulo vincula el signo regido con la casa)
    houses_out: list[HouseCuspInterpretation] = []
    for h in raw_chart.houses:
        kb_data = load_planet_kb(h.ruler_key)
        house_entry = kb_data.get("houses", {}).get(str(h.house), {})
        source_meta = kb_data.get("source", {})
        label_suffix = f" ({h.label})" if h.label in ("AC", "IC", "DC", "MC") else ""
        houses_out.append(
            HouseCuspInterpretation(
                house=h.house,
                house_label=f"Casa {ROMAN[h.house]}{label_suffix}",
                sign_es=h.sign_es,
                sign_glyph=h.sign_glyph,
                formatted_cusp=h.formatted,
                ruler_es=h.ruler_es,
                analogy_heading=f"{h.sign_es} en la cúspide de Casa {ROMAN[h.house]} (analogía con {h.ruler_es})",
                summary=house_entry.get("summary", ""),
                keywords=house_entry.get("keywords", [])[:6],
                growth_advice=house_entry.get("growth_advice", ""),
                citation=BibliographicCitation(
                    author=source_meta.get("author", "Howard Sasportas"),
                    title=source_meta.get("title", "Las doce casas"),
                    chapter=source_meta.get("chapter", ""),
                    pdf_page=house_entry.get("pdf_page"),
                ),
            )
        )

    major_aspects = [a for a in raw_chart.aspects if a.major]
    pending_modules = [
        PendingModuleNotice(
            module_key="planets_in_signs",
            title="Significado de Planetas en Signos",
            detected_items_count=len(raw_chart.planets),
            preview_items=[f"{p.name_es} en {p.sign_es} ({p.formatted})" for p in raw_chart.planets[:6]],
            message=(
                "Posiciones calculadas con exactitud. La devolución interpretativa por signo se habilitará "
                "automáticamente cuando agregues la bibliografía de signos/planetas en Bibliografia/."
            ),
        ),
        PendingModuleNotice(
            module_key="planetary_aspects",
            title="Significado de Aspectos Planetarios",
            detected_items_count=len(raw_chart.aspects),
            preview_items=[
                f"{a.point1_es} {a.aspect_es} {a.point2_es} ({a.glyph} orbe {a.orb:.1f}° {a.movement})"
                for a in major_aspects[:6]
            ],
            message=(
                f"Se detectaron {len(raw_chart.aspects)} aspectos ({len(major_aspects)} mayores). "
                "La interpretación textual de aspectos queda a la espera del PDF de aspectos en Bibliografia/."
            ),
        ),
    ]

    return ChartAnalysis(
        corpus_status={
            "strict_mode": True,
            "active_sources": manifest.get("active_sources", []),
            "covered_placements": len([x for x in placements_out if x.status == "available"]),
            "total_placements": len(placements_out),
            "pending_modules_count": len(pending_modules),
        },
        planets_in_houses=placements_out,
        houses_by_sign_analogy=houses_out,
        pending_modules=pending_modules,
    )
