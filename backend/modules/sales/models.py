from sqlalchemy import Column, String, Integer, ForeignKey, Float, Text, TIMESTAMP, Enum, Date
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import text
from database import Base
import enum

class SaleOrderState(str, enum.Enum):
    draft = "draft"
    sent = "sent"
    sale = "sale"
    cancel = "cancel"

class PaymentStatus(str, enum.Enum):
    unpaid = "unpaid"
    partial = "partial"
    paid = "paid"

class OrderType(str, enum.Enum):
    sale = "sale"
    return_order = "return"

class SalesOrder(Base):
    __tablename__ = "sales_orders"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, server_default="New") # SO001, etc.
    customer_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True) # Link to CRM Contact
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)  # Who created this order
    state = Column(String, default=SaleOrderState.draft)
    type = Column(String, default=OrderType.sale) # sale, return
    payment_status = Column(String, default=PaymentStatus.unpaid)  # Payment tracking
    invoice_status = Column(String, default="to_invoice") # to_invoice, invoiced
    due_date = Column(Date, nullable=True)  # Payment due date
    amount_paid = Column(Float, default=0.0)  # Amount already paid
    amount_total = Column(Float, default=0.0)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Relationships
    customer = relationship("CRMContact")
    creator = relationship("User", foreign_keys=[created_by])
    lines = relationship("SalesOrderLine", back_populates="order", cascade="all, delete-orphan")

class SalesOrderLine(Base):
    __tablename__ = "sales_order_lines"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    order_id = Column(UUID(as_uuid=True), ForeignKey("sales_orders.id"))
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"))
    description = Column(Text, nullable=True)
    quantity = Column(Float, default=1.0)
    price_unit = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    subtotal = Column(Float, default=0.0)

    # Relationships
    order = relationship("SalesOrder", back_populates="lines")
    product = relationship("Product")
