from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from modules.auth.dependencies import get_current_user
from . import crud, schemas

router = APIRouter(prefix="/projects", tags=["projects"])

@router.get("/", response_model=List[schemas.ProjectResponse])
def read_projects(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_projects(db, current_user.tenant_id)

@router.post("/", response_model=schemas.ProjectResponse)
def create_project(project: schemas.ProjectCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_project(db, project, current_user.tenant_id)

@router.get("/{project_id}/stages", response_model=List[schemas.StageResponse])
def read_stages(project_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_project_stages(db, project_id, current_user.tenant_id)

@router.post("/stages", response_model=schemas.StageResponse)
def create_stage(stage: schemas.StageCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_project_stage(db, stage, current_user.tenant_id)

@router.get("/{project_id}/tasks", response_model=List[schemas.TaskResponse])
def read_tasks(project_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_tasks(db, project_id, current_user.tenant_id)

@router.post("/tasks", response_model=schemas.TaskResponse)
def create_task(task: schemas.TaskCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_task(db, task, current_user.tenant_id)

@router.put("/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(task_id: str, updates: schemas.TaskUpdate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_task(db, task_id, updates, current_user.tenant_id)
