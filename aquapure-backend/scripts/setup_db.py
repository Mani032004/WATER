"""Database Setup Script. Run: python scripts/setup_db.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.database import engine, Base
from app.models.user import User
from app.models.analysis import WaterAnalysis, BatchUpload

def setup():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("All tables created: users, water_analyses, batch_uploads")

if __name__ == "__main__":
    setup()
