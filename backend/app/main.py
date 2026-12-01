"""HTTP API for the pneumonia X-ray classifier."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .predictor import ModelUnavailableError, predict_xray

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
PDF_TYPE = "application/pdf"


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Keep startup fast; the TensorFlow model loads on the first analysis."""
    yield


app = FastAPI(
    title="Pneumonia Analyzer API",
    version="1.0.0",
    description="Upload a chest X-ray image for pneumonia classification.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    """Confirm that the frontend can reach the API."""
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze_xray(file: UploadFile = File(...)) -> dict[str, object]:
    """Analyze a supported X-ray image and return its predicted label."""
    content_type = file.content_type or ""

    if content_type == PDF_TYPE:
        raise HTTPException(
            status_code=422,
            detail="PDF uploads are accepted by the interface, but please export the X-ray page as JPG, PNG, or WEBP before analysis.",
        )
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Use a JPG, PNG, or WEBP chest X-ray image.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    try:
        result = predict_xray(image_bytes)
    except ModelUnavailableError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    return {"fileName": Path(file.filename or "xray").name, **result}
