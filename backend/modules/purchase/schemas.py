from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID
from datetime import datetime

# --- Lines ---
class PurchaseOrderLineBase(BaseModel):
    product_id: UUID
    description: Optional[str] = None
    quantity: float = 1.0
    price_unit: float = 0.0

class PurchaseOrderLineCreate(PurchaseOrderLineBase):
    pass

class PurchaseOrderLineResponse(PurchaseOrderLineBase):
    id: UUID
    subtotal: float
    
    class Config:
        from_attributes = True

# --- Orders ---
class PurchaseOrderBase(BaseModel):
    vendor_id: Optional[UUID] = None

class PurchaseOrderCreate(PurchaseOrderBase):
    lines: List[PurchaseOrderLineCreate] = []

class PurchaseOrderUpdate(BaseModel):
    vendor_id: Optional[UUID] = None
    state: Optional[str] = None

class PurchaseOrderResponse(PurchaseOrderBase):
    id: UUID
    name: str
    state: str
    amount_total: float
    created_at: datetime
    lines: List[PurchaseOrderLineResponse] = []
    
    class Config:
        from_attributes = True
