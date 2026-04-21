"""
AquaPureAI - FastAPI Backend Server
Water Quality Analysis & Disease Risk Assessment
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, analysis, batch, health

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AquaPureAI API",
    description="AI-powered Water Quality Analysis & Disease Risk Assessment",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Water Analysis"])
app.include_router(batch.router, prefix="/api/batch", tags=["Batch Analysis"])
app.include_router(health.router, prefix="/api/health", tags=["Health"])

@app.get("/")
def root():
    return {"message": "AquaPureAI API is running", "version": "2.0.0"}
