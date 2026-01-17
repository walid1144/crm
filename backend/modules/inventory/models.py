from sqlalchemy import Column, String, ForeignKey, Integer, DECIMAL, TIMESTAMP, text, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from database import Base
import enum

class ProductType(str, enum.Enum):
    consumable = "consumable"
    service = "service"
    storable = "storable"

class ProductCategory(Base):
    __tablename__ = "product_categories"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("product_categories.id"), nullable=True)

class Product(Base):
    __tablename__ = "products"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)
    sku = Column(String, nullable=True)
    barcode = Column(String, nullable=True)
    category_id = Column(UUID(as_uuid=True), ForeignKey("product_categories.id"), nullable=True)
    type = Column(String, default="storable") # storable, service, consumable
    sales_price = Column(DECIMAL(10, 2), default=0.00)
    cost_price = Column(DECIMAL(10, 2), default=0.00)
    quantity_on_hand = Column(DECIMAL(10, 2), default=0.00)
    # PRD: Product enhancements
    tax_rate = Column(DECIMAL(5, 2), default=0.00)  # Tax rate percentage
    create_project = Column(Boolean, default=False)  # Auto-create project for service products
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class Warehouse(Base):
    __tablename__ = "warehouses"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)
    code = Column(String, nullable=False)
    address = Column(String, nullable=True)
    account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)
    

class StockMove(Base):
    __tablename__ = "stock_moves"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"))
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"))
    quantity = Column(DECIMAL(10, 2), nullable=False)
    type = Column(String) # in, out, adjustment
    reference = Column(String, nullable=True) # PO#123, SO#456
    date = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
