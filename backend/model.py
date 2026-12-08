import logging
import math
from pathlib import Path

import joblib
import pandas as pd

from .schemas import StudentData

logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "Mental_Health_Model.pkl"
MODEL_FEATURES = [
    "Study_Hours",
    "Age",
    "Avg_Daily_Usage_Hours",
    "Daily_Unlocks",
    "Physical_Activity_Hours",
    "Sleep_Hours_Per_Night",
    "Stress_Level",
    "Gender",
    "Academic_Level",
    "Most_Used_Platform",
    "Purpose_Of_Use",
    "Grouped_country",
]
TOP_COUNTRIES = {
    "Other",
    "India",
    "USA",
    "Canada",
    "Australia",
    "UK",
    "Germany",
    "Mexico",
    "Turkey",
    "France",
}

try:
    _model = joblib.load(MODEL_PATH)
except (OSError, EOFError, ImportError, AttributeError, ValueError) as exc:
    raise RuntimeError(f"Unable to load the trained model at {MODEL_PATH}") from exc

model_features = getattr(_model, "feature_names_in_", None)
if model_features is None or list(model_features) != MODEL_FEATURES:
    raise RuntimeError(
        "The trained model's feature names or order do not match the API input contract."
    )


def predict_mental_health_score(data: StudentData) -> float:
    country_group = data.country if data.country in TOP_COUNTRIES else "Other"
    row: dict[str, str | int | float] = {
        "Study_Hours": data.study_hours,
        "Age": data.age,
        "Avg_Daily_Usage_Hours": data.avg_daily_usage_hours,
        "Daily_Unlocks": data.daily_unlocks,
        "Physical_Activity_Hours": data.physical_activity_hours,
        "Sleep_Hours_Per_Night": data.sleep_hours_per_night,
        "Stress_Level": data.stress_level,
        "Gender": data.gender,
        "Academic_Level": data.academic_level,
        "Most_Used_Platform": data.most_used_platform,
        "Purpose_Of_Use": data.purpose_of_use,
        "Grouped_country": country_group,
    }
    input_frame = pd.DataFrame([row], columns=MODEL_FEATURES)

    try:
        prediction = float(_model.predict(input_frame)[0])
    except (KeyError, TypeError, ValueError, RuntimeError, IndexError) as exc:
        logger.exception("The trained model failed to produce a prediction.")
        raise RuntimeError("The prediction model could not process this input.") from exc

    if not math.isfinite(prediction):
        logger.error("The trained model returned a non-finite prediction.")
        raise RuntimeError("The prediction model returned an invalid result.")

    return round(prediction, 2)
