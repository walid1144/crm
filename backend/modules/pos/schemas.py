from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class POSConfigCreate(BaseModel):
    name: str

class POSConfigResponse(BaseModel):
    id: UUID
    name: str
    active: bool

    class Config:
        orm_mode = True

class POSSessionCreate(BaseModel):
    config_id: UUID

class POSSessionResponse(BaseModel):
    id: UUID
    config_id: UUID
    user_id: UUID
    start_at: datetime
    stop_at: Optional[datetime]
    state: str

    class Config:
        orm_mode = True

class POSOrderLineCreate(BaseModel):
    product_id: UUID
    qty: float
    price_unit: float

class POSOrderCreate(BaseModel):
    session_id: UUID
    lines: List[POSOrderLineCreate]
    amount_total: float

class POSOrderResponse(BaseModel):
    id: UUID
    name: str
    amount_total: float
    state: str
    date_order: datetime

    class Config:
        orm_mode = True
