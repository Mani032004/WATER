# AquaPureAI - Full Stack Water Quality Analysis

AI-powered water quality analysis platform using React + FastAPI + ML.

## Project Structure

```
aquapure-project/
├── frontend/          # React + TypeScript + Vite frontend
└── aquapure-backend/  # Python FastAPI backend
```

## Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

## Backend Setup
```bash
cd aquapure-backend
pip install -r requirements.txt
cp .env.example .env
python scripts/setup_db.py
uvicorn main:app --reload --port 8000
# API docs at http://localhost:8000/docs
```

## Features
- Water quality analysis with 9 physicochemical parameters
- AI-powered safety prediction (Random Forest + XGBoost)
- Explainable AI (SHAP-based parameter impacts)
- Disease risk assessment (Gastroenteritis, Cholera, Diarrhea, Typhoid)
- Bulk CSV upload with live sequential analysis
- Voice output in English and Tamil
- WHO/BIS standard comparisons
- Water Quality Index (WQI) scoring
