from pydantic import BaseModel
from typing import Optional, Dict
from uuid import UUID

class TenantResponse(BaseModel):
    id: UUID
    name: str
    plan: str
    logo_url: Optional[str]
    brand_color: Optional[str]

    class Config:
        orm_mode = True

class TenantCreate(BaseModel):
    name: str
    plan: str = "basic"

class UserCreate(BaseModel):
    email: str
    password: str
    role: str = "admin"

class UserResponse(BaseModel):
    id: UUID
    email: str
    role: str
    is_admin: Optional[bool] = False
    permissions: Optional[Dict[str, bool]] = None

    class Config:
        orm_mode = True

class UserRegister(BaseModel):
    tenant_id: UUID
    email: str
    password: str

class UserPermissionsUpdate(BaseModel):
    is_admin: Optional[bool] = None
    permissions: Optional[Dict[str, bool]] = None

