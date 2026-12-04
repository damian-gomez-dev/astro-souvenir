from __future__ import annotations

import json
import pathlib
from typing import Optional
import httpx

CACHE_PATH = pathlib.Path(__file__).resolve().parent.parent / "knowledge" / "locations_cache.json"

# Semilla offline de localidades frecuentes (con Haedo exacto según Astrodienst 34°39'S, 58°36'W)
SEED_LOCATIONS: list[dict] = [
    {
        "name": "Haedo, Buenos Aires, Argentina",
        "aliases": ["haedo", "haedo buenos aires", "haedo, argentina", "haedo moron"],
        "latitude": -(34 + 39 / 60.0),
        "longitude": -(58 + 36 / 60.0),
        "timezone": "America/Argentina/Buenos_Aires",
    },
    {
        "name": "Ciudad Autónoma de Buenos Aires, Argentina",
        "aliases": ["buenos aires", "caba", "capital federal", "buenos aires, argentina"],
        "latitude": -34.6037,
        "longitude": -58.3816,
        "timezone": "America/Argentina/Buenos_Aires",
    },
    {
        "name": "Morón, Buenos Aires, Argentina",
        "aliases": ["moron", "morón", "moron buenos aires"],
        "latitude": -34.6534,
        "longitude": -58.6198,
        "timezone": "America/Argentina/Buenos_Aires",
    },
    {
        "name": "La Plata, Buenos Aires, Argentina",
        "aliases": ["la plata", "la plata buenos aires"],
        "latitude": -34.9205,
        "longitude": -57.9536,
        "timezone": "America/Argentina/Buenos_Aires",
    },
    {
        "name": "Córdoba, Argentina",
        "aliases": ["cordoba", "córdoba", "cordoba argentina"],
        "latitude": -31.4201,
        "longitude": -64.1888,
        "timezone": "America/Argentina/Cordoba",
    },
    {
        "name": "Rosario, Santa Fe, Argentina",
        "aliases": ["rosario", "rosario santa fe"],
        "latitude": -32.9442,
        "longitude": -60.6505,
        "timezone": "America/Argentina/Cordoba",
    },
    {
        "name": "Mendoza, Argentina",
        "aliases": ["mendoza", "mendoza argentina"],
        "latitude": -32.8895,
        "longitude": -68.8458,
        "timezone": "America/Argentina/Mendoza",
    },
    {
        "name": "Montevideo, Uruguay",
        "aliases": ["montevideo", "montevideo uruguay"],
        "latitude": -34.9011,
        "longitude": -56.1645,
        "timezone": "America/Montevideo",
    },
    {
        "name": "Santiago, Chile",
        "aliases": ["santiago", "santiago de chile"],
        "latitude": -33.4489,
        "longitude": -70.6693,
        "timezone": "America/Santiago",
    },
    {
        "name": "Madrid, España",
        "aliases": ["madrid", "madrid espana", "madrid españa"],
        "latitude": 40.4168,
        "longitude": -3.7038,
        "timezone": "Europe/Madrid",
    },
    {
        "name": "Barcelona, España",
        "aliases": ["barcelona", "barcelona espana", "barcelona españa"],
        "latitude": 41.3874,
        "longitude": 2.1686,
        "timezone": "Europe/Madrid",
    },
    {
        "name": "Ciudad de México, México",
        "aliases": ["cdmx", "ciudad de mexico", "mexico df", "ciudad de méxico"],
        "latitude": 19.4326,
        "longitude": -99.1332,
        "timezone": "America/Mexico_City",
    },
    {
        "name": "Bogotá, Colombia",
        "aliases": ["bogota", "bogotá", "bogota colombia"],
        "latitude": 4.7110,
        "longitude": -74.0721,
        "timezone": "America/Bogota",
    },
    {
        "name": "Lima, Perú",
        "aliases": ["lima", "lima peru", "lima perú"],
        "latitude": -12.0464,
        "longitude": -77.0428,
        "timezone": "America/Lima",
    },
]


