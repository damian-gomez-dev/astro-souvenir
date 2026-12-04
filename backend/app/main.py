from __future__ import annotations

import pathlib
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.ephemeris import calculate_raw_chart
from app.core.geocoder import search_locations
from app.core.interpreter import build_chart_analysis, load_manifest
from app.schemas import ChartRequest, FullChartResponse, RawChartResponse

app = FastAPI(
    title="AstroApp API — Carta Natal & Devolución Bibliográfica",
    version="0.1.0",
    description=(
        "Motor astronómico de alta precisión (Swiss Ephemeris) y sistema de devolución "
        "estrictamente respaldado por la bibliografía en Bibliografia/."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health_check() -> dict:
    return {"status": "ok", "engine": "Swiss Ephemeris 2.10", "strict_bibliography": True}


@app.get("/api/v1/bibliography/status")
def bibliography_status() -> dict:
    return load_manifest()


@app.get("/api/v1/locations/search")
def locations_autocomplete(q: str = Query("", description="Ciudad o localidad")) -> list[dict]:
    return search_locations(q)


@app.post("/api/v1/chart/calculate", response_model=RawChartResponse)
def api_calculate_raw_chart(req: ChartRequest) -> RawChartResponse:
    """Instancia 1 + Instancia 2: Calcula y devuelve la carta natal en crudo."""
    try:
        return calculate_raw_chart(req)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/chart/full", response_model=FullChartResponse)
def api_calculate_and_interpret(req: ChartRequest) -> FullChartResponse:
    """Instancias 1, 2 y 3: Calcula la carta en crudo y opcionalmente adjunta el análisis bibliográfico."""
    try:
        raw = calculate_raw_chart(req)
        analysis = build_chart_analysis(raw) if req.include_analysis else None
        return FullChartResponse(raw_chart=raw, analysis=analysis)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


MAQUETA_DIR = pathlib.Path(__file__).resolve().parent.parent.parent / "maqueta"
if MAQUETA_DIR.exists():
    app.mount("/", StaticFiles(directory=str(MAQUETA_DIR), html=True), name="maqueta")
