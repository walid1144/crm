from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class InvoiceItemCreate(BaseModel):
    product_code: Optional[str] = None
    description: str
    quantity: float
    unit_price: float
    discount_percentage: float = 0.0

class InvoiceCreate(BaseModel):
    contact_id: UUID
    type: str = "out_invoice"
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    apply_tax: bool = False
    tax_rate: float = 14.0
    apply_discount_notice: bool = False
    discount_notice_rate: float = 1.0
    warehouse_id: Optional[UUID] = None
    items: List[InvoiceItemCreate]

class InvoiceItemResponse(BaseModel):
    id: UUID
    product_code: Optional[str]
    description: str
    quantity: float
    unit_price: float
    discount_percentage: float
    amount: float
    
    class Config:
        orm_mode = True

class InvoiceResponse(BaseModel):
    id: UUID
    contact_id: UUID
    status: str
    subtotal: float
    tax_amount: float
    total_amount: float
    amount_residual: Optional[float] = None
    apply_tax: bool
    tax_rate: float
    apply_discount_notice: bool
    discount_notice_rate: float
    due_date: Optional[datetime]
    notes: Optional[str]
    warehouse_id: Optional[UUID] = None
    created_at: datetime
    items: List[InvoiceItemResponse] = []

    class Config:
        orm_mode = True

class TransactionCreate(BaseModel):
    amount: float
    type: str
    description: str

class TransactionResponse(BaseModel):
    id: UUID
    amount: float
    type: str
    description: str
    date: datetime

    class Config:
        orm_mode = True
