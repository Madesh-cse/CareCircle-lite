from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    String,
    UniqueConstraint
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class FamilyMember(Base):

    __tablename__ = "family_members"

    __table_args__ = (
        UniqueConstraint(
            "care_recipient_id",
            "email",
            name="uq_family_member_recipient_email"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    care_recipient_id: Mapped[int] = mapped_column(
        ForeignKey("care_recipients.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationship with CareRecipient
    care_recipient: Mapped["CareRecipient"] = relationship(
        back_populates="family_members"
    )

    # Tasks assigned to this member
    assigned_tasks: Mapped[list["CareTask"]] = relationship(
        back_populates="assigned_to",
        foreign_keys="CareTask.assigned_to_id"
    )

    # Tasks completed by this member
    completed_tasks: Mapped[list["CareTask"]] = relationship(
        back_populates="completed_by",
        foreign_keys="CareTask.completed_by_id"
    )