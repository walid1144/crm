from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud

router = APIRouter(tags=["POS"])

@router.get("/pos/configs", response_model=List[schemas.POSConfigResponse])
def read_configs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_configs(db=db, tenant_id=current_user.tenant_id)

@router.post("/pos/configs", response_model=schemas.POSConfigResponse)
def create_config(config: schemas.POSConfigCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_config(db=db, tenant_id=current_user.tenant_id, config=config)

@router.post("/pos/sessions", response_model=schemas.POSSessionResponse)
def open_session(session: schemas.POSSessionCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check if user already has open session
    existing = crud.get_open_session(db, current_user.tenant_id, current_user.id)
    if existing:
        return existing
    return crud.create_session(db=db, tenant_id=current_user.tenant_id, user_id=current_user.id, session=session)

@router.post("/pos/orders", response_model=schemas.POSOrderResponse)
def create_order(order: schemas.POSOrderCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_order(db=db, tenant_id=current_user.tenant_id, order_data=order)
