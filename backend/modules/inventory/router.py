from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud

router = APIRouter(tags=["Inventory"])

@router.get("/inventory/products", response_model=List[schemas.ProductResponse])
def read_products(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_products(db=db, tenant_id=current_user.tenant_id)

@router.post("/inventory/products", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_product(db=db, tenant_id=current_user.tenant_id, product=product)

@router.put("/inventory/products/{product_id}", response_model=schemas.ProductResponse)
def update_product(product_id: str, product: schemas.ProductUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_product(db=db, tenant_id=current_user.tenant_id, product_id=product_id, product_update=product)

@router.get("/inventory/warehouses", response_model=List[schemas.WarehouseResponse])
def read_warehouses(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_warehouses(db=db, tenant_id=current_user.tenant_id)

@router.post("/inventory/warehouses", response_model=schemas.WarehouseResponse)
def create_warehouse(warehouse: schemas.WarehouseCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_warehouse(db=db, tenant_id=current_user.tenant_id, warehouse=warehouse)

@router.post("/inventory/moves")
def create_stock_move(move: schemas.StockMoveCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_stock_move(db=db, tenant_id=current_user.tenant_id, move=move)
