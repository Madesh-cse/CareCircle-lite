from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RecipientCreate(BaseModel):
    name: str = Field(min_length=2,max_length=100)
    timezone: str = Field(default="Asia/Kolkata",max_length=50)

class RecipientResponse(BaseModel):
    id: int
    name: str
    timezone: str
    created_at: datetime
    model_config = ConfigDict( from_attributes=True)