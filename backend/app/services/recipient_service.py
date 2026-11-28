from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.care_recipient import CareRecipient
from app.Schemas.recipient import RecipientCreate


def create_recipient(db: Session,data: RecipientCreate):
    recipient = CareRecipient(name=data.name,timezone=data.timezone)
    db.add(recipient)
    db.commit()
    db.refresh(recipient)
    return recipient


def get_recipient(db: Session,recipient_id: int):
    recipient = db.get(CareRecipient, recipient_id)
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Care recipient not found"
        )

    return recipient