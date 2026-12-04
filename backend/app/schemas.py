from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class LocationInput(BaseModel):
    query: str = Field(..., description="Nombre de localidad, ej. 'Haedo, Buenos Aires, Argentina'")
    latitude: Optional[float] = Field(None, ge=-90, le=90, description="Latitud decimal (Sur negativo)")
    longitude: Optional[float] = Field(None, ge=-180, le=180, description="Longitud decimal (Oeste negativo)")
    timezone: Optional[str] = Field(None, description="Zona IANA opcional, ej. 'America/Argentina/Buenos_Aires'")


class ChartRequest(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120, description="Nombre completo de la persona")
    birth_date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$", description="Fecha YYYY-MM-DD")
    birth_time: str = Field(..., pattern=r"^\d{2}:\d{2}(:\d{2})?$", description="Hora local HH:MM o HH:MM:SS")
    location: LocationInput
    house_system: Literal["P", "W", "K", "E"] = Field("P", description="P=Placidus, W=Whole Sign, K=Koch, E=Equal")
    include_analysis: bool = Field(False, description="Si es True, adjunta devolución bibliográfica (Instancia 3)")


class ResolvedLocation(BaseModel):
    name: str
    latitude: float
    longitude: float
    latitude_dms: str
    longitude_dms: str
    timezone: str
    utc_offset: str
    utc_offset_hours: float


class PlanetPosition(BaseModel):
    key: str
    name_es: str
    glyph: str
    longitude: float
    latitude: float
    speed: float
    retrograde: bool
    display_retrograde: bool
    sign_key: str
    sign_es: str
    sign_abbr: str
    sign_glyph: str
    element: Literal["fire", "earth", "air", "water"]
    modality: Literal["cardinal", "fixed", "mutable"]
    degree: int
    minute: int
    second: int
    formatted: str
    house: int
    distance_to_next_cusp: float
    near_next_cusp: bool


class HouseCusp(BaseModel):
    house: int
    label: str
    longitude: float
    sign_key: str
    sign_es: str
    sign_abbr: str
    sign_glyph: str
    ruler_key: str
    ruler_es: str
    degree: int
    minute: int
    second: int
    formatted: str


class AspectData(BaseModel):
    point1_key: str
    point1_es: str
    point1_glyph: str
    point2_key: str
    point2_es: str
    point2_glyph: str
    aspect_key: str
    aspect_es: str
    glyph: str
    exact_angle: float
    actual_angle: float
    orb: float
    signed_orb: float
    rounded_orb: int
    movement: Literal["A", "S"]
    nature: Literal["harmonious", "tense", "conjunction", "minor"]
    major: bool


class BalanceCell(BaseModel):
    items: list[str]
    glyphs: list[str]
    count: int


class ChartMetadata(BaseModel):
    full_name: str
    local_datetime: str
    utc_datetime: str
    julian_day_ut: float
    sidereal_time: str
    house_system: str
    house_system_es: str
    sun_sign_es: str
    moon_sign_es: str
    ascendant_sign_es: str
    location: ResolvedLocation


class RawChartResponse(BaseModel):
    metadata: ChartMetadata
    planets: list[PlanetPosition]
    houses: list[HouseCusp]
    angles: dict[str, HouseCusp]
    aspects: list[AspectData]
    element_modality_matrix: dict[str, dict[str, BalanceCell]]
    element_totals: dict[str, int]
    modality_totals: dict[str, int]


class BibliographicCitation(BaseModel):
    author: str
    title: str
    chapter: str
    pdf_page: Optional[int] = None


class PlacementInterpretation(BaseModel):
    planet_key: str
    planet_es: str
    planet_glyph: str
    sign_es: str
    formatted_position: str
    house: int
    retrograde: bool
    near_next_cusp: bool
    next_house: Optional[int] = None
    status: Literal["available", "pending_bibliography"]
    heading: str
    summary: str
    keywords: list[str]
    light: list[str]
    shadow: list[str]
    growth_advice: str
    aspect_notes: Optional[str] = None
    cusp_transition_note: Optional[str] = None
    citation: Optional[BibliographicCitation] = None
    sign_module_status: str = "En espera de bibliografía de Planetas en Signos"


class HouseCuspInterpretation(BaseModel):
    house: int
    house_label: str
    sign_es: str
    sign_glyph: str
    formatted_cusp: str
    ruler_es: str
    analogy_heading: str
    summary: str
    keywords: list[str]
    growth_advice: str
    citation: Optional[BibliographicCitation] = None


class PendingModuleNotice(BaseModel):
    module_key: str
    title: str
    status: Literal["pending_bibliography"] = "pending_bibliography"
    detected_items_count: int
    preview_items: list[str]
    message: str


class ChartAnalysis(BaseModel):
    corpus_status: dict[str, object]
    planets_in_houses: list[PlacementInterpretation]
    houses_by_sign_analogy: list[HouseCuspInterpretation]
    pending_modules: list[PendingModuleNotice]


class FullChartResponse(BaseModel):
    raw_chart: RawChartResponse
    analysis: Optional[ChartAnalysis] = None
