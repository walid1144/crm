from sqlalchemy import Column, String, TIMESTAMP, text, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from database import Base

class Tenant(Base):
    __tablename__ = "tenants"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    name = Column(String, nullable=False)
    plan = Column(String, default="basic")
    logo_url = Column(String, nullable=True)
    brand_color = Column(String, default="#2563eb") # Default blue
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    email = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="admin")
    is_admin = Column(Boolean, default=False)  # True for admin users who can manage permissions
    # Permissions for each section (null means use defaults based on is_admin)
    permissions = Column(JSONB, default={
        "crm": True,
        "sales": True,
        "purchase": True,
        "inventory": True,
        "projects": True,
        "hr": True,
        "pos": True,
        "reporting": True,
        "settings": True
    })

