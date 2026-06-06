Set-Location "$PSScriptRoot\..\backend"
if (-not (Test-Path "venv")) { python -m venv venv; .\venv\Scripts\pip install -r requirements-dev.txt }
.\venv\Scripts\uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
