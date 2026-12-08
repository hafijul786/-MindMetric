# MindMetric

MindMetric is an educational machine learning project exploring relationships between students' digital habits, lifestyle patterns, and mental wellness-related data. It pairs a responsive, multi-step vanilla HTML/CSS/JavaScript website with a FastAPI API and the project's existing trained scikit-learn pipeline.

The prediction is for learning and exploration only. It is not a clinical assessment, diagnosis, or substitute for professional advice.

## Features

- Responsive landing page with navigation, project overview, feature cards, and process explanation.
- Four-step assessment with input validation, review, progress indicator, and responsive layout.
- FastAPI request validation and real predictions from the existing Random Forest pipeline.
- Country grouping derived using the same top-country mapping used in project preprocessing.
- Educational disclaimer and no frontend storage of assessment inputs.

## Project layout

```text
Mental_Health+ML/
├── backend/
│   ├── main.py
│   ├── model.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── tests/
│       └── test_api.py
├── frontend/
│   ├── index.html
│   ├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
├── models/
│   └── Mental_Health_Model.pkl
├── Student Social Media And Mental Health Impact.csv
├── mental health.ipynb
├── .gitignore
└── README.md
```

The model file is kept separate from the public frontend files. The CSV and notebook are the existing training/reference artifacts and are not needed to run the application.

## Model input and output

The saved pipeline's actual feature order is:

1. `Study_Hours`
2. `Age`
3. `Avg_Daily_Usage_Hours`
4. `Daily_Unlocks`
5. `Physical_Activity_Hours`
6. `Sleep_Hours_Per_Night`
7. `Stress_Level`
8. `Gender`
9. `Academic_Level`
10. `Most_Used_Platform`
11. `Purpose_Of_Use`
12. `Grouped_country`

`Country` is accepted by the API and mapped to `Grouped_country` using the categories already established by the project: `Other`, `India`, `USA`, `Canada`, `Australia`, `UK`, `Germany`, `Mexico`, `Turkey`, and `France`. Any other country maps to `Other`.

`Mental_Health_Score` is the model's target/output, not an input. The API returns the actual `predicted_mental_health_score` produced by the saved model. No confidence score or clinical risk classification is calculated.

## Requirements

- Python 3.10 or later (Python 3.13 was used for local validation).
- pip.
- The unchanged `models/Mental_Health_Model.pkl` artifact.

The scikit-learn dependency is pinned to 1.9.0, matching the version recorded in the serialized model. FastAPI is constrained to its tested Pydantic v2-compatible series. Install the backend and test dependencies from `backend/requirements.txt`.

## Installation

From the project root in PowerShell:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r .\backend\requirements.txt
```

If PowerShell prevents environment activation, run the interpreter and pip directly:

```powershell
.\.venv\Scripts\python.exe -m pip install -r .\backend\requirements.txt
```

## Run the application

Open two terminals in the project root.

### 1. Start the API

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

The model is resolved relative to `backend/model.py`, so it does not depend on the terminal's current directory.

### 2. Serve the frontend

```powershell
python -m http.server 5500 --bind 127.0.0.1 --directory .\frontend
```

Open the site at <http://127.0.0.1:5500>. The frontend is configured to call the deployed API at <https://mindmetric-j7o3.onrender.com>; its health check is at <https://mindmetric-j7o3.onrender.com/> and interactive API documentation is at <https://mindmetric-j7o3.onrender.com/docs>. For fully local development, set the `api-base` meta value in `frontend/index.html` to `http://127.0.0.1:8000`.

By default the API allows the local frontend origins on ports 5500 and 5501 (`127.0.0.1` and `localhost`). For another deployment origin, set `FRONTEND_ORIGINS` to a comma-separated allowlist and update the `api-base` meta value in `frontend/index.html`. Do not use wildcard origins for a deployed application. See [RUN_GUIDE.md](./RUN_GUIDE.md) for setup, API testing, troubleshooting, and one-click startup.

## Test

From the project root with the virtual environment active:

```powershell
python -m pytest .\backend\tests -q
```

The tests load and exercise the real saved model, check the health endpoint, validate missing/invalid requests, and verify unknown-country grouping.

Manual browser check:

1. Start the API and frontend using the commands above.
2. Visit <http://127.0.0.1:5500>.
3. Navigate the four assessment steps, review the responses, and submit.
4. Confirm the result matches the API response shape and retake works.
5. Check browser developer tools for console or network errors and resize to mobile/tablet widths.

## API contract

`GET /` reports API/model availability.

`POST /predict` accepts JSON using the lowercase request field names shown in the assessment form and returns an object with a numeric `predicted_mental_health_score` generated by the saved model.

## Notes

- The interface enforces the observed training-data age range (18–24) and model-compatible categories.
- The backend rejects missing fields, unsupported category values, and unexpected request fields.
- The frontend does not persist assessment responses. Avoid entering information you do not wish to send to the API.
- This project has no contact details configured, so the footer links to sections within the website instead of displaying invented contact information.
