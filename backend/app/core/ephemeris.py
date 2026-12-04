from __future__ import annotations

from datetime import datetime, timezone
import pathlib
from zoneinfo import ZoneInfo

import swisseph as swe
from timezonefinder import TimezoneFinder

from app.core.geocoder import resolve_coordinates
from app.schemas import (
    AspectData,
    BalanceCell,
    ChartMetadata,
    ChartRequest,
    HouseCusp,
    PlanetPosition,
    RawChartResponse,
    ResolvedLocation,
)

EPHE_DIR = pathlib.Path(__file__).resolve().parent.parent.parent / "ephe"
swe.set_ephe_path(str(EPHE_DIR))

_TZ_FINDER = TimezoneFinder()

SIGNS = [
    ("aries", "Aries", "Ari", "♈", "fire", "cardinal", "mars", "Marte"),
    ("taurus", "Tauro", "Tau", "♉", "earth", "fixed", "venus", "Venus"),
    ("gemini", "Géminis", "Gem", "♊", "air", "mutable", "mercury", "Mercurio"),
    ("cancer", "Cáncer", "Can", "♋", "water", "cardinal", "moon", "La Luna"),
    ("leo", "Leo", "Leo", "♌", "fire", "fixed", "sun", "El Sol"),
    ("virgo", "Virgo", "Vir", "♍", "earth", "mutable", "mercury", "Mercurio"),
    ("libra", "Libra", "Lib", "♎", "air", "cardinal", "venus", "Venus"),
    ("scorpio", "Escorpio", "Sco", "♏", "water", "fixed", "pluto", "Plutón"),
    ("sagittarius", "Sagitario", "Sag", "♐", "fire", "mutable", "jupiter", "Júpiter"),
    ("capricorn", "Capricornio", "Cap", "♑", "earth", "cardinal", "saturn", "Saturno"),
    ("aquarius", "Acuario", "Aqu", "♒", "air", "fixed", "uranus", "Urano"),
    ("pisces", "Piscis", "Pis", "♓", "water", "mutable", "neptune", "Neptuno"),
]

BODIES = [
    ("sun", "Sol", "☉", swe.SUN),
    ("moon", "Luna", "☽", swe.MOON),
    ("mercury", "Mercurio", "☿", swe.MERCURY),
    ("venus", "Venus", "♀", swe.VENUS),
    ("mars", "Marte", "♂", swe.MARS),
    ("jupiter", "Júpiter", "♃", swe.JUPITER),
    ("saturn", "Saturno", "♄", swe.SATURN),
    ("uranus", "Urano", "♅", swe.URANUS),
    ("neptune", "Neptuno", "♆", swe.NEPTUNE),
    ("pluto", "Plutón", "♇", swe.PLUTO),
    ("true_node", "Nodo Norte", "☊", swe.TRUE_NODE),
    ("chiron", "Quirón", "⚷", swe.CHIRON),
]

HOUSE_SYSTEM_NAMES = {
    "P": "Placidus",
    "W": "Signos Enteros (Whole Sign)",
    "K": "Koch",
    "E": "Casas Iguales (Equal)",
}

# Definición de aspectos mayores y menores (estilo Astrodienst Web Style 2.GW)
ASPECT_DEFS = [
    ("conjunction", "Conjunción", "☌", 0.0, 9.0, "conjunction", True),
    ("opposition", "Oposición", "☍", 180.0, 9.0, "tense", True),
    ("trine", "Trígono", "△", 120.0, 8.0, "harmonious", True),
    ("square", "Cuadratura", "□", 90.0, 8.0, "tense", True),
    ("sextile", "Sextil", "✶", 60.0, 6.0, "harmonious", True),
    ("quincunx", "Quincuncio", "⚻", 150.0, 3.0, "minor", False),
    ("semisquare", "Semicuadratura", "∠", 45.0, 2.5, "minor", False),
    ("sesquiquadrate", "Sesquicuadratura", "⚼", 135.0, 2.5, "minor", False),
    ("semisextile", "Semisextil", "⚺", 30.0, 2.0, "minor", False),
    ("quintile", "Quintil", "Q", 72.0, 2.0, "minor", False),
    ("biquintile", "Biquintil", "bQ", 144.0, 2.0, "minor", False),
]