def _normalize(text: str) -> str:
    replacements = str.maketrans("áéíóúüñ", "aeiouun")
    cleaned = text.strip().lower().translate(replacements)
    for ch in (",", ".", "(", ")", "-", "/"):
        cleaned = cleaned.replace(ch, " ")
    return " ".join(cleaned.split())


def search_locations(query: str, limit: int = 8) -> list[dict]:
    q_norm = _normalize(query)
    if not q_norm:
        return SEED_LOCATIONS[:limit]

    matches: list[dict] = []
    # Exact/substring matches in seed gazetteer first
    for item in SEED_LOCATIONS:
        haystack = " ".join([_normalize(item["name"]), *(_normalize(a) for a in item["aliases"])])
        if q_norm in haystack or any(tok in haystack for tok in q_norm.split() if len(tok) >= 4):
            matches.append(
                {
                    "name": item["name"],
                    "latitude": round(item["latitude"], 6),
                    "longitude": round(item["longitude"], 6),
                    "timezone": item["timezone"],
                    "source": "seed",
                }
            )

    if len(matches) >= limit:
        return matches[:limit]

    # Try Nominatim online fallback when network is available
    try:
        with httpx.Client(timeout=4.0, headers={"User-Agent": "AstroApp/0.1 (Educational Astrology Prototype)"}) as client:
            resp = client.get(
                "https://nominatim.openstreetmap.org/search",
                params={"q": query, "format": "jsonv2", "limit": limit, "accept-language": "es"},
            )
            if resp.status_code == 200:
                seen = {(round(m["latitude"], 2), round(m["longitude"], 2)) for m in matches}
                for row in resp.json():
                    lat = float(row["lat"])
                    lon = float(row["lon"])
                    key = (round(lat, 2), round(lon, 2))
                    if key not in seen:
                        seen.add(key)
                        matches.append(
                            {
                                "name": row.get("display_name", query),
                                "latitude": round(lat, 6),
                                "longitude": round(lon, 6),
                                "timezone": None,
                                "source": "nominatim",
                            }
                        )
    except Exception:
        pass

    return matches[:limit]


def resolve_coordinates(
    query: str,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    timezone: Optional[str] = None,
) -> dict:
    if latitude is not None and longitude is not None:
        return {
            "name": query,
            "latitude": latitude,
            "longitude": longitude,
            "timezone": timezone,
        }

    q_norm = _normalize(query)
    primary_locality = _normalize(query.split(",")[0])
    # Prioritize matching the primary city/locality before province/country suffixes
    best_item = None
    best_score = 0
    for item in SEED_LOCATIONS:
        item_city = _normalize(item["name"].split(",")[0])
        for alias in item["aliases"]:
            a_norm = _normalize(alias)
            if q_norm == a_norm:
                score = 300 + len(a_norm)
            elif primary_locality and (primary_locality == a_norm or primary_locality == item_city):
                score = 200 + len(a_norm)
            elif a_norm in q_norm:
                score = 50 + len(a_norm)
            elif q_norm in a_norm:
                score = 30 + len(q_norm)
            else:
                score = 0
            if score > best_score:
                best_score = score
                best_item = item

    if best_item and best_score >= 50:
        return {
            "name": best_item["name"],
            "latitude": best_item["latitude"],
            "longitude": best_item["longitude"],
            "timezone": timezone or best_item["timezone"],
        }

    results = search_locations(query, limit=1)
    if results:
        top = results[0]
        return {
            "name": top["name"],
            "latitude": top["latitude"],
            "longitude": top["longitude"],
            "timezone": timezone or top.get("timezone"),
        }

    raise ValueError(
        f"No se pudo resolver la ubicación '{query}'. Ingresa coordenadas explícitas o selecciona una ciudad válida."
    )
