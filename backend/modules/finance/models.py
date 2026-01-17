from sqlalchemy import Column, String, ForeignKey, Text, TIMESTAMP, text, Boolean, DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from database import Base

class ERPTransaction(Base):
    __tablename__ = "erp_transactions"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    amount = Column(DECIMAL(10, 2))
    type = Column(String)
    description = Column(Text)
    date = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class Invoice(Base):
    __tablename__ = "invoices"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"))
    status = Column(String, default="draft") # draft, sent, paid, void
    total_amount = Column(DECIMAL(10, 2), default=0.00)
    amount_residual = Column(DECIMAL(10, 2), default=0.00) # Amount due
    subtotal = Column(DECIMAL(10, 2), default=0.00)
    tax_amount = Column(DECIMAL(10, 2), default=0.00)
    apply_tax = Column(Boolean, default=False)
    tax_rate = Column(DECIMAL(5, 2), default=14.00)
    apply_discount_notice = Column(Boolean, default=False)
    discount_notice_rate = Column(DECIMAL(5, 2), default=1.00)
    due_date = Column(TIMESTAMP, nullable=True)
    notes = Column(Text, nullable=True)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True) # For vendor bills to debit correct warehouse account
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # E-Invoicing (ETA/Manzooma) - Future proofing
    eta_uuid = Column(String(100), nullable=True)  # UUID from Tax Authority
    eta_status = Column(String(20), default="pending")  # pending, submitted, valid, invalid
    exchange_rate = Column(DECIMAL(10, 6), default=1.0)  # For multi-currency reporting
    
    items = relationship("InvoiceItem", back_populates="invoice")

class InvoiceItem(Base):
    __tablename__ = "invoice_items"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    invoice_id = Column(UUID(as_uuid=True), ForeignKey("invoices.id", ondelete="CASCADE"))
    invoice = relationship("Invoice", back_populates="items")
    product_code = Column(String, nullable=True)
    description = Column(String)
    quantity = Column(DECIMAL(10, 2), default=1.0)
    unit_price = Column(DECIMAL(10, 2), default=0.00)
    discount_percentage = Column(DECIMAL(5, 2), default=0.00)
    amount = Column(DECIMAL(10, 2), default=0.00)
