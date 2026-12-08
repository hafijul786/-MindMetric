import os
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .model import predict_mental_health_score
from .schemas import PredictionResponse, StudentData

logger = logging.getLogger(__name__)

app = FastAPI(
    title="MindMetric API",
    description="An educational API for the student wellness prediction project.",
    version="1.0.0",
)

frontend_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://127.0.0.1:5500,http://localhost:5500,"
        "http://127.0.0.1:5501,http://localhost:5501",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def health_check() -> dict[str, str | bool]:
    return {"status": "ok", "model_loaded": True}


@app.post("/predict", response_model=PredictionResponse)
def predict(data: StudentData) -> PredictionResponse:
    try:
        score = predict_mental_health_score(data)
    except RuntimeError as exc:
        logger.exception("Prediction request could not be completed.")
        raise HTTPException(
            status_code=500,
            detail="The prediction model could not process this request.",
        ) from exc

    return PredictionResponse(predicted_mental_health_score=score)
