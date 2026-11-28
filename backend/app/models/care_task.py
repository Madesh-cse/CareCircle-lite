from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text
)

from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base


class CareTask(Base):
    __tablename__ = "care_tasks"
    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'completed')",
            name="ck_care_task_status"
        ),
        CheckConstraint(
            "task_type IN ('medicine', 'appointment', 'check_in')",
            name="ck_care_task_type"
        ),
        Index(
            "ix_care_tasks_recipient_due",
            "care_recipient_id",
            "due_at"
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
    assigned_to_id: Mapped[int | None] = mapped_column(
        ForeignKey("family_members.id", ondelete="SET NULL"),
        nullable=True
    )
    completed_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("family_members.id", ondelete="SET NULL"),
        nullable=True
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
    task_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )
    due_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending"
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    # Relationships
    care_recipient: Mapped["CareRecipient"] = relationship(
        back_populates="care_tasks"
    )

    assigned_to: Mapped["FamilyMember | None"] = relationship(
        back_populates="assigned_tasks",
        foreign_keys=[assigned_to_id]
    )

    completed_by: Mapped["FamilyMember | None"] = relationship(
        back_populates="completed_tasks",
        foreign_keys=[completed_by_id]
    )