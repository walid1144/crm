from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, date
from typing import Optional
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from modules.crm.models import CRMContact, CRMTask, CRMAppointment
from modules.sales.models import SalesOrder, SalesOrderLine
from modules.purchase.models import PurchaseOrder, PurchaseOrderLine
from modules.finance.models import ERPTransaction, Invoice
from modules.inventory.models import Product, Warehouse, StockMove
from . import schemas

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/sales-summary", response_model=schemas.SalesSummary)
def get_sales_summary(
    date_from: Optional[date] = Query(None, description="Start date (YYYY-MM-DD)"),
    date_to: Optional[date] = Query(None, description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get sales analytics summary with optional date range filter"""
    tenant_id = current_user.tenant_id
    
    # Build query with optional date filter
    query = db.query(SalesOrder).filter(SalesOrder.tenant_id == tenant_id)
    
    if date_from:
        query = query.filter(SalesOrder.created_at >= datetime.combine(date_from, datetime.min.time()))
    if date_to:
        query = query.filter(SalesOrder.created_at <= datetime.combine(date_to, datetime.max.time()))
    
    orders = query.all()
    
    total_revenue = sum(o.amount_total for o in orders if o.state == 'sale')
    total_orders = len(orders)
    confirmed_orders = len([o for o in orders if o.state == 'sale'])
    draft_orders = len([o for o in orders if o.state == 'draft'])
    average_order_value = total_revenue / confirmed_orders if confirmed_orders > 0 else 0
    
    # Top products by quantity sold (within date range)
    order_ids = [o.id for o in orders]
    if order_ids:
        lines = db.query(SalesOrderLine).filter(SalesOrderLine.order_id.in_(order_ids)).all()
    else:
        lines = []
    
    product_sales = {}
    for line in lines:
        pid = str(line.product_id)
        if pid not in product_sales:
            product_sales[pid] = {"product_id": pid, "quantity": 0, "revenue": 0}
        product_sales[pid]["quantity"] += line.quantity
        product_sales[pid]["revenue"] += line.subtotal
    
    top_products = sorted(product_sales.values(), key=lambda x: x["revenue"], reverse=True)[:5]
    
    # Revenue by date
    revenue_by_date = []
    date_revenue = {}
    for order in orders:
        if order.state == 'sale':
            date_str = order.created_at.strftime("%Y-%m-%d")
            if date_str not in date_revenue:
                date_revenue[date_str] = 0
            date_revenue[date_str] += order.amount_total
    
    for date_str, rev in sorted(date_revenue.items()):
        revenue_by_date.append({"date": date_str, "revenue": rev})
    
    # Sales by user
    sales_by_user = {}
    for order in orders:
        if order.state == 'sale' and order.created_by:
            user_id = str(order.created_by)
            if user_id not in sales_by_user:
                # Get user email
                user = db.query(User).filter(User.id == order.created_by).first()
                sales_by_user[user_id] = {
                    "user_id": user_id,
                    "email": user.email if user else "Unknown",
                    "orders": 0,
                    "revenue": 0
                }
            sales_by_user[user_id]["orders"] += 1
            sales_by_user[user_id]["revenue"] += order.amount_total
    
    return schemas.SalesSummary(
        total_revenue=total_revenue,
        total_orders=total_orders,
        confirmed_orders=confirmed_orders,
        draft_orders=draft_orders,
        average_order_value=average_order_value,
        top_products=top_products,
        revenue_by_date=revenue_by_date,
        sales_by_user=list(sales_by_user.values())
    )

@router.get("/finance-summary", response_model=schemas.FinanceSummary)
def get_finance_summary(
    date_from: Optional[date] = Query(None, description="Start date (YYYY-MM-DD)"),
    date_to: Optional[date] = Query(None, description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get finance analytics summary with optional date range filter"""
    tenant_id = current_user.tenant_id
    
    # Build date filters
    date_filter_start = datetime.combine(date_from, datetime.min.time()) if date_from else None
    date_filter_end = datetime.combine(date_to, datetime.max.time()) if date_to else None
    
    # Transactions (manual entries) with optional date filter
    tx_query = db.query(ERPTransaction).filter(ERPTransaction.tenant_id == tenant_id)
    if date_filter_start:
        tx_query = tx_query.filter(ERPTransaction.date >= date_filter_start)
    if date_filter_end:
        tx_query = tx_query.filter(ERPTransaction.date <= date_filter_end)
    transactions = tx_query.order_by(ERPTransaction.date.desc()).all()
    
    transaction_income = sum(float(t.amount or 0) for t in transactions if t.type == 'income')
    transaction_expense = sum(float(t.amount or 0) for t in transactions if t.type == 'expense')
    
    # Sales orders with optional date filter
    so_query = db.query(SalesOrder).filter(
        SalesOrder.tenant_id == tenant_id,
        SalesOrder.state == 'sale'
    )
    if date_filter_start:
        so_query = so_query.filter(SalesOrder.created_at >= date_filter_start)
    if date_filter_end:
        so_query = so_query.filter(SalesOrder.created_at <= date_filter_end)
    sales_orders = so_query.all()
    sales_income = sum(float(o.amount_total) for o in sales_orders)
    
    # COGS Calculation
    cogs = 0.0
    sale_lines = db.query(SalesOrderLine).join(SalesOrder).join(Product).filter(
        SalesOrder.tenant_id == tenant_id,
        SalesOrder.state == 'sale'
    )
    if date_filter_start:
        sale_lines = sale_lines.filter(SalesOrder.created_at >= date_filter_start)
    if date_filter_end:
        sale_lines = sale_lines.filter(SalesOrder.created_at <= date_filter_end)
    
    cogs_lines = sale_lines.all()
    cogs = sum(float(line.quantity or 0) * float(line.product.cost_price or 0) for line in cogs_lines)

    # Purchase Orders with optional date filter
    po_query = db.query(PurchaseOrder).filter(
        PurchaseOrder.tenant_id == tenant_id,
        PurchaseOrder.state == 'purchase'
    )
    if date_filter_start:
        po_query = po_query.filter(PurchaseOrder.created_at >= date_filter_start)
    if date_filter_end:
        po_query = po_query.filter(PurchaseOrder.created_at <= date_filter_end)
    purchase_orders = po_query.all()
    purchase_expense = sum(float(po.amount_total or 0) for po in purchase_orders)

    # Invoices (all for status counts, filtered for income)
    all_invoices = db.query(Invoice).filter(Invoice.tenant_id == tenant_id).all()
    
    inv_query = db.query(Invoice).filter(Invoice.tenant_id == tenant_id, Invoice.status == 'paid')
    if date_filter_start:
        inv_query = inv_query.filter(Invoice.created_at >= date_filter_start)
    if date_filter_end:
        inv_query = inv_query.filter(Invoice.created_at <= date_filter_end)
    paid_invoices_filtered = inv_query.all()
    invoice_income = sum(float(i.total_amount) for i in paid_invoices_filtered)
    
    # Total calculations
    total_income = transaction_income + sales_income + invoice_income
    # Net profit uses COGS instead of Purchase Expense in this view? 
    # Usually Finance Summary is Cash based, but user asked for COGS formula reporting. 
    # I will conform to P&L logic for consistency: Net Profit = Income - (COGS + OpEx)
    total_expense = cogs + transaction_expense
    net_profit = total_income - total_expense
    
    pending_invoices = len([i for i in all_invoices if i.status in ('draft', 'sent')])
    paid_invoices = len([i for i in all_invoices if i.status == 'paid'])
    
    invoice_by_status = {
        "draft": len([i for i in all_invoices if i.status == 'draft']),
        "sent": len([i for i in all_invoices if i.status == 'sent']),
        "paid": len([i for i in all_invoices if i.status == 'paid']),
        "void": len([i for i in all_invoices if i.status == 'void'])
    }
    
    # Transactions by type
    type_amounts = {}
    if sales_income > 0:
        type_amounts["sales"] = sales_income
    if purchase_expense > 0:
        type_amounts["purchases"] = purchase_expense
    for t in transactions:
        if t.type not in type_amounts:
            type_amounts[t.type] = 0
        type_amounts[t.type] += float(t.amount)
    
    transactions_by_type = [{"type": k, "amount": v} for k, v in type_amounts.items() if v > 0]
    
    # Income by date (for chart)
    income_by_date = {}
    for order in sales_orders:
        date_str = order.created_at.strftime("%Y-%m-%d")
        if date_str not in income_by_date:
            income_by_date[date_str] = 0
        income_by_date[date_str] += float(order.amount_total)
    for inv in paid_invoices_filtered:
        date_str = inv.created_at.strftime("%Y-%m-%d")
        if date_str not in income_by_date:
            income_by_date[date_str] = 0
        income_by_date[date_str] += float(inv.total_amount)
    
    income_by_date_list = [{"date": k, "amount": v} for k, v in sorted(income_by_date.items())]
    
    # Expense by date (for chart)
    expense_by_date = {}
    for po in purchase_orders:
        date_str = po.created_at.strftime("%Y-%m-%d")
        if date_str not in expense_by_date:
            expense_by_date[date_str] = 0
        expense_by_date[date_str] += float(po.amount_total)
    for t in transactions:
        if t.type == 'expense':
            date_str = t.date.strftime("%Y-%m-%d")
            if date_str not in expense_by_date:
                expense_by_date[date_str] = 0
            expense_by_date[date_str] += float(t.amount)
    
    expense_by_date_list = [{"date": k, "amount": v} for k, v in sorted(expense_by_date.items())]
    
    # Recent transactions list (last 10)
    recent_transactions = []
    for t in transactions[:10]:
        recent_transactions.append({
            "id": str(t.id),
            "date": t.date.strftime("%Y-%m-%d"),
            "type": t.type,
            "description": t.description or "",
            "amount": float(t.amount)
        })
    
    # Expenses by user (who created purchase orders)
    expenses_by_user = {}
    for po in purchase_orders:
        if po.vendor_id:  # Using vendor as proxy for now
            vendor_id = str(po.vendor_id)
            if vendor_id not in expenses_by_user:
                expenses_by_user[vendor_id] = {
                    "user_id": vendor_id,
                    "label": "Vendor",
                    "orders": 0,
                    "amount": 0
                }
            expenses_by_user[vendor_id]["orders"] += 1
            expenses_by_user[vendor_id]["amount"] += float(po.amount_total)
    
    return schemas.FinanceSummary(
        total_income=total_income,
        total_expense=total_expense,
        net_profit=net_profit,
        pending_invoices=pending_invoices,
        paid_invoices=paid_invoices,
        invoice_by_status=invoice_by_status,
        transactions_by_type=transactions_by_type,
        income_by_date=income_by_date_list,
        expense_by_date=expense_by_date_list,
        recent_transactions=recent_transactions,
        expenses_by_user=list(expenses_by_user.values())
    )

@router.get("/inventory-summary", response_model=schemas.InventorySummary)
def get_inventory_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get inventory analytics summary"""
    tenant_id = current_user.tenant_id
    
    # Products - using correct field names from Product model
    products = db.query(Product).filter(Product.tenant_id == tenant_id).all()
    total_products = len(products)
    total_stock_value = sum(float(p.cost_price or 0) * float(p.quantity_on_hand or 0) for p in products)
    
    # Low stock products (less than 10 units)
    low_stock = [
        {"id": str(p.id), "name": p.name, "qty": float(p.quantity_on_hand or 0), "min_threshold": 10}
        for p in products if float(p.quantity_on_hand or 0) < 10
    ][:10]
    
    # Warehouses - remove is_active field that doesn't exist
    warehouses = db.query(Warehouse).filter(Warehouse.tenant_id == tenant_id).all()
    warehouse_list = [{"id": str(w.id), "name": w.name, "code": w.code} for w in warehouses]
    
    # Recent stock movements (last 10) - use 'date' field instead of 'created_at'
    movements = db.query(StockMove).filter(StockMove.tenant_id == tenant_id).order_by(StockMove.date.desc()).limit(10).all()
    recent_movements = [
        {
            "id": str(m.id),
            "product_id": str(m.product_id),
            "type": m.type,
            "quantity": float(m.quantity),
            "date": m.date.isoformat() if m.date else None
        }
        for m in movements
    ]
    
    return schemas.InventorySummary(
        total_products=total_products,
        total_stock_value=total_stock_value,
        low_stock_products=low_stock,
        warehouses=warehouse_list,
        recent_movements=recent_movements
    )

@router.get("/crm-summary", response_model=schemas.CRMSummary)
def get_crm_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get CRM analytics summary"""
    tenant_id = current_user.tenant_id
    
    # Contacts
    contacts = db.query(CRMContact).filter(CRMContact.tenant_id == tenant_id).all()
    total_contacts = len(contacts)
    
    contacts_by_status = {}
    for c in contacts:
        status = c.status or "unknown"
        if status not in contacts_by_status:
            contacts_by_status[status] = 0
        contacts_by_status[status] += 1
    
    # New contacts this month
    first_of_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    new_contacts_this_month = len([c for c in contacts if c.created_at and c.created_at >= first_of_month])
    
    # Tasks
    tasks = db.query(CRMTask).filter(CRMTask.tenant_id == tenant_id).all()
    tasks_pending = len([t for t in tasks if not t.is_completed])
    tasks_completed = len([t for t in tasks if t.is_completed])
    
    # Upcoming appointments
    now = datetime.utcnow()
    appointments = db.query(CRMAppointment).filter(
        CRMAppointment.tenant_id == tenant_id,
        CRMAppointment.start_time >= now,
        CRMAppointment.status == 'scheduled'
    ).count()
    
    return schemas.CRMSummary(
        total_contacts=total_contacts,
        contacts_by_status=contacts_by_status,
        new_contacts_this_month=new_contacts_this_month,
        tasks_pending=tasks_pending,
        tasks_completed=tasks_completed,
        upcoming_appointments=appointments
    )

@router.get("/accounts-receivable", response_model=schemas.AccountsReceivable)
def get_accounts_receivable(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get accounts receivable report: paid/unpaid invoices and sales orders by staff"""
    tenant_id = current_user.tenant_id
    
    items = []
    staff_data = {}  # email -> {paid, unpaid, count}
    
    # Invoice Summary
    invoices = db.query(Invoice).filter(Invoice.tenant_id == tenant_id).all()
    inv_paid_count = 0
    inv_paid_amount = 0.0
    inv_unpaid_count = 0
    inv_unpaid_amount = 0.0
    
    for inv in invoices:
        amount = float(inv.total_amount or 0)
        is_paid = inv.status == 'paid'
        
        if is_paid:
            inv_paid_count += 1
            inv_paid_amount += amount
        else:
            inv_unpaid_count += 1
            inv_unpaid_amount += amount
        
        # Get contact name
        contact_name = None
        if inv.contact_id:
            contact = db.query(CRMContact).filter(CRMContact.id == inv.contact_id).first()
            contact_name = contact.name if contact else None
        
        items.append(schemas.ReceivableItem(
            id=str(inv.id),
            type='invoice',
            reference=f"INV-{str(inv.id)[:8]}",
            client_name=contact_name,
            staff_email=None,  # Invoices don't track creator yet
            amount=amount,
            amount_paid=amount if is_paid else 0,
            payment_status='paid' if is_paid else inv.status or 'draft',
            due_date=str(inv.due_date) if inv.due_date else None,
            created_at=str(inv.created_at) if inv.created_at else ''
        ))
    
    # Sales Order Summary with Staff Tracking
    sales_orders = db.query(SalesOrder).filter(
        SalesOrder.tenant_id == tenant_id,
        SalesOrder.state == 'sale'  # Only confirmed sales
    ).all()
    
    so_paid_count = 0
    so_paid_amount = 0.0
    so_unpaid_count = 0
    so_unpaid_amount = 0.0
    
    for so in sales_orders:
        amount = float(so.amount_total or 0)
        amount_paid = float(so.amount_paid or 0)
        is_paid = so.payment_status == 'paid'
        
        if is_paid:
            so_paid_count += 1
            so_paid_amount += amount
        else:
            so_unpaid_count += 1
            so_unpaid_amount += amount
        
        # Get customer name
        contact_name = None
        if so.customer_id:
            contact = db.query(CRMContact).filter(CRMContact.id == so.customer_id).first()
            contact_name = contact.name if contact else None
        
        # Get staff email
        staff_email = None
        if so.created_by:
            user = db.query(User).filter(User.id == so.created_by).first()
            staff_email = user.email if user else None
            
            # Aggregate by staff
            if staff_email not in staff_data:
                staff_data[staff_email] = {'email': staff_email, 'paid_amount': 0, 'unpaid_amount': 0, 'paid_count': 0, 'unpaid_count': 0}
            
            if is_paid:
                staff_data[staff_email]['paid_amount'] += amount
                staff_data[staff_email]['paid_count'] += 1
            else:
                staff_data[staff_email]['unpaid_amount'] += amount
                staff_data[staff_email]['unpaid_count'] += 1
        
        items.append(schemas.ReceivableItem(
            id=str(so.id),
            type='sales_order',
            reference=so.name or f"SO-{str(so.id)[:8]}",
            client_name=contact_name,
            staff_email=staff_email,
            amount=amount,
            amount_paid=amount_paid,
            payment_status=so.payment_status or 'unpaid',
            due_date=str(so.due_date) if so.due_date else None,
            created_at=str(so.created_at) if so.created_at else ''
        ))
    
    # Calculate totals
    total_paid = inv_paid_amount + so_paid_amount
    total_unpaid = inv_unpaid_amount + so_unpaid_amount
    
    return schemas.AccountsReceivable(
        total_receivable=total_paid + total_unpaid,
        total_paid=total_paid,
        total_unpaid=total_unpaid,
        invoices_summary={
            'paid_count': inv_paid_count,
            'unpaid_count': inv_unpaid_count,
            'paid_amount': inv_paid_amount,
            'unpaid_amount': inv_unpaid_amount
        },
        sales_summary={
            'paid_count': so_paid_count,
            'unpaid_count': so_unpaid_count,
            'paid_amount': so_paid_amount,
            'unpaid_amount': so_unpaid_amount
        },
        by_staff=list(staff_data.values()),
        items=items
    )

@router.get("/profit-loss", response_model=schemas.ProfitLossReport)
def get_profit_loss(
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    store_id: Optional[str] = Query(None, description="Filter by Warehouse/Store ID"),
    category_id: Optional[str] = Query(None, description="Filter by Product Category ID"),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get Retail Profit & Loss report (Waterfall)"""
    from sqlalchemy import text
    tenant_id = str(current_user.tenant_id)
    
    # Set default period (current month)
    if not date_from:
        date_from = date.today().replace(day=1)
    if not date_to:
        date_to = date.today()
    
    start_dt = datetime.combine(date_from, datetime.min.time())
    end_dt = datetime.combine(date_to, datetime.max.time())
    
    params = {
        "tenant_id": tenant_id,
        "start_dt": start_dt,
        "end_dt": end_dt
    }

    # --- Sales Logic (Gross, Returns, Discounts, COGS) ---
    # Aggregate directly in SQL
    
    # Base Filters
    filters = "s.tenant_id = :tenant_id AND s.state = 'sale' AND s.created_at >= :start_dt AND s.created_at <= :end_dt"
    
    if category_id:
        filters += " AND p.category_id = :category_id"
        params["category_id"] = category_id
        
    # Query for Sales + COGS
    # Calculates:
    # - Gross Sales: Sum(line price * qty) where type != 'return'
    # - Returns: Sum(line subtotal) where type == 'return' (Using subtotal for returns is safer if price varies)
    # - Discounts: Sum(line discount) where type != 'return'
    # - COGS: Sum(qty * cost) where type != 'return' (Returns theoretically reduce COGS, handled below)
    
    # Handling Returns for COGS:
    # If returned, we should REDUCE COGS (credit inventory).
    # Logic: COGS = Sum(qty * cost * (CASE WHEN type='return' THEN -1 ELSE 1 END))
    
    sql = f"""
    SELECT 
        COALESCE(SUM(CASE WHEN s.type != 'return' THEN l.price_unit * l.quantity ELSE 0 END), 0) as gross_sales,
        COALESCE(SUM(CASE WHEN s.type != 'return' THEN l.discount ELSE 0 END), 0) as total_discount,
        COALESCE(SUM(CASE WHEN s.type = 'return' THEN l.subtotal ELSE 0 END), 0) as total_returns,
        COALESCE(SUM(l.quantity * p.cost_price * (CASE WHEN s.type = 'return' THEN -1 ELSE 1 END)), 0) as total_cogs,
        COALESCE(SUM(l.quantity * (CASE WHEN s.type = 'return' THEN -1 ELSE 1 END)), 0) as net_qty_sold
    FROM sales_order_lines l
    JOIN sales_orders s ON l.order_id = s.id
    JOIN products p ON l.product_id = p.id
    WHERE {filters}
    """
    
    result = db.execute(text(sql), params).fetchone()
    
    gross_sales = float(result[0])
    discount_amount = float(result[1])
    returns_amount = float(result[2])
    cogs = float(result[3])
    net_qty_sold = float(result[4])

    net_sales = gross_sales - returns_amount - discount_amount
    gross_profit = net_sales - cogs

    # --- Other Income (Invoices + Transactions) ---
    # Logic: Only include if NOT filtering by category (Global metrics)
    # Or, technically invoices might be related to sales, but invoices in this system are separate from pure POS SalesOrders usually.
    # Assuming 'Invoices' are service/B2B and not filtered by Product Category 
    
    invoice_income = 0.0
    other_income = 0.0
    other_expense = 0.0
    
    if not category_id:
        # Invoices
        inv_sql = """
        SELECT COALESCE(SUM(total_amount), 0) 
        FROM invoices 
        WHERE tenant_id = :tenant_id AND status = 'paid' 
        AND created_at >= :start_dt AND created_at <= :end_dt
        """
        invoice_income = float(db.execute(text(inv_sql), params).scalar())
        
        # ERP Transactions
        tx_sql = """
        SELECT type, COALESCE(SUM(amount), 0)
        FROM erp_transactions
        WHERE tenant_id = :tenant_id
        AND date >= :start_dt AND date <= :end_dt
        GROUP BY type
        """
        tx_rows = db.execute(text(tx_sql), params).fetchall()
        for r in tx_rows:
            if r[0] == 'income':
                other_income += float(r[1])
            elif r[0] == 'expense':
                other_expense += float(r[1])

    # Total Expenses
    total_expenses = cogs + other_expense
    
    # Net Profit
    # Net Profit = Net Sales + Other Income - Total Expenses
    # Only if NOT filtering by category. If filtering, Net Profit = Gross Profit (contribution).
    
    term_net_profit = net_sales + invoice_income + other_income - total_expenses
    
    profit_margin = (term_net_profit / (net_sales + invoice_income + other_income) * 100) if (net_sales + invoice_income + other_income) > 0 else 0.0
    avg_selling_price = (net_sales / net_qty_sold) if net_qty_sold > 0 else 0.0
    
    # Sell Through Rate Logic (Approximated)
    sell_through_rate = 0.0
    if net_qty_sold > 0:
        # Get Current Stock
        stock_filter = "tenant_id = :tenant_id"
        if category_id:
             stock_filter += " AND category_id = :category_id"
        
        stock_sql = f"SELECT COALESCE(SUM(quantity_on_hand), 0) FROM products WHERE {stock_filter}"
        current_stock = float(db.execute(text(stock_sql), params).scalar())
        
        start_stock = current_stock + net_qty_sold
        sell_through_rate = (net_qty_sold / start_stock * 100) if start_stock > 0 else 0.0

    return schemas.ProfitLossReport(
        period_start=str(date_from),
        period_end=str(date_to),
        
        gross_sales=gross_sales,
        discount_amount=discount_amount,
        returns_amount=returns_amount,
        net_sales=net_sales,
        
        income_breakdown=[
            {'category': 'Gross Sales', 'amount': gross_sales},
            {'category': 'Discounts', 'amount': -discount_amount}, 
            {'category': 'Returns', 'amount': -returns_amount},
            {'category': 'Invoices', 'amount': invoice_income},
            {'category': 'Other Income', 'amount': other_income}
        ],
        
        total_expenses=total_expenses,
        expense_breakdown=[
            {'category': 'COGS', 'amount': cogs},
            {'category': 'Other Expenses', 'amount': other_expense}
        ],
        
        gross_profit=gross_profit,
        net_profit=term_net_profit,
        profit_margin=round(profit_margin, 2),
        avg_selling_price=round(avg_selling_price, 2),
        sell_through_rate=round(sell_through_rate, 2)
    )

@router.get("/cash-flow", response_model=schemas.CashFlowReport)
def get_cash_flow(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get Cash Flow report"""
    tenant_id = current_user.tenant_id
    
    # Get all transactions
    transactions = db.query(ERPTransaction).filter(
        ERPTransaction.tenant_id == tenant_id
    ).order_by(ERPTransaction.date.desc()).all()
    
    inflows = sum(float(t.amount or 0) for t in transactions if t.type == 'income')
    outflows = sum(float(t.amount or 0) for t in transactions if t.type == 'expense')
    
    # Add sales income
    paid_sales = db.query(SalesOrder).filter(
        SalesOrder.tenant_id == tenant_id,
        SalesOrder.payment_status == 'paid'
    ).all()
    sales_inflow = sum(float(s.amount_total or 0) for s in paid_sales)
    inflows += sales_inflow
    
    # Add invoice income
    paid_invoices = db.query(Invoice).filter(
        Invoice.tenant_id == tenant_id,
        Invoice.status == 'paid'
    ).all()
    invoice_inflow = sum(float(i.total_amount or 0) for i in paid_invoices)
    inflows += invoice_inflow
    
    # Add purchase outflows
    confirmed_purchases = db.query(PurchaseOrder).filter(
        PurchaseOrder.tenant_id == tenant_id,
        PurchaseOrder.state == 'purchase'
    ).all()
    purchase_outflow = sum(float(p.amount_total or 0) for p in confirmed_purchases)
    outflows += purchase_outflow
    
    # Daily cash flow (last 30 days)
    from collections import defaultdict
    cash_by_date = defaultdict(lambda: {'inflow': 0, 'outflow': 0})
    
    for t in transactions:
        if t.date:
            d = t.date.date().isoformat()
            if t.type == 'income':
                cash_by_date[d]['inflow'] += float(t.amount or 0)
            else:
                cash_by_date[d]['outflow'] += float(t.amount or 0)
    
    sorted_dates = sorted(cash_by_date.keys())[-30:]  # Last 30 days
    running_balance = 0
    daily_data = []
    for d in sorted_dates:
        running_balance += cash_by_date[d]['inflow'] - cash_by_date[d]['outflow']
        daily_data.append({
            'date': d,
            'inflow': cash_by_date[d]['inflow'],
            'outflow': cash_by_date[d]['outflow'],
            'balance': running_balance
        })
    
    return schemas.CashFlowReport(
        total_inflows=inflows,
        total_outflows=outflows,
        net_cash_flow=inflows - outflows,
        cash_by_date=daily_data,
        inflows_by_type=[
            {'type': 'Sales', 'amount': sales_inflow},
            {'type': 'Invoices', 'amount': invoice_inflow},
            {'type': 'Other', 'amount': inflows - sales_inflow - invoice_inflow}
        ],
        outflows_by_type=[
            {'type': 'Purchases', 'amount': purchase_outflow},
            {'type': 'Expenses', 'amount': outflows - purchase_outflow}
        ]
    )

@router.get("/overdue-alerts", response_model=schemas.OverdueAlerts)
def get_overdue_alerts(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get overdue payment alerts"""
    tenant_id = current_user.tenant_id
    today = date.today()
    items = []
    
    # Overdue invoices
    overdue_invoices = db.query(Invoice).filter(
        Invoice.tenant_id == tenant_id,
        Invoice.status != 'paid',
        Invoice.status != 'void',
        Invoice.due_date < today
    ).all()
    
    for inv in overdue_invoices:
        contact_name = None
        if inv.contact_id:
            contact = db.query(CRMContact).filter(CRMContact.id == inv.contact_id).first()
            contact_name = contact.name if contact else None
        
        days_overdue = (today - inv.due_date).days if inv.due_date else 0
        items.append(schemas.OverdueItem(
            id=str(inv.id),
            type='invoice',
            reference=f"INV-{str(inv.id)[:8]}",
            client_name=contact_name,
            amount=float(inv.total_amount or 0),
            due_date=str(inv.due_date),
            days_overdue=days_overdue
        ))
    
    # Overdue sales orders
    overdue_sales = db.query(SalesOrder).filter(
        SalesOrder.tenant_id == tenant_id,
        SalesOrder.state == 'sale',
        SalesOrder.payment_status != 'paid',
        SalesOrder.due_date < today
    ).all()
    
    for so in overdue_sales:
        contact_name = None
        if so.customer_id:
            contact = db.query(CRMContact).filter(CRMContact.id == so.customer_id).first()
            contact_name = contact.name if contact else None
        
        days_overdue = (today - so.due_date).days if so.due_date else 0
        items.append(schemas.OverdueItem(
            id=str(so.id),
            type='sales_order',
            reference=so.name,
            client_name=contact_name,
            amount=float(so.amount_total or 0),
            due_date=str(so.due_date) if so.due_date else '',
            days_overdue=days_overdue
        ))
    
    # Sort by days overdue (most urgent first)
    items.sort(key=lambda x: x.days_overdue, reverse=True)
    
    return schemas.OverdueAlerts(
        total_overdue_count=len(items),
        total_overdue_amount=sum(i.amount for i in items),
        invoices_overdue=len(overdue_invoices),
        sales_overdue=len(overdue_sales),
        items=items
    )
