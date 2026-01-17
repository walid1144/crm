from sqlalchemy.orm import Session
from .models import Invoice, InvoiceItem, ERPTransaction

def create_invoice(db: Session, tenant_id: str, invoice_data):
    # Calculate Total
    subtotal = 0
    for item in invoice_data.items:
        # Item Amount = Qty * Price * (1 - Discount/100)
        item_amount = item.quantity * item.unit_price * (1 - (item.discount_percentage / 100))
        subtotal += item_amount
    
    # Apply Discount Notice on Subtotal (if enabled)
    discount_rate = invoice_data.discount_notice_rate if invoice_data.apply_discount_notice else 0
    discount_notice = subtotal * (discount_rate / 100)
    
    # Tax on Subtotal (if enabled)
    tax_rate = invoice_data.tax_rate if invoice_data.apply_tax else 0
    tax_amount = subtotal * (tax_rate / 100)
    
    # Total = Subtotal + Tax - Discount Notice
    total = subtotal + tax_amount - discount_notice
    
    # Determine Status
    # For vendor bills (in_invoice), it's often 'posted' if coming from confirmed PO, but let's default to draft for manual
    status = "draft"

    db_invoice = Invoice(
        tenant_id=tenant_id,
        contact_id=invoice_data.contact_id,
        due_date=invoice_data.due_date,
        subtotal=subtotal,
        tax_amount=tax_amount,
        total_amount=total,
        amount_residual=total, # Initial amount due = total
        status=status,
        notes=invoice_data.notes,
        apply_tax=invoice_data.apply_tax,
        tax_rate=invoice_data.tax_rate,
        apply_discount_notice=invoice_data.apply_discount_notice,
        discount_notice_rate=invoice_data.discount_notice_rate,
        warehouse_id=invoice_data.warehouse_id
    )
    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)

    # Add Items
    for item in invoice_data.items:
        item_amount = item.quantity * item.unit_price * (1 - (item.discount_percentage / 100))
        db_item = InvoiceItem(
            invoice_id=db_invoice.id,
            product_code=item.product_code,
            description=item.description,
            quantity=item.quantity,
            unit_price=item.unit_price,
            discount_percentage=item.discount_percentage,
            amount=item_amount
        )
        db.add(db_item)
    
    db.commit()
    
    # Create Journal Entry for General Ledger
    from modules.finance import accounting_crud as acc_crud
    from modules.finance import accounting_schemas as acc_schemas
    from datetime import date
    
    # Get or create accounts
    from modules.finance.accounting_models import AccountAccount
    
    # Get or create accounts
    receivable_acc = None
    payable_acc = None
    revenue_acc = None
    expense_acc = None
    inventory_acc = None

    move_type = invoice_data.type if hasattr(invoice_data, 'type') else 'out_invoice'
    
    if move_type == 'out_invoice':
        # --- Customer Invoice ---
        # Debit: Receivable
        # Credit: Revenue

        # Try to find specific client sub-account first
        if invoice_data.contact_id:
            from modules.crm.models import CRMContact
            contact = db.query(CRMContact).filter(CRMContact.id == invoice_data.contact_id).first()
            if contact:
                # 1. Try explicit link first
                if contact.receivable_account_id:
                    receivable_acc = db.query(AccountAccount).filter(AccountAccount.id == contact.receivable_account_id).first()
                
                # 2. Fallback to name search (legacy support)
                if not receivable_acc:
                    receivable_acc = db.query(AccountAccount).filter(
                        AccountAccount.tenant_id == tenant_id,
                        AccountAccount.name == contact.name,
                        AccountAccount.code.like("106%")
                    ).first()
                
        if not receivable_acc:
            receivable_acc = acc_crud.get_account_by_code(db, tenant_id, "106001")
            
        revenue_acc = acc_crud.get_account_by_code(db, tenant_id, "401001")
        
        # Self-heal
        if not receivable_acc:
            receivable_acc = acc_crud.ensure_default_account(db, tenant_id, "106001", "Trade Receivables", "receivable")
        if not revenue_acc:
            revenue_acc = acc_crud.ensure_default_account(db, tenant_id, "401001", "Sales Revenue", "income")
            
        move_lines = [
            # Debit Receivable (customer owes this amount)
            acc_schemas.MoveLineCreate(
                account_id=receivable_acc.id,
                partner_id=invoice_data.contact_id,
                name=f"Invoice #{db_invoice.id}",
                debit=float(total),
                credit=0.0
            ),
            # Credit Revenue (income earned)
            acc_schemas.MoveLineCreate(
                account_id=revenue_acc.id,
                partner_id=invoice_data.contact_id,
                name=f"Sales from Invoice #{db_invoice.id}",
                debit=0.0,
                credit=float(total)
            )
        ]
        
    elif move_type == 'in_invoice':
        # --- Vendor Bill ---
        # Debit: Inventory (or Expense if service) - For now assuming Inventory (105001) as per request
        # Credit: Payable

        # Try to find specific vendor sub-account
        if invoice_data.contact_id:
            from modules.crm.models import CRMContact
            contact = db.query(CRMContact).filter(CRMContact.id == invoice_data.contact_id).first()
            if contact:
                # 1. Try explicit link first
                if contact.payable_account_id:
                    payable_acc = db.query(AccountAccount).filter(AccountAccount.id == contact.payable_account_id).first()
                
                # 2. Fallback to name search
                if not payable_acc:
                    payable_acc = db.query(AccountAccount).filter(
                        AccountAccount.tenant_id == tenant_id,
                        AccountAccount.name == contact.name,
                        AccountAccount.code.like("205%")
                    ).first()
        
        if not payable_acc:
            payable_acc = acc_crud.get_account_by_code(db, tenant_id, "205001")
            
        # Inventory Account (Asset)
        inventory_acc = None
        
        # 1. Use specific warehouse account if provided
        if invoice_data.warehouse_id:
            from modules.inventory.models import Warehouse
            warehouse = db.query(Warehouse).filter(Warehouse.id == invoice_data.warehouse_id).first()
            if warehouse and warehouse.account_id:
                inventory_acc = db.query(AccountAccount).filter(AccountAccount.id == warehouse.account_id).first()
        
        # 2. Fallback to first warehouse account if none provided
        if not inventory_acc:
            from modules.inventory.models import Warehouse
            warehouse = db.query(Warehouse).filter(Warehouse.tenant_id == tenant_id).order_by(Warehouse.created_at).first()
            if warehouse and warehouse.account_id:
                inventory_acc = db.query(AccountAccount).filter(AccountAccount.id == warehouse.account_id).first()

        # 3. Last fallback to generic 105001
        if not inventory_acc:
            inventory_acc = acc_crud.get_account_by_code(db, tenant_id, "105001")
            
        # Self-heal
        if not payable_acc:
            payable_acc = acc_crud.ensure_default_account(db, tenant_id, "205001", "Trade Payables", "payable")
        if not inventory_acc:
             # Fallback to creating it
             inventory_acc = acc_crud.ensure_default_account(db, tenant_id, "105001", "Inventory", "asset")
             
        move_lines = [
            # Debit Inventory (Assets increasing)
            acc_schemas.MoveLineCreate(
                account_id=inventory_acc.id,
                partner_id=invoice_data.contact_id,
                name=f"Bill #{db_invoice.id}",
                debit=float(total),
                credit=0.0
            ),
            # Credit Payable (We owe vendor)
            acc_schemas.MoveLineCreate(
                account_id=payable_acc.id,
                partner_id=invoice_data.contact_id,
                name=f"Vendor Bill #{db_invoice.id}",
                debit=0.0,
                credit=float(total)
            )
        ]

    if move_lines:
        move_create = acc_schemas.MoveCreate(
            ref=f"INV-{db_invoice.id}" if move_type == 'out_invoice' else f"BILL-{db_invoice.id}",
            date=date.today(),
            move_type=move_type,
            partner_id=invoice_data.contact_id,
            lines=move_lines
        )
        
        move = acc_crud.create_move(db, tenant_id, move_create)
        # Post to make it official in General Ledger
        acc_crud.post_move(db, tenant_id, move.id)
        db.commit()
    
    db.refresh(db_invoice)
    return db_invoice

def get_invoices(db: Session, tenant_id: str):
    return db.query(Invoice).filter(Invoice.tenant_id == tenant_id).order_by(Invoice.created_at.desc()).all()

def get_erp_transactions(db: Session, tenant_id):
    return db.query(ERPTransaction).filter(ERPTransaction.tenant_id == tenant_id).all()

def create_erp_transaction(db: Session, tenant_id, amount: float, type: str, description: str):
    db_transaction = ERPTransaction(tenant_id=tenant_id, amount=amount, type=type, description=description)
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction
