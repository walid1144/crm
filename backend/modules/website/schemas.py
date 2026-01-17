from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime

class WebPageCreate(BaseModel):
    slug: str
    title: str
    content: Optional[List[Dict[str, Any]]] = [] # List of blocks
    is_published: bool = False
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None

class WebPageUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[List[Dict[str, Any]]] = None
    is_published: Optional[bool] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None

class WebPageResponse(BaseModel):
    id: UUID
    slug: str
    title: str
    content: Optional[List[Dict[str, Any]]]
    is_published: bool
    seo_title: Optional[str]
    seo_description: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
