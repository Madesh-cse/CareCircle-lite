
from datetime import datetime, timedelta, timezone


def create_test_recipient(client, name="Lakshmi Devi"):
    response = client.post(
        "/api/v1/recipients",
        json={"name": name, "timezone": "Asia/Kolkata"},
    )
    assert response.status_code == 201
    return response.json()


def create_test_family_member(client, recipient_id, email="ravi@example.com"):
    response = client.post(
        "/api/v1/family-members",
        json={
            "care_recipient_id": recipient_id,
            "name": "Ravi",
            "email": email,
        },
    )
    assert response.status_code == 201
    return response.json()


def create_test_task(
    client,
    recipient_id,
    assigned_to_id=None,
    title="Give morning medicine",
    due_at=None,
):
    if due_at is None:
        due_at = datetime.now(timezone.utc) + timedelta(hours=2)

    response = client.post(
        "/api/v1/tasks",
        json={
            "care_recipient_id": recipient_id,
            "assigned_to_id": assigned_to_id,
            "title": title,
            "description": "Give the prescribed medicine",
            "task_type": "medicine",
            "due_at": due_at.isoformat(),
        },
    )
    assert response.status_code == 201
    return response.json()


def test_create_task(client):
    recipient = create_test_recipient(client)
    member = create_test_family_member(client, recipient["id"])

    task = create_test_task(
        client,
        recipient["id"],
        assigned_to_id=member["id"],
    )

    assert task["id"] > 0
    assert task["care_recipient_id"] == recipient["id"]
    assert task["assigned_to_id"] == member["id"]
    assert task["title"] == "Give morning medicine"
    assert task["task_type"] == "medicine"
    assert task["status"] == "pending"
    assert task["completed_at"] is None


def test_create_task_rejects_timezone_naive_due_at(client):
    recipient = create_test_recipient(client)

    response = client.post(
        "/api/v1/tasks",
        json={
            "care_recipient_id": recipient["id"],
            "title": "Give medicine",
            "task_type": "medicine",
            "due_at": "2026-12-01T09:00:00",
        },
    )

    assert response.status_code == 422


def test_create_task_rejects_member_from_another_recipient(client):
    recipient_one = create_test_recipient(client, "Lakshmi Devi")
    recipient_two = create_test_recipient(client, "Raman")

    member = create_test_family_member(
        client,
        recipient_two["id"],
        "other@example.com",
    )

    response = client.post(
        "/api/v1/tasks",
        json={
            "care_recipient_id": recipient_one["id"],
            "assigned_to_id": member["id"],
            "title": "Give medicine",
            "task_type": "medicine",
            "due_at": (
                datetime.now(timezone.utc) + timedelta(hours=2)
            ).isoformat(),
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Assigned family member does not belong to this recipient"
    )


def test_list_tasks_by_recipient(client):
    recipient_one = create_test_recipient(client, "Lakshmi Devi")
    recipient_two = create_test_recipient(client, "Raman")

    create_test_task(client, recipient_one["id"], title="Medicine")
    create_test_task(client, recipient_one["id"], title="Doctor visit")
    create_test_task(client, recipient_two["id"], title="Check-in")

    response = client.get(
        f"/api/v1/tasks?recipient_id={recipient_one['id']}"
    )

    assert response.status_code == 200
    tasks = response.json()

    assert len(tasks) == 2
    assert all(
        task["care_recipient_id"] == recipient_one["id"]
        for task in tasks
    )


def test_get_task(client):
    recipient = create_test_recipient(client)
    task = create_test_task(client, recipient["id"])

    response = client.get(f"/api/v1/tasks/{task['id']}")

    assert response.status_code == 200
    assert response.json()["id"] == task["id"]


def test_get_nonexistent_task_returns_404(client):
    response = client.get("/api/v1/tasks/99999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Care task not found"


def test_update_task_title(client):
    recipient = create_test_recipient(client)
    task = create_test_task(client, recipient["id"])

    response = client.patch(
        f"/api/v1/tasks/{task['id']}",
        json={"title": "Give evening medicine"},
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Give evening medicine"


def test_complete_task(client):
    recipient = create_test_recipient(client)
    member = create_test_family_member(client, recipient["id"])
    task = create_test_task(client, recipient["id"])

    response = client.patch(
        f"/api/v1/tasks/{task['id']}/complete",
        json={"completed_by_id": member["id"]},
    )

    assert response.status_code == 200
    completed_task = response.json()

    assert completed_task["status"] == "completed"
    assert completed_task["completed_by_id"] == member["id"]
    assert completed_task["completed_at"] is not None


def test_cannot_complete_task_twice(client):
    recipient = create_test_recipient(client)
    member = create_test_family_member(client, recipient["id"])
    task = create_test_task(client, recipient["id"])

    first_response = client.patch(
        f"/api/v1/tasks/{task['id']}/complete",
        json={"completed_by_id": member["id"]},
    )
    assert first_response.status_code == 200

    second_response = client.patch(
        f"/api/v1/tasks/{task['id']}/complete",
        json={"completed_by_id": member["id"]},
    )

    assert second_response.status_code == 409
    assert second_response.json()["detail"] == (
        "Task has already been completed"
    )


def test_complete_task_rejects_member_from_another_recipient(client):
    recipient_one = create_test_recipient(client, "Lakshmi Devi")
    recipient_two = create_test_recipient(client, "Raman")

    member = create_test_family_member(
        client,
        recipient_two["id"],
        "other@example.com",
    )
    task = create_test_task(client, recipient_one["id"])

    response = client.patch(
        f"/api/v1/tasks/{task['id']}/complete",
        json={"completed_by_id": member["id"]},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Assigned family member does not belong to this recipient"
    )
