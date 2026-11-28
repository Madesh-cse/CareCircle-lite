
import json

from app.models.ai_interaction import AIInteraction
from app.routers import assistant as assistant_router

from tests.test_tasks import create_test_recipient


def parse_sse_events(response_text):
    """Convert the endpoint's SSE response into event/data dictionaries."""
    events = []

    for block in response_text.strip().split("\n\n"):
        if not block.strip():
            continue

        event_name = None
        event_data = None

        for line in block.splitlines():
            if line.startswith("event: "):
                event_name = line.removeprefix("event: ")
            elif line.startswith("data: "):
                event_data = json.loads(line.removeprefix("data: "))

        if event_name:
            events.append({
                "event": event_name,
                "data": event_data,
            })

    return events


def test_assistant_streams_tokens_and_logs_interaction(
    client,
    db_session,
    monkeypatch,
):
    recipient = create_test_recipient(client)

    monkeypatch.setattr(
        assistant_router.settings,
        "OPENAI_API_KEY",
        "test-api-key",
    )

    def fake_stream_ai_response(question, context):
        assert question == "What tasks are due today?"
        assert str(recipient["id"]) in context

        yield "You have "
        yield "one task due today."

    monkeypatch.setattr(
        assistant_router,
        "stream_ai_response",
        fake_stream_ai_response,
    )

    response = client.post(
        "/api/v1/assistant/ask",
        json={
            "recipient_id": recipient["id"],
            "question": "What tasks are due today?",
        },
    )

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")

    events = parse_sse_events(response.text)

    assert [event["event"] for event in events] == [
        "token",
        "token",
        "done",
    ]

    assert events[0]["data"]["content"] == "You have "
    assert events[1]["data"]["content"] == "one task due today."
    assert events[2]["data"]["latency_ms"] >= 0

    interaction = (
        db_session.query(AIInteraction)
        .filter_by(care_recipient_id=recipient["id"])
        .one()
    )

    assert interaction.question == "What tasks are due today?"
    assert interaction.answer == "You have one task due today."
    assert interaction.latency_ms >= 0
    assert str(recipient["id"]) in interaction.context


def test_assistant_returns_503_when_api_key_is_missing(
    client,
    monkeypatch,
):
    monkeypatch.setattr(
        assistant_router.settings,
        "OPENAI_API_KEY",
        None,
    )

    response = client.post(
        "/api/v1/assistant/ask",
        json={
            "recipient_id": 1,
            "question": "What tasks are due today?",
        },
    )

    assert response.status_code == 503
    assert response.json()["detail"] == (
        "OpenAI API key is not configured"
    )


def test_assistant_rejects_invalid_question(client):
    response = client.post(
        "/api/v1/assistant/ask",
        json={
            "recipient_id": 1,
            "question": "Hi",
        },
    )

    assert response.status_code == 422


def test_assistant_stream_error_returns_error_event(
    client,
    db_session,
    monkeypatch,
):
    recipient = create_test_recipient(client)

    monkeypatch.setattr(
        assistant_router.settings,
        "OPENAI_API_KEY",
        "test-api-key",
    )

    def failing_stream(question, context):
        yield "I found "
        raise RuntimeError("Simulated OpenAI failure")

    monkeypatch.setattr(
        assistant_router,
        "stream_ai_response",
        failing_stream,
    )

    response = client.post(
        "/api/v1/assistant/ask",
        json={
            "recipient_id": recipient["id"],
            "question": "What tasks are due today?",
        },
    )

    assert response.status_code == 200

    events = parse_sse_events(response.text)

    assert [event["event"] for event in events] == [
        "token",
        "error",
    ]

    assert events[0]["data"]["content"] == "I found "
    assert events[1]["data"]["message"] == (
        "The assistant could not generate a response."
    )

    # Your endpoint saves partial output when streaming fails
    # after at least one token has been received.
    interaction = (
        db_session.query(AIInteraction)
        .filter_by(care_recipient_id=recipient["id"])
        .one()
    )

    assert interaction.answer == "I found "
