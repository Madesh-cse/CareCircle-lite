from pydantic import BaseModel, Field


class AssistantAskRequest(BaseModel):
    recipient_id: int = Field(gt=0)
    question: str = Field(min_length=3, max_length=1000)