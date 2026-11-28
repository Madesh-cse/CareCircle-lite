from datetime import datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from fastapi import HTTPException, status
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session
from app.models.care_task import CareTask
from app.services.recipient_service import get_recipient


def get_today_dashboard(db: Session, recipient_id: int):
    # 1. Get care recipient
    recipient = get_recipient(db, recipient_id)
    try:
        recipient_tz = ZoneInfo(recipient.timezone)

    except ZoneInfoNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Invalid recipient timezone configuration"
        )
    now_utc = datetime.now(timezone.utc)
    local_now = now_utc.astimezone(recipient_tz)
    today = local_now.date()

    # 4. Calculate local day boundaries
    start_local = datetime.combine(today,time.min,tzinfo=recipient_tz)
    next_day_local = datetime.combine(today + timedelta(days=1),time.min,tzinfo=recipient_tz)
    # 5. Convert boundaries to UTC for database comparison
    start_utc = start_local.astimezone(timezone.utc)
    next_day_utc = next_day_local.astimezone(timezone.utc)
    tasks = (
        db.query(CareTask)
        .filter(
            CareTask.care_recipient_id == recipient_id,
            or_(
                # All pending tasks due before tomorrow
                and_(
                    CareTask.status == "pending",
                    CareTask.due_at < next_day_utc
                ),

                # Completed tasks scheduled for today
                and_(
                    CareTask.status == "completed",
                    CareTask.due_at >= start_utc,
                    CareTask.due_at < next_day_utc
                ),

                # Tasks completed today, even if scheduled earlier
                and_(
                    CareTask.status == "completed",
                    CareTask.completed_at >= start_utc,
                    CareTask.completed_at < next_day_utc
                )
            )
        )
        .order_by(CareTask.due_at.asc())
        .all()
    )

    # 7. Initialize dashboard groups
    overdue_tasks = []
    due_tasks = []
    done_tasks = []
    # 8. Group tasks
    for task in tasks:
        if task.status == "completed":
            done_tasks.append(task)
        elif task.status == "pending":
            due_at_utc = task.due_at.astimezone(timezone.utc)
            if due_at_utc < now_utc:
                overdue_tasks.append(task)
            else:
                due_tasks.append(task)

    # 9. Return dashboard response
    return {
        "recipient_id": recipient_id,
        "date": today,
        "timezone": recipient.timezone,
        "overdue": overdue_tasks,
        "due": due_tasks,
        "done": done_tasks
    }