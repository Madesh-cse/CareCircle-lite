
import json
import time
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.connection import get_db
from app.models.ai_interaction import AIInteraction
from app.Schemas.assistant import AssistantAskRequest
from app.services.assistant_service import build_today_context
from app.services.llm_service import stream_ai_response


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/assistant",tags=["AI Assistant"],)

def sse_event(event: str, data: dict) -> str:
    """Format a Server-Sent Event."""
    return (
        f"event: {event}\n"
        f"data: {json.dumps(data, ensure_ascii=False)}\n\n"
    )


@router.post("/ask")
def ask_assistant(payload: AssistantAskRequest,db: Session = Depends(get_db),):
    if not settings.OPENAI_API_KEY:
        raise HTTPException(status_code=503,detail="OpenAI API key is not configured",)
    try:
        context = build_today_context(db=db,recipient_id=payload.recipient_id,)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Failed to build today's care context")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve today's care information",
        ) from exc

    # 3. Generate and stream the assistant response
    def generate_events():
        start_time = time.perf_counter()
        answer_parts = []
        try:
            for token in stream_ai_response(question=payload.question,context=context,):
                answer_parts.append(token)

                yield sse_event(
                    "token",
                    {"content": token},
                )

        except Exception:
            db.rollback()
            logger.exception(
                "OpenAI streaming failed"
            )
            try:
                if answer_parts:
                    latency_ms = int(
                        (time.perf_counter() - start_time) * 1000
                    )
                    interaction = AIInteraction(
                        care_recipient_id=payload.recipient_id,
                        question=payload.question,
                        context=context,
                        answer="".join(answer_parts),
                        latency_ms=latency_ms,
                    )
                    db.add(interaction)
                    db.commit()
            except Exception:
                db.rollback()
                logger.exception("Failed to save partial AI interaction")

            yield sse_event(
                "error",
                {
                    "message": "The assistant could not generate a response."
                },
            )
            return
        #Calculate response latency
        latency_ms = int(
            (time.perf_counter() - start_time) * 1000
        )
        #  Save successful interaction
        try:
            interaction = AIInteraction(
                care_recipient_id=payload.recipient_id,
                question=payload.question,
                context=context,
                answer="".join(answer_parts),
                latency_ms=latency_ms,
            )
            db.add(interaction)
            db.commit()
        except Exception:
            db.rollback()
            logger.exception("Failed to save AI interaction in PostgreSQL")
            yield sse_event(
                "error",
                {
                    "message": "Response generated, but interaction logging failed."
                },
            )
            return
        # 6. Notify client that streaming is complete
        yield sse_event(
            "done",
            {"latency_ms": latency_ms},
        )
    return StreamingResponse(
        generate_events(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
