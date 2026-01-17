from sqlalchemy import Column, String, ForeignKey, Integer, DECIMAL, TIMESTAMP, text, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from database import Base

class POSConfig(Base):
    __tablename__ = "pos_configs"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False) # e.g. "Main Shop"
    active = Column(Boolean, default=True)

class POSSession(Base):
    __tablename__ = "pos_sessions"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    config_id = Column(UUID(as_uuid=True), ForeignKey("pos_configs.id"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    start_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    stop_at = Column(TIMESTAMP, nullable=True)
    state = Column(String, default="opening_control") # opening_control, opened, closing_control, closed

class POSOrder(Base):
    __tablename__ = "pos_orders"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    session_id = Column(UUID(as_uuid=True), ForeignKey("pos_sessions.id"))
    name = Column(String, nullable=False) # Order Ref
    date_order = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    amount_total = Column(DECIMAL(10, 2), default=0.00)
    state = Column(String, default="draft") # draft, paid, done, invoiced

class POSOrderLine(Base):
    __tablename__ = "pos_order_lines"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    order_id = Column(UUID(as_uuid=True), ForeignKey("pos_orders.id"))
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"))
    qty = Column(DECIMAL(10, 2), default=1.00)
    price_unit = Column(DECIMAL(10, 2), default=0.00)
    price_subtotal = Column(DECIMAL(10, 2), default=0.00)
