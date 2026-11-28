from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.Schemas.family_member import (FamilyMemberCreate,FamilyMemberResponse)
from app.services import family_service


router = APIRouter(prefix="/api/v1/family-members",tags=["Family Members"])

@router.post("", response_model=FamilyMemberResponse, status_code=status.HTTP_201_CREATED)

def create_family_member(data: FamilyMemberCreate,db: Session = Depends(get_db)):
    return family_service.create_family_member( db, data)


@router.get("",response_model=list[FamilyMemberResponse])
def list_family_members(recipient_id: int,db: Session = Depends(get_db)):
    return family_service.list_family_members( db,recipient_id)