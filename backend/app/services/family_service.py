from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.family_member import FamilyMember
from app.Schemas.family_member import FamilyMemberCreate
from app.services.recipient_service import get_recipient


def create_family_member(db: Session,data: FamilyMemberCreate):
    get_recipient(db, data.care_recipient_id)
    member = FamilyMember(care_recipient_id=data.care_recipient_id,name=data.name,email=str(data.email))
    db.add(member)
    try:
        db.commit()
        db.refresh(member)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to create family member. Email may already exist."
        )
    return member


def list_family_members(db: Session,recipient_id: int):
    get_recipient(db, recipient_id)
    return (
        db.query(FamilyMember)
        .filter(FamilyMember.care_recipient_id == recipient_id)
        .order_by(FamilyMember.id)
        .all()
    )