
from datetime import datetime, timedelta, timezone

from tests.test_tasks import (
    create_test_recipient,
    create_test_family_member,
    create_test_task,
)


def test_today_dashboard_returns_overdue_task(client):
    recipient = create_test_recipient(client)

    overdue_time = datetime.now(timezone.utc) - timedelta(hours=2)

    create_test_task(
        client,
        recipient["id"],
        title="Overdue medicine",
        due_at=overdue_time,
    )

    response = client.get(
        f"/api/v1/tasks/today?recipient_id={recipient['id']}"
    )

    assert response.status_code == 200
    dashboard = response.json()

    assert dashboard["recipient_id"] == recipient["id"]
    assert dashboard["timezone"] == "Asia/Kolkata"
    assert len(dashboard["overdue"]) == 1
    assert dashboard["overdue"][0]["title"] == "Overdue medicine"


def test_today_dashboard_includes_task_completed_today(client):
    recipient = create_test_recipient(client)
    member = create_test_family_member(client, recipient["id"])

    # The task was scheduled earlier, but is completed today.
    task = create_test_task(
        client,
        recipient["id"],
        title="Completed medicine",
        due_at=datetime.now(timezone.utc) - timedelta(days=1),
    )

    complete_response = client.patch(
        f"/api/v1/tasks/{task['id']}/complete",
        json={"completed_by_id": member["id"]},
    )
    assert complete_response.status_code == 200

    response = client.get(
        f"/api/v1/tasks/today?recipient_id={recipient['id']}"
    )

    assert response.status_code == 200
    dashboard = response.json()

    assert any(
        item["id"] == task["id"]
        for item in dashboard["done"]
    )


def test_today_dashboard_rejects_nonexistent_recipient(client):
    response = client.get("/api/v1/tasks/today?recipient_id=99999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Care recipient not found"
