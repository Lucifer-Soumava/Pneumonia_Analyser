# Pneumonia Analyzer

A full-stack chest X-ray pneumonia classification application. The React interface sends an uploaded image to a FastAPI service, which preprocesses the image and performs inference with a TensorFlow MobileNetV2-based model stored in `chest_xray_model.h5`.

> **Research use only:** This application provides statistical predictions and is not a medical diagnosis or a substitute for evaluation by a qualified clinician.

## Key Features

- Drag-and-drop or file-picker upload for chest X-ray images
- Supported image formats: JPG, PNG, and WEBP
- FastAPI health and image-analysis endpoints
- TensorFlow model loaded lazily on the first prediction
- Frontend API connectivity status
- Confidence score and positive/negative result presentation
- Responsive, collapsible React interface
- Interactive API documentation through FastAPI Swagger UI
- Included chest X-ray sample images and reusable model artifact

## Architecture Overview

```mermaid
flowchart LR
    U[User] --> F[React + Vite frontend]
    F -->|Vite proxy /api| B[FastAPI backend]
    B -->|HTTP health/analyze| F
    B --> P[Predictor service]
    P --> I[Pillow preprocessing]
    P --> M[chest_xray_model.h5]
    M --> P
    P -->|Diagnosis and confidence| B
```

The frontend calls relative `/api` URLs. During development, Vite proxies those requests to `http://127.0.0.1:8000`. In production, the frontend and API must be served together or the frontend must be configured separately with a reverse proxy that forwards `/api`.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI, Uvicorn |
| Machine learning | TensorFlow, Keras, NumPy |
| Image processing | Pillow |
| HTTP/API | Multipart uploads, CORS |
| Optional utilities | Streamlit, Plotly, Matplotlib |

## Project Directory Structure

```text
Pneumonia Analyzer/
├── README.md
├── chest_xray_model.h5          # Trained Keras/TensorFlow model
├── Negative.jpeg                # Sample negative X-ray
├── Pneumonia.jpeg               # Sample positive X-ray
├── importer.py                  # Downloads the Kaggle chest-X-ray dataset
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI routes and CORS configuration
│   │   └── predictor.py         # Model loading, preprocessing, and inference
│   ├── charts.py                # Streamlit visualization prototype
│   ├── tester.py                # Standalone model prediction script
│   ├── trainer.py               # MobileNetV2 training script
│   ├── requirements.txt         # Python dependencies
│   └── README.md
└── frontend/
    ├── src/
    │   ├── App.jsx              # Main application interface
    │   ├── main.jsx             # React entry point
    │   └── styles.css
    ├── public/                  # Static assets, if added
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js           # Development API proxy
    └── dist/                    # Generated production build
```

The virtual environment and dependency directories (`backend/.venv/`, `frontend/node_modules/`) are local generated directories and are not source directories.

## Prerequisites

- Windows 10/11 or a compatible environment
- Python 3.10 or 3.11
- TensorFlow 2.21.0
- Node.js and npm
- A copy of `chest_xray_model.h5` in the project root

The project does not provide a `.python-version`, Conda environment file, or pinned Node.js version. TensorFlow compatibility should be verified against the selected Python version.

## Installation and Setup

### 1. Enter the repository

Open a PowerShell terminal at the project root:

```powershell
cd "Pneumonia Analyzer"
```

### 2. Set up the backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Start the API

From the `backend` directory with the virtual environment active:

```powershell
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://127.0.0.1:8000`. The interactive documentation is available at `http://127.0.0.1:8000/docs`.

### 4. Set up and start the frontend

Open another terminal:

```powershell
cd "Pneumonia Analyzer\frontend"
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

No application-specific environment variables are defined in the React frontend or FastAPI application.

The backend sets `TF_ENABLE_ONEDNN_OPTS=0` internally when the API module or standalone prediction module loads. It is also set by `backend/tester.py` and `backend/trainer.py`.

| Variable | Required | Source | Purpose |
|---|---:|---|---|
| `TF_ENABLE_ONEDNN_OPTS` | No | Set internally or by TensorFlow | Disables TensorFlow oneDNN optimizations in this application |

No `.env` file is required for the current implementation.

## Configuration

- API CORS origins are restricted to `http://localhost:5173` and `http://127.0.0.1:5173` in [backend/app/main.py](backend/app/main.py).
- Vite forwards `/api` requests to `http://127.0.0.1:8000` in [frontend/vite.config.js](frontend/vite.config.js).
- The model path is resolved relative to the project root in [backend/app/predictor.py](backend/app/predictor.py).
- Upload preprocessing resizes images to `224 x 224`, converts them to RGB, and normalizes pixel values to the `0–1` range.
- The positive class is selected when the model score is greater than `0.5`.

The standalone [backend/trainer.py](backend/trainer.py) contains machine-specific absolute paths under `C:\Users\Administrator\.cache\kagglehub\...` and must be edited before it can train on another machine. The standalone [backend/tester.py](backend/tester.py) similarly contains an absolute model and sample-image path.

