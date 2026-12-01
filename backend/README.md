# Pneumonia Analyzer API

## Run locally

From the `backend` folder, create and activate a virtual environment, install the dependencies, then start the server:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is available at `http://127.0.0.1:8000`; its interactive documentation is at `/docs`.