def _format_coord_dms(val: float, is_lat: bool) -> str:
    hemi = ("N" if val >= 0 else "S") if is_lat else ("E" if val >= 0 else "W")
    aval = abs(val)
    total_min = round(aval * 60)
    deg, mins = divmod(total_min, 60)
    return f"{deg}°{mins:02d}'{hemi}"


def _lon_to_dms(lon: float) -> tuple[int, int, int, int]:
    lon = lon % 360.0
    sign_idx = int(lon // 30.0)
    rem = lon - sign_idx * 30.0
    total_sec = round(rem * 3600)
    if total_sec == 30 * 3600:
        sign_idx = (sign_idx + 1) % 12
        total_sec = 0
    deg, rem_s = divmod(total_sec, 3600)
    mins, secs = divmod(rem_s, 60)
    return sign_idx, deg, mins, secs


def _lon_to_dm_rounded(lon: float) -> tuple[int, int, int]:
    lon = lon % 360.0
    sign_idx = int(lon // 30.0)
    rem = lon - sign_idx * 30.0
    total_min = round(rem * 60)
    if total_min == 30 * 60:
        sign_idx = (sign_idx + 1) % 12
        total_min = 0
    deg, mins = divmod(total_min, 60)
    return sign_idx, deg, mins


def _arc_forward(a: float, b: float) -> float:
    return (b - a) % 360.0


def _find_house(lon: float, cusps: list[float]) -> tuple[int, float]:
    """Determina la casa natal exacta (1..12) y la distancia angular a la siguiente cúspide."""
    lon = lon % 360.0
    for i in range(12):
        c_start = cusps[i] % 360.0
        c_end = cusps[(i + 1) % 12] % 360.0
        span = _arc_forward(c_start, c_end)
        offset = _arc_forward(c_start, lon)
        if offset < span or (i == 11 and abs(offset - span) < 1e-9):
            dist_next = span - offset
            return i + 1, dist_next
    return 1, 0.0


def _shortest_angle(a: float, b: float) -> float:
    diff = abs((a - b) % 360.0)
    return 360.0 - diff if diff > 180.0 else diff


def calculate_raw_chart(req: ChartRequest) -> RawChartResponse:
    # Swiss Ephemeris usa almacenamiento thread-local en C; fijamos ephe_path en cada hilo trabajador
    swe.set_ephe_path(str(EPHE_DIR))
    loc_raw = resolve_coordinates(
        query=req.location.query,
        latitude=req.location.latitude,
        longitude=req.location.longitude,
        timezone=req.location.timezone,
    )
    lat = float(loc_raw["latitude"])
    lon = float(loc_raw["longitude"])
    tz_name = loc_raw.get("timezone") or _TZ_FINDER.timezone_at(lat=lat, lng=lon)
    if not tz_name:
        raise ValueError("No se pudo determinar la zona horaria IANA para las coordenadas indicadas.")

    # Parse local datetime and resolve historical UTC offset via IANA tzdata
    t_parts = [int(x) for x in req.birth_time.split(":")]
    hh, mm = t_parts[0], t_parts[1]
    ss = t_parts[2] if len(t_parts) > 2 else 0
    yy, mo, dd = (int(x) for x in req.birth_date.split("-"))

    local_dt = datetime(yy, mo, dd, hh, mm, ss, tzinfo=ZoneInfo(tz_name))
    utc_dt = local_dt.astimezone(timezone.utc)
    offset_td = local_dt.utcoffset()
    offset_hours = offset_td.total_seconds() / 3600.0 if offset_td else 0.0
    sign_ch = "+" if offset_hours >= 0 else "-"
    oh_abs = abs(int(offset_hours))
    om_abs = int(round((abs(offset_hours) - oh_abs) * 60))
    utc_offset_str = f"UTC{sign_ch}{oh_abs:02d}:{om_abs:02d}"

    ut_decimal = utc_dt.hour + utc_dt.minute / 60.0 + utc_dt.second / 3600.0
    jd_ut = swe.julday(utc_dt.year, utc_dt.month, utc_dt.day, ut_decimal)

    # Casas y ángulos
    cusps_tuple, ascmc = swe.houses(jd_ut, lat, lon, req.house_system.encode("ascii"))
    cusps_list = list(cusps_tuple)

    # Tiempo sidéreo local a partir del ARMC (ascmc[2])
    armc = ascmc[2]
    st_total_sec = round((armc / 15.0) * 3600) % 86400
    st_h, st_rem = divmod(st_total_sec, 3600)
    st_m, st_s = divmod(st_rem, 60)
    sidereal_time = f"{st_h:02d}:{st_m:02d}:{st_s:02d}"

    houses: list[HouseCusp] = []
    house_labels = {1: "AC", 4: "IC", 7: "DC", 10: "MC"}
    for idx, cusp_lon in enumerate(cusps_list, start=1):
        _, _, _, sec_e = _lon_to_dms(cusp_lon)
        s_idx_disp, deg_d, min_d = _lon_to_dm_rounded(cusp_lon)
        sign_info = SIGNS[s_idx_disp]
        label = house_labels.get(idx, str(idx))
        houses.append(
            HouseCusp(
                house=idx,
                label=label,
                longitude=round(cusp_lon, 6),
                sign_key=sign_info[0],
                sign_es=sign_info[1],
                sign_abbr=sign_info[2],
                sign_glyph=sign_info[3],
                ruler_key=sign_info[6],
                ruler_es=sign_info[7],
                degree=deg_d,
                minute=min_d,
                second=sec_e,
                formatted=f"{deg_d:2d}° {sign_info[2]} {min_d:02d}'",
            )
        )

    planets: list[PlanetPosition] = []
    for key, name_es, glyph, swe_id in BODIES:
        xx, _ = swe.calc_ut(jd_ut, swe_id, swe.FLG_SWIEPH | swe.FLG_SPEED)
        p_lon, p_lat, p_spd = float(xx[0]), float(xx[1]), float(xx[3])
        is_retro = p_spd < 0.0
        # En convención Astrodienst, el Nodo Norte no muestra 'r' porque su movimiento medio es retrógrado
        disp_retro = is_retro and key != "true_node"
        s_idx, deg, mins, secs = _lon_to_dms(p_lon)
        sign_info = SIGNS[s_idx]
        house_num, dist_next = _find_house(p_lon, cusps_list)
        r_suffix = " r" if disp_retro else ""
        planets.append(
            PlanetPosition(
                key=key,
                name_es=name_es,
                glyph=glyph,
                longitude=round(p_lon, 6),
                latitude=round(p_lat, 6),
                speed=round(p_spd, 6),
                retrograde=is_retro,
                display_retrograde=disp_retro,
                sign_key=sign_info[0],
                sign_es=sign_info[1],
                sign_abbr=sign_info[2],
                sign_glyph=sign_info[3],
                element=sign_info[4],  # type: ignore[arg-type]
                modality=sign_info[5],  # type: ignore[arg-type]
                degree=deg,
                minute=mins,
                second=secs,
                formatted=f"{deg:2d}° {sign_info[2]} {mins:02d}'{secs:02d}\"{r_suffix}",
                house=house_num,
                distance_to_next_cusp=round(dist_next, 2),
                near_next_cusp=dist_next <= 5.0,
            )
        )

    # Matriz de Elementos x Modalidades (incluye los 12 cuerpos + AC + MC, como en Astrodienst)
    elements = ["fire", "earth", "air", "water"]
    modalities = ["cardinal", "fixed", "mutable"]
    matrix: dict[str, dict[str, BalanceCell]] = {
        el: {mod: BalanceCell(items=[], glyphs=[], count=0) for mod in modalities}
        for el in elements
    }
    element_totals = {el: 0 for el in elements}
    modality_totals = {mod: 0 for mod in modalities}

    for p in planets:
        cell = matrix[p.element][p.modality]
        cell.items.append(p.name_es)
        cell.glyphs.append(p.glyph)
        cell.count += 1
        element_totals[p.element] += 1
        modality_totals[p.modality] += 1

    for angle_house, angle_tag in [(houses[0], "AC"), (houses[9], "MC")]:
        s_info = next(s for s in SIGNS if s[0] == angle_house.sign_key)
        el, mod = s_info[4], s_info[5]
        cell = matrix[el][mod]
        cell.items.append(angle_tag)
        cell.glyphs.append(angle_tag)
        cell.count += 1
        element_totals[el] += 1
        modality_totals[mod] += 1

    # Cálculo de aspectos entre los 12 cuerpos + AC + MC
    aspect_points = [
        (p.key, p.name_es, p.glyph, p.longitude, p.speed, True) for p in planets
    ] + [
        ("ac", "Ascendente", "AC", houses[0].longitude, 0.0, False),
        ("mc", "Medio Cielo", "MC", houses[9].longitude, 0.0, False),
    ]

    aspects: list[AspectData] = []
    dt_days = 1.0 / 1440.0  # 1 minuto para derivada de aplicativo/separativo
    for i in range(len(aspect_points)):
        for j in range(i + 1, len(aspect_points)):
            k1, n1, g1, lon1, spd1, is_body1 = aspect_points[i]
            k2, n2, g2, lon2, spd2, is_body2 = aspect_points[j]
            if not is_body1 and not is_body2:
                continue  # Omitir AC-MC entre sí en lista planetaria
            ang_now = _shortest_angle(lon1, lon2)
            for a_key, a_es, a_glyph, exact, max_orb, nature, is_major in ASPECT_DEFS:
                # Para puntos no-luminares / ángulos reducimos orbe en aspectos menores
                eff_orb = max_orb
                if not is_body2 and not is_major:
                    eff_orb = 1.5
                if k1 in ("true_node", "chiron") or k2 in ("true_node", "chiron"):
                    eff_orb = min(eff_orb, 6.0 if is_major else 1.5)
                signed_orb = ang_now - exact
                orb = abs(signed_orb)
                if orb <= eff_orb:
                    ang_next = _shortest_angle(lon1 + spd1 * dt_days, lon2 + spd2 * dt_days)
                    orb_next = abs(ang_next - exact)
                    movement = "A" if orb_next < orb else "S"
                    rounded_orb = int(round(signed_orb)) if exact > 0 else int(round(orb))
                    aspects.append(
                        AspectData(
                            point1_key=k1,
                            point1_es=n1,
                            point1_glyph=g1,
                            point2_key=k2,
                            point2_es=n2,
                            point2_glyph=g2,
                            aspect_key=a_key,
                            aspect_es=a_es,
                            glyph=a_glyph,
                            exact_angle=exact,
                            actual_angle=round(ang_now, 4),
                            orb=round(orb, 2),
                            signed_orb=round(signed_orb, 2),
                            rounded_orb=rounded_orb,
                            movement=movement,  # type: ignore[arg-type]
                            nature=nature,  # type: ignore[arg-type]
                            major=is_major,
                        )
                    )

    sun_p = next(p for p in planets if p.key == "sun")
    moon_p = next(p for p in planets if p.key == "moon")

    resolved_loc = ResolvedLocation(
        name=loc_raw["name"],
        latitude=round(lat, 6),
        longitude=round(lon, 6),
        latitude_dms=_format_coord_dms(lat, is_lat=True),
        longitude_dms=_format_coord_dms(lon, is_lat=False),
        timezone=tz_name,
        utc_offset=utc_offset_str,
        utc_offset_hours=offset_hours,
    )

    metadata = ChartMetadata(
        full_name=req.full_name,
        local_datetime=local_dt.strftime("%Y-%m-%d %H:%M:%S"),
        utc_datetime=utc_dt.strftime("%Y-%m-%d %H:%M:%S UTC"),
        julian_day_ut=round(jd_ut, 6),
        sidereal_time=sidereal_time,
        house_system=req.house_system,
        house_system_es=HOUSE_SYSTEM_NAMES[req.house_system],
        sun_sign_es=sun_p.sign_es,
        moon_sign_es=moon_p.sign_es,
        ascendant_sign_es=houses[0].sign_es,
        location=resolved_loc,
    )

    angles = {
        "ac": houses[0],
        "ic": houses[3],
        "dc": houses[6],
        "mc": houses[9],
    }

    return RawChartResponse(
        metadata=metadata,
        planets=planets,
        houses=houses,
        angles=angles,
        aspects=aspects,
        element_modality_matrix=matrix,
        element_totals=element_totals,
        modality_totals=modality_totals,
    )
