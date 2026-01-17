from sqlalchemy.orm import Session
from . import models, schemas
from uuid import UUID

def get_orders(db: Session, tenant_id: UUID):
    return db.query(models.PurchaseOrder).filter(models.PurchaseOrder.tenant_id == tenant_id).order_by(models.PurchaseOrder.created_at.desc()).all()

def get_order(db: Session, order_id: str, tenant_id: UUID):
    return db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == order_id, models.PurchaseOrder.tenant_id == tenant_id).first()

def create_order(db: Session, order: schemas.PurchaseOrderCreate, tenant_id: UUID):
    # 1. Create Header
    db_order = models.PurchaseOrder(
        tenant_id=tenant_id,
        vendor_id=order.vendor_id,
        name=f"PO-{UUID(int=0).hex[:8]}" # Placeholder
    )
    db.add(db_order)
    db.flush() 

    # 2. Create Lines & Calculate Total
    total = 0.0
    for line in order.lines:
        subtotal = line.quantity * line.price_unit
        total += subtotal
        db_line = models.PurchaseOrderLine(
            tenant_id=tenant_id,
            order_id=db_order.id,
            product_id=line.product_id,
            description=line.description,
            quantity=line.quantity,
            price_unit=line.price_unit,
            subtotal=subtotal
        )
        db.add(db_line)
    
    # 3. Update Header Total and Name
    db_order.amount_total = total
    count = db.query(models.PurchaseOrder).count()
    db_order.name = f"PO{str(count + 1).zfill(4)}"

    db.commit()
    db.refresh(db_order)
    return db_order

def update_order_state(db: Session, order_id: str, state: str, tenant_id: UUID):
    db_order = get_order(db, order_id, tenant_id)
    if db_order:
        # Integration: If confirming purchase, add stock AND create vendor bill
        if state == "purchase" and db_order.state != "purchase":
             from modules.inventory import crud as inv_crud
             from modules.inventory import schemas as inv_schemas
             from modules.finance.accounting_models import AccountMove, AccountMoveLine, AccountAccount
             from datetime import date
             
             # Get a warehouse (Pick first for MVP)
             warehouses = inv_crud.get_warehouses(db, tenant_id)
             if warehouses:
                 wh_id = warehouses[0].id
                 from modules.inventory.models import Product
                 
                 for line in db_order.lines:
                     # --- AVCO LOGIC ---
                     # Update Cost Price based on Weighted Average
                     product = db.query(Product).filter(Product.id == line.product_id).first()
                     if product and product.type == 'storable':
                         current_qty = float(product.quantity_on_hand or 0)
                         # If qty is negative, treat as 0 for valuation to avoid skewing
                         if current_qty < 0:
                             current_qty = 0.0
                             
                         current_cost = float(product.cost_price or 0)
                         incoming_qty = float(line.quantity or 0)
                         purchase_price = float(line.price_unit or 0)
                         
                         total_qty = current_qty + incoming_qty
                         if total_qty > 0:
                             new_cost = ((current_qty * current_cost) + (incoming_qty * purchase_price)) / total_qty
                             product.cost_price = new_cost
                             db.add(product)
                             # Note: db.commit() inside create_stock_move will commit this change
                     
                     # Create Incoming Move
                     move = inv_schemas.StockMoveCreate(
                         product_id=line.product_id,
                         warehouse_id=wh_id,
                         quantity=line.quantity,
                         type="in",
                         reference=db_order.name
                     )
                     inv_crud.create_stock_move(db, tenant_id, move)
             
             # --- CREATE VENDOR BILL (in_invoice) ---
             # Only create if bill doesn't already exist
             if not db_order.bill_id:
                 from modules.crm.models import CRMContact
                 
                 # Get Warehouse-specific Inventory account (preferred) or fallback to 105001
                 warehouse = warehouses[0] if warehouses else None
                 inventory_account = None
                 
                 if warehouse and warehouse.account_id:
                     # Use warehouse-specific inventory account
                     inventory_account = db.query(AccountAccount).filter(
                         AccountAccount.id == warehouse.account_id
                     ).first()
                 
                 if not inventory_account:
                     # Fallback to generic inventory
                     inventory_account = db.query(AccountAccount).filter(
                         AccountAccount.tenant_id == tenant_id,
                         AccountAccount.code == '105001'
                     ).first()
                 
                 # Get Vendor-specific Payable account (preferred) or fallback to 205001
                 vendor = db.query(CRMContact).filter(CRMContact.id == db_order.vendor_id).first()
                 payable_account = None
                 
                 if vendor and vendor.payable_account_id:
                     # Use vendor-specific payable account
                     payable_account = db.query(AccountAccount).filter(
                         AccountAccount.id == vendor.payable_account_id
                     ).first()
                 
                 if not payable_account:
                     # Fallback to generic payables
                     payable_account = db.query(AccountAccount).filter(
                         AccountAccount.tenant_id == tenant_id,
                         AccountAccount.code == '205001'
                     ).first()
                 
                 if inventory_account and payable_account:
                     # Generate bill name
                     bill_count = db.query(AccountMove).filter(
                         AccountMove.tenant_id == tenant_id,
                         AccountMove.move_type == 'in_invoice'
                     ).count()
                     bill_name = f"BILL/{str(bill_count + 1).zfill(4)}"
                     
                     # Create the vendor bill (AccountMove)
                     vendor_bill = AccountMove(
                         tenant_id=tenant_id,
                         name=bill_name,
                         ref=db_order.name,  # Reference to PO
                         date=date.today(),
                         state='posted',  # Auto-post for confirmed PO
                         move_type='in_invoice',
                         partner_id=db_order.vendor_id,
                         amount_total=db_order.amount_total,
                         amount_residual=db_order.amount_total,  # Amount due
                         currency='EGP'
                     )
                     db.add(vendor_bill)
                     db.flush()  # Get the bill ID
                     
                     # Create Journal Entry Lines
                     # 1. Debit Inventory (asset increases)
                     debit_line = AccountMoveLine(
                         move_id=vendor_bill.id,
                         account_id=inventory_account.id,
                         partner_id=db_order.vendor_id,
                         name=f"Inventory from {db_order.name}",
                         debit=float(db_order.amount_total),
                         credit=0.0,
                         balance=float(db_order.amount_total),
                         date=date.today()
                     )
                     db.add(debit_line)
                     
                     # 2. Credit Trade Payables (liability increases)
                     credit_line = AccountMoveLine(
                         move_id=vendor_bill.id,
                         account_id=payable_account.id,
                         partner_id=db_order.vendor_id,
                         name=f"Vendor Bill for {db_order.name}",
                         debit=0.0,
                         credit=float(db_order.amount_total),
                         balance=-float(db_order.amount_total),
                         date=date.today()
                     )
                     db.add(credit_line)
                     
                     # Link bill to PO
                     db_order.bill_id = vendor_bill.id

        db_order.state = state
        db.commit()
        db.refresh(db_order)
    return db_order

