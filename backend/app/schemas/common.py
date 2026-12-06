from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    version: int
    is_deleted: bool
