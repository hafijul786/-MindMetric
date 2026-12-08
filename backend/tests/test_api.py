import math

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)

VALID_INPUT = {
    "age": 21,
    "gender": "Male",
    "country": "Other",
    "academic_level": "Undergraduate",
    "most_used_platform": "Facebook",
    "purpose_of_use": "Networking",
    "avg_daily_usage_hours": 4.0,
    "daily_unlocks": 134,
    "study_hours": 4.5,
    "physical_activity_hours": 2.2,
    "sleep_hours_per_night": 6.7,
    "stress_level": "Medium",
}


def test_health_check_reports_loaded_model():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "model_loaded": True}


def test_prediction_uses_real_model_and_returns_finite_score():
    response = client.post("/predict", json=VALID_INPUT)

    assert response.status_code == 200
    score = response.json()["predicted_mental_health_score"]
    assert isinstance(score, float)
    assert math.isfinite(score)


def test_unknown_country_uses_existing_other_group():
    unknown_country = client.post(
        "/predict",
        json={**VALID_INPUT, "country": "A made-up country"},
    )
    other_country = client.post("/predict", json=VALID_INPUT)

    assert unknown_country.status_code == 200
    assert unknown_country.json() == other_country.json()


def test_invalid_and_missing_inputs_are_rejected():
    invalid_age = client.post("/predict", json={**VALID_INPUT, "age": 25})
    missing_value = client.post(
        "/predict",
        json={key: value for key, value in VALID_INPUT.items() if key != "sleep_hours_per_night"},
    )
    unexpected_feature = client.post(
        "/predict",
        json={**VALID_INPUT, "mental_health_score": 8.0},
    )

    assert invalid_age.status_code == 422
    assert missing_value.status_code == 422
    assert unexpected_feature.status_code == 422


def test_local_frontend_origins_are_allowed_for_prediction_requests():
    for origin in (
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
    ):
        response = client.options(
            "/predict",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

        assert response.status_code == 200
        assert response.headers["access-control-allow-origin"] == origin
