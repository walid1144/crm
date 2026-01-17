from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from modules.auth.dependencies import get_current_user
from . import crud, schemas
from modules.finance import accounting_schemas

router = APIRouter(prefix="/sales", tags=["Sales"])

@router.get("/orders", response_model=List[schemas.SalesOrderResponse])
def read_orders(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_orders(db, current_user.tenant_id)

@router.get("/orders/{order_id}", response_model=schemas.SalesOrderResponse)
def read_order(order_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    order = crud.get_order(db, order_id, current_user.tenant_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.post("/orders", response_model=schemas.SalesOrderResponse)
def create_order(order: schemas.SalesOrderCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_order(db, order, current_user.tenant_id, current_user.id)

@router.put("/orders/{order_id}/confirm", response_model=schemas.SalesOrderResponse)
def confirm_order(order_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_order_state(db, order_id, "sale", current_user.tenant_id)

@router.put("/orders/{order_id}", response_model=schemas.SalesOrderResponse)
def update_order(order_id: str, updates: schemas.SalesOrderUpdate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_order(db, order_id, updates, current_user.tenant_id)

@router.post("/orders/{order_id}/create-invoice", response_model=accounting_schemas.MoveResponse)
def create_invoice(order_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return crud.create_invoice_from_order(db, order_id, current_user.tenant_id, current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
