import json

from sqlalchemy.orm import Session

from app.services.dashboard_service import get_today_dashboard


def build_today_context(
    db: Session,
    recipient_id: int,
) -> str:

    dashboard = get_today_dashboard(db, recipient_id)

    def serialize_task(task):
        return {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "task_type": task.task_type,
            "status": task.status,
            "due_at": (
                task.due_at.isoformat()
                if task.due_at
                else None
            ),
            "assigned_to": (
                task.assigned_to.name
                if task.assigned_to
                else None
            ),
            "completed_by": (
                task.completed_by.name
                if task.completed_by
                else None
            ),
            "completed_at": (
                task.completed_at.isoformat()
                if task.completed_at
                else None
            ),
        }

    context = {
        "recipient_id": dashboard["recipient_id"],
        "date": dashboard["date"].isoformat(),
        "timezone": dashboard["timezone"],
        "overdue_tasks": [
            serialize_task(task)
            for task in dashboard["overdue"]
        ],
        "due_tasks": [
            serialize_task(task)
            for task in dashboard["due"]
        ],
        "completed_tasks": [
            serialize_task(task)
            for task in dashboard["done"]
        ],
    }

    return json.dumps(
        context,
        indent=2,
        ensure_ascii=False,
    )