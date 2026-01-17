from sqlalchemy import Column, String, ForeignKey, Text, TIMESTAMP, text, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from database import Base

class WebPage(Base):
    __tablename__ = "web_pages"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    slug = Column(String, nullable=False) # e.g. "home", "about-us"
    title = Column(String, nullable=False)
    is_published = Column(Boolean, default=False)
    content = Column(JSONB, nullable=True) # Storing blocks as JSON
    seo_title = Column(String, nullable=True)
    seo_description = Column(String, nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    updated_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"), onupdate=text("CURRENT_TIMESTAMP"))
