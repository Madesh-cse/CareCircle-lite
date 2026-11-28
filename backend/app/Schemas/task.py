from datetime import datetime
from enum import Enum
from pydantic import (BaseModel,ConfigDict,Field,field_validator)
from datetime import date


class TaskType(str, Enum):
    MEDICINE = "medicine"
    APPOINTMENT = "appointment"
    CHECK_IN = "check_in"


class TaskStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"


class TaskCreate(BaseModel):
    care_recipient_id: int = Field(gt=0)
    assigned_to_id: int | None = Field(default=None,gt=0)
    title: str = Field(min_length=2,max_length=200)
    description: str | None = None
    task_type: TaskType
    due_at: datetime

    @field_validator("due_at")
    @classmethod
    def validate_due_at(cls, value):
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError(
                "due_at must include timezone information"
            )
        return value


class TaskUpdate(BaseModel):
    assigned_to_id: int | None = Field(default=None,gt=0)
    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=200
    )
    description: str | None = None
    task_type: TaskType | None = None
    due_at: datetime | None = None

    @field_validator("due_at")
    @classmethod
    def validate_due_at(cls, value):
        if value is not None:
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError(
                    "due_at must include timezone information"
                )
        return value


class TaskComplete(BaseModel):
    completed_by_id: int = Field(gt=0)


class TaskResponse(BaseModel):
    id: int
    care_recipient_id: int
    assigned_to_id: int | None
    completed_by_id: int | None
    title: str
    description: str | None
    task_type: TaskType
    status: TaskStatus
    due_at: datetime
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(
        from_attributes=True
    )

class TodayDashboardResponse(BaseModel):
    recipient_id: int
    date: date
    timezone: str
    overdue: list[TaskResponse]
    due: list[TaskResponse]
    done: list[TaskResponse]