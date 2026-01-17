from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID
from datetime import datetime, date

# --- Lines ---
class SalesOrderLineBase(BaseModel):
    product_id: UUID
    description: Optional[str] = None
    quantity: float = 1.0
    price_unit: float = 0.0
    discount: float = 0.0

class SalesOrderLineCreate(SalesOrderLineBase):
    pass

class SalesOrderLineResponse(SalesOrderLineBase):
    id: UUID
    discount: float
    subtotal: float
    
    class Config:
        from_attributes = True

# --- Orders ---
class SalesOrderBase(BaseModel):
    customer_id: Optional[UUID] = None
    due_date: Optional[date] = None
    type: Optional[str] = "sale"
    payment_status: Optional[str] = "unpaid"

class SalesOrderCreate(SalesOrderBase):
    lines: List[SalesOrderLineCreate] = []

class SalesOrderUpdate(BaseModel):
    customer_id: Optional[UUID] = None
    state: Optional[str] = None
    payment_status: Optional[str] = None
    due_date: Optional[date] = None
    amount_paid: Optional[float] = None

class SalesOrderResponse(SalesOrderBase):
    id: UUID
    name: str
    state: str
    type: str
    type: str
    payment_status: Optional[str] = "unpaid"
    invoice_status: Optional[str] = "to_invoice"
    due_date: Optional[date] = None
    amount_paid: Optional[float] = 0.0
    amount_total: float
    created_at: datetime
    created_by: Optional[UUID] = None
    creator_email: Optional[str] = None  # Will be populated separately
    lines: List[SalesOrderLineResponse] = []
    
    class Config:
        from_attributes = True

