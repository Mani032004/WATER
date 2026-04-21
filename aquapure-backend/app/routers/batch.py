"""Batch/Bulk Upload Analysis Router"""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Any
import csv, io
from app.database import get_db
from app.models.analysis import BatchUpload
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.ml_service import predict_water_quality

router = APIRouter()

PARAM_MAPPING = {
    "ph": "ph", "hardness": "hardness", "tds": "tds",
    "total dissolved solids": "tds", "chloramines": "chloramines",
    "sulfate": "sulfate", "conductivity": "conductivity",
    "organic_carbon": "organic_carbon", "organic carbon": "organic_carbon",
    "trihalomethanes": "trihalomethanes", "turbidity": "turbidity",
}

class BatchSaveRequest(BaseModel):
    filename: str
    totalSamples: int
    safeCount: int
    unsafeCount: int
    avgWqi: float
    results: List[Any]

@router.post("/save")
def save_batch(req: BatchSaveRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Save locally-processed batch results to the database."""
    batch = BatchUpload(
        user_id=current_user.id,
        filename=req.filename,
        total_samples=req.totalSamples,
        safe_count=req.safeCount,
        unsafe_count=req.unsafeCount,
        avg_wqi=req.avgWqi,
        results_json=req.results,
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return {"batchId": str(batch.id), "message": "Batch saved successfully"}

@router.post("/upload")
async def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files accepted")
    content = await file.read()
    text = content.decode("utf-8")
    reader = csv.DictReader(io.StringIO(text))
    results = []
    safe_count = 0
    total_wqi = 0.0
    for row in reader:
        params = {}
        for csv_col, val in row.items():
            mapped = PARAM_MAPPING.get(csv_col.strip().lower())
            if mapped:
                try:
                    params[mapped] = float(val.strip())
                except ValueError:
                    continue
        if len(params) == 9:
            result = predict_water_quality(params)
            results.append({"params": params, **result})
            if result["isSafe"]:
                safe_count += 1
            total_wqi += result["waterQualityIndex"]
    if not results:
        raise HTTPException(status_code=400, detail="No valid samples found in CSV")
    batch = BatchUpload(
        user_id=current_user.id, filename=file.filename,
        total_samples=len(results), safe_count=safe_count,
        unsafe_count=len(results) - safe_count,
        avg_wqi=round(total_wqi / len(results), 1), results_json=results,
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return {"batchId": str(batch.id), "totalSamples": len(results), "safeCount": safe_count, "unsafeCount": len(results) - safe_count, "avgWqi": round(total_wqi / len(results), 1), "results": results}

@router.get("/history")
def batch_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    batches = db.query(BatchUpload).filter(BatchUpload.user_id == current_user.id).order_by(BatchUpload.created_at.desc()).limit(20).all()
    return [{"id": str(b.id), "filename": b.filename, "totalSamples": b.total_samples, "safeCount": b.safe_count, "avgWqi": b.avg_wqi, "createdAt": b.created_at.isoformat()} for b in batches]
