from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.Schemas.recipient import (RecipientCreate,RecipientResponse)
from app.services import recipient_service


router = APIRouter( prefix="/api/v1/recipients",tags=["Care Recipients"])
@router.post("",response_model=RecipientResponse,status_code=status.HTTP_201_CREATED)

def create_recipient(data: RecipientCreate, db: Session = Depends(get_db)):
    return recipient_service.create_recipient(db,data)


@router.get("/{recipient_id}", response_model=RecipientResponse)
def get_recipient(recipient_id: int,db: Session = Depends(get_db)):
    return recipient_service.get_recipient(db,recipient_id)