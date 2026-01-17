from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from decimal import Decimal

# ============ Sales Reports ============
class SalesSummary(BaseModel):
    total_revenue: float
    total_orders: int
    confirmed_orders: int
    draft_orders: int
    average_order_value: float
    top_products: List[dict]
    revenue_by_date: List[dict]
    sales_by_user: List[dict] = []  # Sales performance by staff member

# ============ Finance Reports ============
class FinanceSummary(BaseModel):
    total_income: float
    total_expense: float
    net_profit: float
    pending_invoices: int
    paid_invoices: int
    invoice_by_status: dict
    transactions_by_type: List[dict]
    income_by_date: List[dict] = []  # Daily income breakdown
    expense_by_date: List[dict] = []  # Daily expense breakdown
    recent_transactions: List[dict] = []  # Recent transaction list
    expenses_by_user: List[dict] = []  # Expenses by staff member

# ============ Inventory Reports ============
class InventorySummary(BaseModel):
    total_products: int
    total_stock_value: float
    low_stock_products: List[dict]
    warehouses: List[dict]
    recent_movements: List[dict]

# ============ CRM Reports ============
class CRMSummary(BaseModel):
    total_contacts: int
    contacts_by_status: dict
    new_contacts_this_month: int
    tasks_pending: int
    tasks_completed: int
    upcoming_appointments: int

# ============ Accounts Receivable Report ============
class ReceivableItem(BaseModel):
    id: str
    type: str  # 'invoice' or 'sales_order'
    reference: str
    client_name: Optional[str] = None
    staff_email: Optional[str] = None
    amount: float
    amount_paid: float = 0
    payment_status: str
    due_date: Optional[str] = None
    created_at: str

class AccountsReceivable(BaseModel):
    total_receivable: float
    total_paid: float
    total_unpaid: float
    invoices_summary: dict  # {paid_count, unpaid_count, paid_amount, unpaid_amount}
    sales_summary: dict  # {paid_count, unpaid_count, paid_amount, unpaid_amount}
    by_staff: List[dict]  # Grouped by staff member
    items: List[ReceivableItem]  # All items list

# ============ Profit & Loss Report ============
class ProfitLossReport(BaseModel):
    period_start: str
    period_end: str
    gross_sales: float
    discount_amount: float
    returns_amount: float
    net_sales: float
    income_breakdown: List[dict]  # {category, amount}
    total_expenses: float
    expense_breakdown: List[dict]  # {category, amount}
    gross_profit: float
    net_profit: float
    profit_margin: float  # percentage
    avg_selling_price: float = 0.0
    sell_through_rate: float = 0.0
    profit_margin: float  # percentage

# ============ Cash Flow Report ============
class CashFlowReport(BaseModel):
    total_inflows: float
    total_outflows: float
    net_cash_flow: float
    cash_by_date: List[dict]  # {date, inflow, outflow, balance}
    inflows_by_type: List[dict]  # {type, amount}
    outflows_by_type: List[dict]  # {type, amount}

# ============ Overdue Alerts ============
class OverdueItem(BaseModel):
    id: str
    type: str  # 'invoice' or 'sales_order'
    reference: str
    client_name: Optional[str] = None
    amount: float
    due_date: str
    days_overdue: int

class OverdueAlerts(BaseModel):
    total_overdue_count: int
    total_overdue_amount: float
    invoices_overdue: int
    sales_overdue: int
    items: List[OverdueItem]
