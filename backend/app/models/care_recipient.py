from datetime import datetime, timezone

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class CareRecipient(Base):

    __tablename__ = "care_recipients"
    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )
    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    timezone: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Asia/Kolkata"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    # Relationships
    family_members: Mapped[list["FamilyMember"]] = relationship(
        back_populates="care_recipient",
        cascade="all, delete-orphan"
    )
    care_tasks: Mapped[list["CareTask"]] = relationship(
        back_populates="care_recipient",
        cascade="all, delete-orphan"
    )