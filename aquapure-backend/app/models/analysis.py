from sqlalchemy import Column, String, Float, Boolean, DateTime, JSON, ForeignKey
from datetime import datetime
import uuid
from app.database import Base

class WaterAnalysis(Base):
    __tablename__ = "water_analyses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    ph = Column(Float, nullable=False)
    hardness = Column(Float, nullable=False)
    tds = Column(Float, nullable=False)
    chloramines = Column(Float, nullable=False)
    sulfate = Column(Float, nullable=False)
    conductivity = Column(Float, nullable=False)
    organic_carbon = Column(Float, nullable=False)
    trihalomethanes = Column(Float, nullable=False)
    turbidity = Column(Float, nullable=False)
    is_safe = Column(Boolean, nullable=False)
    confidence = Column(Float, nullable=False)
    water_quality_index = Column(Float, nullable=False)
    health_risk_score = Column(Float, nullable=False)
    model_used = Column(String(100))
    result_json = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

class BatchUpload(Base):
    __tablename__ = "batch_uploads"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    total_samples = Column(Float, default=0)
    safe_count = Column(Float, default=0)
    unsafe_count = Column(Float, default=0)
    avg_wqi = Column(Float, default=0)
    results_json = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
