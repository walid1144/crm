from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud

router = APIRouter(tags=["Website"])

@router.get("/website/pages", response_model=List[schemas.WebPageResponse])
def read_pages(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_pages(db=db, tenant_id=current_user.tenant_id)

@router.post("/website/pages", response_model=schemas.WebPageResponse)
def create_page(page: schemas.WebPageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check if slug exists
    if crud.get_page_by_slug(db, current_user.tenant_id, page.slug):
        raise HTTPException(status_code=400, detail="Page with this slug already exists")
    return crud.create_page(db=db, tenant_id=current_user.tenant_id, page=page)

@router.put("/website/pages/{page_id}", response_model=schemas.WebPageResponse)
def update_page(page_id: str, page: schemas.WebPageUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_page(db=db, page_id=page_id, page_update=page)