## Usage Instructions

1. Confirm the FastAPI health endpoint responds with `{"status":"ok"}`.
2. Open the Vite frontend.
3. Wait until the sidebar status reads `API connected`.
4. Drop a JPG, PNG, or WEBP chest X-ray into the upload area, or click to browse.
5. Review the returned label and confidence percentage.

The interface preview uses `URL.createObjectURL()` and revokes the object URL when the component changes or unmounts.

## API Documentation

### `GET /api/health`

Returns whether the API process is running.

Example:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health"
```

Response:

```json
{
  "status": "ok"
}
```

### `POST /api/analyze`

Accepts one multipart image upload named `file`.

```powershell
curl.exe -X POST "http://127.0.0.1:8000/api/analyze" `
  -F "file=@Pneumonia.jpeg"
```

Success response:

```json
{
  "fileName": "Pneumonia.jpeg",
  "diagnosis": "Pneumonia positive",
  "confidence": 99.79,
  "class": "pneumonia"
}
```

The exact confidence value depends on the model output.

| Status | Meaning |
|---:|---|
| `400` | Empty upload |
| `422` | PDF upload or unreadable/invalid image |
| `415` | Unsupported MIME type |
| `503` | Model file missing or model incompatible/unloadable |

Although the frontend accepts application/pdf in its file input, the backend currently rejects PDF uploads with `422` and instructs the user to export the X-ray page as JPG, PNG, or WEBP.

## Available Commands

### Backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

Utilities:

```powershell
python tester.py
streamlit run charts.py
python importer.py
python trainer.py
```

`tester.py`, `trainer.py`, `importer.py`, and `charts.py` are standalone utilities. Their behavior depends on local data paths and dependencies that are not configured by the web application.

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `frontend/dist/` |
| `npm run preview` | Preview the generated production build |

The frontend build was verified successfully with Vite.

## Screenshots / Demo

Sample input images are included:

- [Pneumonia.jpeg](Pneumonia.jpeg)
- [Negative.jpeg](Negative.jpeg)

No application screenshots or demo recording are currently included.

## Testing Instructions

No automated test suite or test runner configuration is present. Testing is currently manual.

Backend smoke test:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health"
curl.exe -X POST "http://127.0.0.1:8000/api/analyze" -F "file=@Negative.jpeg"
curl.exe -X POST "http://127.0.0.1:8000/api/analyze" -F "file=@Pneumonia.jpeg"
```

Run the frontend in another terminal and verify:

- The sidebar reports `API connected`
- JPG, PNG, and WEBP uploads produce a result
- Empty, unsupported, unreadable, and PDF uploads show an appropriate message
- The interface is usable at mobile and desktop widths

The standalone prediction script can also be run after adjusting its machine-specific paths:

```powershell
cd backend
python tester.py
```

## Error Handling and Logging

- The API returns FastAPI HTTP exceptions with user-facing `detail` messages.
- The frontend reads the response body, parses JSON, and displays `payload.detail` or a fallback connection message.
- TensorFlow model loading is cached so the model is initialized only once.
- The predictor catches unreadable images and converts them into `422` API responses.
- Missing or incompatible model files are reported as `503` responses.
- The application does not implement structured application logging, request tracing, or persistent audit logs.

## Security Considerations

- The API validates upload MIME types but does not perform authentication or authorization.
- CORS is limited to two local frontend origins.
- Uploaded bytes are held in memory and are not written to persistent storage.
- User images are not authenticated, rate limited, size limited, or scanned for malware.
- The API currently uses local development bindings and should not be deployed publicly without authentication, HTTPS, request size limits, rate limiting, and hardened CORS settings.
- Do not expose this model as a diagnostic system without clinical validation and appropriate regulatory review.

## Future Improvements

The following items are not currently implemented:

- Add automated backend and frontend test suites
- Remove machine-specific absolute paths from training and testing scripts
- Standardize dependency versions and add a Python lockfile or project metadata
- Add PDF rendering support or remove PDF from the accepted file types
- Add request size limits and upload validation beyond MIME type
- Add authentication, authorization, rate limiting, structured logging, and audit records
- Add model version metadata and evaluation metrics
- Provide Docker or container deployment configuration
- Obtain a license and define contribution ownership

## Contributing

Contributions should preserve the existing frontend/backend separation and avoid changing source behavior unintentionally.

1. Create a focused branch.
2. Make a small, testable change.
3. Run `npm run build` in `frontend/`.
4. Start the API and exercise `/api/health` and `/api/analyze`.
5. Document new environment variables, commands, routes, or dependencies.
6. Open a pull request with the change summary and validation results.

## License

No license file or license declaration was found in the repository. The licensing terms are therefore undetermined. Add an appropriate `LICENSE` file before redistributing or publishing the project.