@echo off
setlocal
cd /d "%~dp0"
set "PROJECT_ROOT=%CD%"
set "PYTHON=%PROJECT_ROOT%\.venv\Scripts\python.exe"
set "API_URL=http://127.0.0.1:8000/"
set "FRONTEND_URL=http://127.0.0.1:5500/"

echo.
echo MindMetric one-click startup
echo Project: %PROJECT_ROOT%
echo.

if not exist "%PYTHON%" (
    echo ERROR: Existing virtual environment interpreter was not found:
    echo   %PYTHON%
    echo Create or restore .venv, then install dependencies from backend\requirements.txt.
    pause
    exit /b 1
)

if not exist "%PROJECT_ROOT%\models\Mental_Health_Model.pkl" (
    echo ERROR: Trained model file was not found:
    echo   %PROJECT_ROOT%\models\Mental_Health_Model.pkl
    pause
    exit /b 1
)

call :StartBackend
call :StartFrontend

echo.
echo Frontend: %FRONTEND_URL%
echo Backend:  %API_URL%
echo Swagger:  http://127.0.0.1:8000/docs
echo Close each server terminal with CTRL+C to stop it.
echo Opening the frontend in your default browser...
start "" "%FRONTEND_URL%"
exit /b 0

:StartBackend
set "PORT_STATE="
for /f "delims=" %%S in ('powershell -NoProfile -Command "$process = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'python.exe' -and $_.CommandLine -match 'uvicorn backend\.main:app.*--port 8000' }; $listener = Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue; if ($process -or $listener) { 'busy' } else { 'free' }"') do set "PORT_STATE=%%S"
if /i "%PORT_STATE%"=="busy" (
    echo Backend port 8000 is already in use. Skipping backend startup to avoid a duplicate server.
    exit /b 0
)
echo Starting FastAPI in a separate terminal on port 8000...
start "MindMetric Backend - FastAPI" cmd.exe /k ""%PYTHON%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
exit /b 0

:StartFrontend
set "PORT_STATE="
for /f "delims=" %%S in ('powershell -NoProfile -Command "$process = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'python.exe' -and $_.CommandLine -match 'http\.server 5500' }; $listener = Get-NetTCPConnection -State Listen -LocalPort 5500 -ErrorAction SilentlyContinue; if ($process -or $listener) { 'busy' } else { 'free' }"') do set "PORT_STATE=%%S"
if /i "%PORT_STATE%"=="busy" (
    echo Frontend port 5500 is already in use. Skipping frontend startup to avoid a duplicate server.
    exit /b 0
)
echo Starting the frontend static server in a separate terminal on port 5500...
start "MindMetric Frontend - HTTP" cmd.exe /k ""%PYTHON%" -m http.server 5500 --bind 127.0.0.1 --directory "%PROJECT_ROOT%\frontend""
exit /b 0
