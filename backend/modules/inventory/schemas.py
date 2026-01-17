from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class CategoryCreate(BaseModel):
    name: str
    parent_id: Optional[UUID] = None

class CategoryResponse(BaseModel):
    id: UUID
    name: str
    parent_id: Optional[UUID]

    class Config:
        from_attributes = True

class ProductCreate(BaseModel):
    name: str
    sku: Optional[str] = None
    barcode: Optional[str] = None
    category_id: Optional[UUID] = None
    type: str = "storable"
    sales_price: float = 0.0
    cost_price: float = 0.0

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    category_id: Optional[UUID] = None
    type: Optional[str] = None
    sales_price: Optional[float] = None
    cost_price: Optional[float] = None

class ProductResponse(BaseModel):
    id: UUID
    name: str
    sku: Optional[str]
    barcode: Optional[str]
    category_id: Optional[UUID]
    type: str
    sales_price: float
    cost_price: float
    quantity_on_hand: Optional[float] = 0.0
    created_at: datetime

    class Config:
        from_attributes = True

class WarehouseCreate(BaseModel):
    name: str
    code: str
    address: Optional[str] = None

class WarehouseResponse(BaseModel):
    id: UUID
    name: str
    code: str
    address: Optional[str]

    class Config:
        from_attributes = True

class StockMoveCreate(BaseModel):
    product_id: UUID
    warehouse_id: UUID
    quantity: float
    type: str # in, out
    reference: Optional[str] = None
