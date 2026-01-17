from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from modules.auth.dependencies import get_current_user
from . import crud, schemas

router = APIRouter(prefix="/purchase", tags=["Purchase"])

@router.get("/orders", response_model=List[schemas.PurchaseOrderResponse])
def read_orders(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_orders(db, current_user.tenant_id)

@router.get("/orders/{order_id}", response_model=schemas.PurchaseOrderResponse)
def read_order(order_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    order = crud.get_order(db, order_id, current_user.tenant_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.post("/orders", response_model=schemas.PurchaseOrderResponse)
def create_order(order: schemas.PurchaseOrderCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_order(db, order, current_user.tenant_id)

@router.put("/orders/{order_id}/confirm", response_model=schemas.PurchaseOrderResponse)
def confirm_order(order_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_order_state(db, order_id, "purchase", current_user.tenant_id)
