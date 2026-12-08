# MindMetric Run Guide

## Project structure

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
│   └── js/
│       └── script.js
├── models/
│   └── Mental_Health_Model.pkl
├── .venv/
├── README.md
├── RUN_GUIDE.md
├── RUN_PROJECT.bat
├── Student Social Media And Mental Health Impact.csv
├── mental health.ipynb
└── .gitignore
```

The trained model is loaded from `models\Mental_Health_Model.pkl`. Dependencies are listed in `backend\requirements.txt`.

## Prepare the existing virtual environment

Open PowerShell in the project root:

```powershell
cd "C:\Users\hafij\OneDrive\Desktop\Mental_Health+ML"
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use the existing environment's interpreter directly as shown below. Do not create a new environment just to run the project.

Install or update dependencies from the project root:

```powershell
python -m pip install -r .\backend\requirements.txt
```

Without activating the environment:

```powershell
.\.venv\Scripts\python.exe -m pip install -r .\backend\requirements.txt
```

## Start the application manually

Use two separate PowerShell terminals. In both, change to the project root and activate `.venv` as shown above.

### Terminal 1 — FastAPI backend

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend: <http://127.0.0.1:8000>

The frontend's configured API base is the deployed Render service at <https://mindmetric-j7o3.onrender.com>. The local backend command above is useful for local development; to send the local frontend to it instead, change the `api-base` meta value in `frontend\index.html` to `http://127.0.0.1:8000`.

### Terminal 2 — Frontend

```powershell
python -m http.server 5500 --bind 127.0.0.1 --directory .\frontend
```

Frontend: <http://127.0.0.1:5500>

You can also use <http://localhost:5500> for the frontend and <http://localhost:8000> for the backend. The backend allows both `http://127.0.0.1:5500` and `http://localhost:5500` through CORS.

### Open API documentation

FastAPI Swagger UI: <http://127.0.0.1:8000/docs>

Alternative ReDoc documentation: <http://127.0.0.1:8000/redoc>

Deployed Render API Swagger UI: <https://mindmetric-j7o3.onrender.com/docs>

## Test the prediction endpoint

Use PowerShell to send a valid request to the deployed `POST /predict` endpoint. To test a local backend instead, replace the URL with `http://127.0.0.1:8000/predict`.

```powershell
$payload = @{
    age = 21
    gender = "Male"
    country = "Other"
    academic_level = "Undergraduate"
    most_used_platform = "Facebook"
    purpose_of_use = "Networking"
    avg_daily_usage_hours = 4.0
    daily_unlocks = 134
    study_hours = 4.5
    physical_activity_hours = 2.2
    sleep_hours_per_night = 6.7
    stress_level = "Medium"
}
Invoke-RestMethod -Uri "https://mindmetric-j7o3.onrender.com/predict" -Method Post -ContentType "application/json" -Body ($payload | ConvertTo-Json)
```

The response contains the actual `predicted_mental_health_score` produced by the existing model. The API accepts 12 schema fields; the country input is grouped by the backend into the model's `Grouped_country` feature. The serialized model currently exposes 12 features, so this guide does not add or fabricate additional inputs.

To run the backend tests from the project root:

```powershell
python -m pytest .\backend\tests -q
```

## One-click startup

Double-click `RUN_PROJECT.bat` in the project root. It uses `.venv\Scripts\python.exe`, opens separate backend and frontend terminal windows when their ports are free, avoids starting a second server when a port is already in use, and opens the frontend URL in your browser. The frontend will use the deployed Render API unless you change its `api-base` value to the local URL.

## Common errors

- **Unable to reach the prediction API:** Check <https://mindmetric-j7o3.onrender.com/>. If using the local backend, set `api-base` to `http://127.0.0.1:8000` and confirm Uvicorn is running on port `8000`.
- **Address/port already in use:** Stop the existing process using that port, or close its terminal with `CTRL+C`, then restart the project. The one-click launcher skips occupied ports to avoid starting duplicates.
- **CORS error:** Open the local frontend at `http://127.0.0.1:5500` or `http://localhost:5500`, which are allowed by default. If the frontend is deployed at another origin, set the Render service's `FRONTEND_ORIGINS` environment variable to that exact frontend origin. Do not use a wildcard for deployment or open `index.html` directly from disk.
- **HTTP 422 validation error:** Check the highlighted field. Age must be 18–24; category fields must use the choices shown by the form; all required fields must be provided.
- **Model file/load error:** Confirm `models\Mental_Health_Model.pkl` exists at the project root and start Uvicorn from the project root with the command above.
- **Missing Python package:** Activate `.venv` and run `python -m pip install -r .\backend\requirements.txt` from the project root.
- **Virtual environment activation is blocked:** Use `.\.venv\Scripts\python.exe -m uvicorn ...` for the backend and `.\.venv\Scripts\python.exe -m http.server ...` for the frontend instead of activating it.

## Stop the servers

Press `CTRL+C` in each server's terminal window (backend and frontend) to stop both servers. With the one-click launcher, use `CTRL+C` in each of the two opened server windows.




# frontend--  python -m http.server 5500 --bind 127.0.0.1 --directory .\frontend

# Backend-- python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload