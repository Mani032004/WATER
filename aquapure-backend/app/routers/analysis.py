"""Water Quality Analysis Router"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from app.database import get_db
from app.models.analysis import WaterAnalysis
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.ml_service import predict_water_quality

router = APIRouter()

class WaterParamsRequest(BaseModel):
    ph: float = Field(..., ge=0, le=14)
    hardness: float = Field(..., ge=0, le=500)
    tds: float = Field(..., ge=0, le=1500)
    chloramines: float = Field(..., ge=0, le=13)
    sulfate: float = Field(..., ge=0, le=500)
    conductivity: float = Field(..., ge=0, le=800)
    organic_carbon: float = Field(..., ge=0, le=30)
    trihalomethanes: float = Field(..., ge=0, le=130)
    turbidity: float = Field(..., ge=0, le=10)

@router.post("/predict")
def analyze_water(params: WaterParamsRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    param_dict = params.model_dump()
    result = predict_water_quality(param_dict)
    analysis = WaterAnalysis(
        user_id=current_user.id,
        ph=params.ph, hardness=params.hardness, tds=params.tds,
        chloramines=params.chloramines, sulfate=params.sulfate,
        conductivity=params.conductivity, organic_carbon=params.organic_carbon,
        trihalomethanes=params.trihalomethanes, turbidity=params.turbidity,
        is_safe=result["isSafe"], confidence=result["confidence"],
        water_quality_index=result["waterQualityIndex"],
        health_risk_score=result["healthRiskScore"],
        model_used=result["modelUsed"], result_json=result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return {"id": str(analysis.id), **result}

@router.get("/history")
def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analyses = db.query(WaterAnalysis).filter(WaterAnalysis.user_id == current_user.id).order_by(WaterAnalysis.created_at.desc()).limit(50).all()
    return [{"id": str(a.id), "isSafe": a.is_safe, "wqi": a.water_quality_index, "confidence": a.confidence, "createdAt": a.created_at.isoformat(), "result": a.result_json} for a in analyses]

@router.get("/{analysis_id}")
def get_analysis(analysis_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analysis = db.query(WaterAnalysis).filter(WaterAnalysis.id == analysis_id, WaterAnalysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"id": str(analysis.id), **analysis.result_json}
