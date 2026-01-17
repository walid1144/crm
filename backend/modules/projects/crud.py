from sqlalchemy.orm import Session
from .models import Project, ProjectStage, Task
from .schemas import ProjectCreate, StageCreate, TaskCreate, TaskUpdate

def get_projects(db: Session, tenant_id: str):
    return db.query(Project).filter(Project.tenant_id == tenant_id).all()

def create_project(db: Session, project: ProjectCreate, tenant_id: str):
    db_project = Project(**project.dict(), tenant_id=tenant_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

def get_project_stages(db: Session, project_id: str, tenant_id: str):
    return db.query(ProjectStage).filter(ProjectStage.project_id == project_id, ProjectStage.tenant_id == tenant_id).order_by(ProjectStage.sequence).all()

def create_project_stage(db: Session, stage: StageCreate, tenant_id: str):
    db_stage = ProjectStage(**stage.dict(), tenant_id=tenant_id)
    db.add(db_stage)
    db.commit()
    db.refresh(db_stage)
    return db_stage

def get_tasks(db: Session, project_id: str, tenant_id: str):
    return db.query(Task).filter(Task.project_id == project_id, Task.tenant_id == tenant_id).all()

def create_task(db: Session, task: TaskCreate, tenant_id: str):
    db_task = Task(**task.dict(), tenant_id=tenant_id)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: str, updates: TaskUpdate, tenant_id: str):
    db_task = db.query(Task).filter(Task.id == task_id, Task.tenant_id == tenant_id).first()
    if db_task:
        update_data = updates.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_task, key, value)
        db.commit()
        db.refresh(db_task)
    return db_task
