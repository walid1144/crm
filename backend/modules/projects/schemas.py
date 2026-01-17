from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from threading import Timer

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectResponse(ProjectBase):
    id: UUID
    tenant_id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True

class StageBase(BaseModel):
    name: str
    sequence: int = 0

class StageCreate(StageBase):
    project_id: UUID

class StageResponse(StageBase):
    id: UUID
    project_id: UUID
    
    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    assigned_to: Optional[UUID] = None
    deadline: Optional[datetime] = None

class TaskCreate(TaskBase):
    project_id: UUID
    stage_id: UUID

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    stage_id: Optional[UUID] = None
    assigned_to: Optional[UUID] = None
    deadline: Optional[datetime] = None

class TaskResponse(TaskBase):
    id: UUID
    project_id: UUID
    stage_id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True
