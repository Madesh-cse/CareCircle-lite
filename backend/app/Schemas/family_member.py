from datetime import datetime
from pydantic import (BaseModel,ConfigDict,EmailStr,Field)


class FamilyMemberCreate(BaseModel):
    care_recipient_id: int = Field(gt=0)
    name: str = Field(min_length=2,max_length=100)
    email: EmailStr


class FamilyMemberResponse(BaseModel):
    id: int
    care_recipient_id: int
    name: str
    email: EmailStr
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)