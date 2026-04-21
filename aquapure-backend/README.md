# AquaPureAI - Python FastAPI Backend

## Quick Start

### 1. Create PostgreSQL database
```bash
createdb aquapure_db
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Initialize database
```bash
python scripts/setup_db.py
```

### 5. (Optional) Train ML model
```bash
python scripts/train_model.py
```

### 6. Start server
```bash
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/auth/me` | Current user profile |
| POST | `/api/analysis/predict` | Analyze water sample |
| GET | `/api/analysis/history` | Analysis history |
| POST | `/api/batch/upload` | Upload CSV for bulk analysis |
| GET | `/api/batch/history` | Batch upload history |
| GET | `/api/health/` | Health check |
