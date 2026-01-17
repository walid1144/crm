from sqlalchemy import Column, String, Integer, ForeignKey, Float, Text, TIMESTAMP, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import text
from database import Base
import enum

class PurchaseOrderState(str, enum.Enum):
    draft = "draft"
    sent = "sent"
    purchase = "purchase"
    cancel = "cancel"

class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, server_default="New") # PO001, etc.
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True) # Link to CRM Contact (Vendor)
    state = Column(String, default=PurchaseOrderState.draft)
    amount_total = Column(Float, default=0.0)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Link to Vendor Bill (AccountMove)
    bill_id = Column(UUID(as_uuid=True), ForeignKey("account_move.id"), nullable=True)
    
    # Relationships
    vendor = relationship("CRMContact")
    lines = relationship("PurchaseOrderLine", back_populates="order", cascade="all, delete-orphan")

class PurchaseOrderLine(Base):
    __tablename__ = "purchase_order_lines"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    order_id = Column(UUID(as_uuid=True), ForeignKey("purchase_orders.id"))
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"))
    description = Column(Text, nullable=True)
    quantity = Column(Float, default=1.0)
    price_unit = Column(Float, default=0.0)
    subtotal = Column(Float, default=0.0)

    # Relationships
    order = relationship("PurchaseOrder", back_populates="lines")
    product = relationship("Product")
