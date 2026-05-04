from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.interaction import Interaction, HCP
from app.agents.hcp_agent import run_agent
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    history: List[dict] = []

class HCPCreate(BaseModel):
    name: str
    specialty: Optional[str] = None
    hospital: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    territory: Optional[str] = None

@router.get("/hcps")
def get_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).all()

@router.post("/hcps")
def create_hcp(hcp: HCPCreate, db: Session = Depends(get_db)):
    db_hcp = HCP(**hcp.dict())
    db.add(db_hcp); db.commit(); db.refresh(db_hcp)
    return db_hcp

@router.get("/interactions")
def get_interactions(db: Session = Depends(get_db)):
    return db.query(Interaction).order_by(Interaction.created_at.desc()).all()

@router.delete("/interactions/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    i = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not i: raise HTTPException(status_code=404, detail="Not found")
    db.delete(i); db.commit()
    return {"message": "Deleted"}

@router.post("/chat")
def chat_with_agent(payload: ChatMessage):
    try:
        result = run_agent(payload.message, payload.history)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/seed")
def seed_data(db: Session = Depends(get_db)):
    hcps = [
        HCP(name="Dr. Sarah Mitchell", specialty="Cardiology", hospital="Apollo Hospital", territory="Chennai North"),
        HCP(name="Dr. Raj Patel", specialty="Oncology", hospital="Fortis Hospital", territory="Chennai South"),
        HCP(name="Dr. Priya Nair", specialty="Neurology", hospital="MIOT Hospital", territory="Chennai Central"),
        HCP(name="Dr. John Smith", specialty="Cardiology", hospital="Global Hospital", territory="Chennai East"),
        HCP(name="Dr. Anitha Sharma", specialty="Endocrinology", hospital="Kauvery Hospital", territory="Chennai West"),
    ]
    db.add_all(hcps); db.commit()
    return {"message": "Seed data added", "hcps_added": len(hcps)}
