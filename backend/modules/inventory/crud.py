from sqlalchemy.orm import Session
from .models import Product, ProductCategory, Warehouse, StockMove

def get_products(db: Session, tenant_id: str):
    return db.query(Product).filter(Product.tenant_id == tenant_id).all()

def create_product(db: Session, tenant_id: str, product):
    db_product = Product(
        tenant_id=tenant_id,
        name=product.name,
        sku=product.sku,
        barcode=product.barcode,
        category_id=product.category_id,
        type=product.type,
        sales_price=product.sales_price,
        cost_price=product.cost_price
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, tenant_id: str, product_id: str, product_update):
    db_product = db.query(Product).filter(Product.tenant_id == tenant_id, Product.id == product_id).first()
    if db_product:
        u_data = product_update.dict(exclude_unset=True)
        for key, value in u_data.items():
            setattr(db_product, key, value)
        db.commit()
        db.refresh(db_product)
    return db_product

def get_warehouses(db: Session, tenant_id: str):
    return db.query(Warehouse).filter(Warehouse.tenant_id == tenant_id).all()

from modules.finance.accounting_crud import get_next_account_code, get_account_by_code
from modules.finance.accounting_models import AccountAccount

def create_warehouse(db: Session, tenant_id: str, warehouse):
    # 1. Create the accounting record for this warehouse
    # Find parent Inventory account (105)
    parent_account = get_account_by_code(db, tenant_id, "105")
    if not parent_account:
        # Self-healing: Create the parent 105 account if it doesn't exist
        print(f"Parent Inventory account (105) missing for tenant {tenant_id}. Creating it.")
        parent_account = AccountAccount(
            tenant_id=tenant_id,
            code="105",
            name="Inventory",
            name_ar="المخزون",
            account_type="view"
        )
        db.add(parent_account)
        db.flush()
    
    parent_id = parent_account.id
    
    # Generate next code under 105
    next_code = get_next_account_code(db, tenant_id, "105")
    
    # Create the account for the warehouse
    db_account = AccountAccount(
        tenant_id=tenant_id,
        code=next_code,
        name=f"Inventory - {warehouse.name}",
        name_ar=f"المخزون - {warehouse.name}",
        account_type="regular",
        parent_id=parent_id,
        currency="EGP",
        reconcile=False,
        is_active=True
    )
    db.add(db_account)
    db.flush() # Get the ID
    
    # 2. Create Warehouse
    db_wh = Warehouse(
        tenant_id=tenant_id,
        name=warehouse.name,
        code=warehouse.code,
        address=warehouse.address,
        account_id=db_account.id
    )
    db.add(db_wh)
    db.commit()
    db.refresh(db_wh)
    print(f"Created warehouse {warehouse.name} with linked account {next_code}")
    return db_wh

from decimal import Decimal

# ... (rest of imports)

def create_stock_move(db: Session, tenant_id: str, move):
    # Create Move
    db_move = StockMove(
        tenant_id=tenant_id,
        product_id=move.product_id,
        warehouse_id=move.warehouse_id,
        quantity=move.quantity,
        type=move.type,
        reference=move.reference
    )
    db.add(db_move)
    
    # Update Product Qty (Simple logic for MVP)
    product = db.query(Product).filter(Product.id == move.product_id).first()
    if product and product.type == "storable":
        qty = Decimal(str(move.quantity))
        if move.type == "in":
            product.quantity_on_hand += qty
        elif move.type == "out":
            product.quantity_on_hand -= qty
    
    db.commit()
    db.refresh(db_move)
    return db_move
