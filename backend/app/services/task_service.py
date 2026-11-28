from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.care_task import CareTask
from app.models.family_member import FamilyMember
from app.Schemas.task import TaskCreate, TaskUpdate
from app.services.recipient_service import get_recipient


def validate_assigned_member(db: Session, recipient_id: int,member_id: int | None):
    if member_id is None:
        return
    member = db.get(FamilyMember, member_id)
    if (not member or member.care_recipient_id != recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assigned family member does not belong to this recipient"
        )


def create_task( db: Session,data: TaskCreate):
    get_recipient(db, data.care_recipient_id)
    validate_assigned_member(db,data.care_recipient_id,data.assigned_to_id)
    task = CareTask(
        care_recipient_id=data.care_recipient_id,
        assigned_to_id=data.assigned_to_id,
        title=data.title,
        description=data.description,
        task_type=data.task_type.value,
        due_at=data.due_at,
        status="pending"
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def list_tasks(db: Session,recipient_id: int | None = None):
    query = db.query(CareTask)
    if recipient_id is not None:
        query = query.filter( CareTask.care_recipient_id == recipient_id)
    return query.order_by(CareTask.due_at).all()


def get_task(db: Session,task_id: int):
    task = db.get(CareTask, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Care task not found"
        )
    return task


def update_task(db: Session,task_id: int,data: TaskUpdate):
    task = get_task(db, task_id)
    update_data = data.model_dump(exclude_unset=True)
    if "assigned_to_id" in update_data:
        validate_assigned_member(
            db,
            task.care_recipient_id,
            update_data["assigned_to_id"]
        )

    if "due_at" in update_data and update_data["due_at"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="due_at cannot be null"
        )
    if "title" in update_data and update_data["title"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="title cannot be null"
        )
    if "task_type" in update_data and update_data["task_type"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="task_type cannot be null"
        )
    if "task_type" in update_data:
        update_data["task_type"] = update_data["task_type"].value

    for field, value in update_data.items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


def complete_task(db: Session,task_id: int,completed_by_id: int):
    task = get_task(db, task_id)
    if task.status == "completed":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Task has already been completed"
        )
    validate_assigned_member(db,task.care_recipient_id,completed_by_id)
    task.status = "completed"
    task.completed_by_id = completed_by_id
    task.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(task)

    return task