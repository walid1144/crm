"""
Accounting Models for Egyptian Accounting Standards (EAS)
Implements double-entry bookkeeping with VAT, WHT, and Table Tax support
"""
from sqlalchemy import Column, String, ForeignKey, Text, TIMESTAMP, text, Boolean, DECIMAL, Integer, Date, Table
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from database import Base

# Many-to-many relationship for taxes on move lines
move_line_tax_rel = Table(
    'account_move_line_tax_rel',
    Base.metadata,
    Column('move_line_id', UUID(as_uuid=True), ForeignKey('account_move_line.id', ondelete='CASCADE')),
    Column('tax_id', UUID(as_uuid=True), ForeignKey('account_tax.id', ondelete='CASCADE'))
)


class AccountAccount(Base):
    """
    Chart of Accounts - Egyptian Coding System
    Class 1: Assets (101-108)
    Class 2: Liabilities & Equity (201-206)
    Class 3: Expenses (301-304)
    Class 4: Revenues (401-402)
    """
    __tablename__ = "account_account"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    code = Column(String(20), nullable=False)  # e.g., "101001"
    name = Column(String(255), nullable=False)  # e.g., "CIB Bank - EGP"
    name_ar = Column(String(255), nullable=True)  # Arabic name for RTL support
    
    # Account Types
    account_type = Column(String(50), server_default=text("'regular'"))  # view, receivable, payable, liquidity, regular
    
    # Hierarchy
    parent_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)
    
    # Currency (EGP default)
    currency = Column(String(3), server_default=text("'EGP'"))
    
    # Reconciliation (for bank/receivable/payable matching)
    reconcile = Column(Boolean, server_default=text("FALSE"))
    
    # Active flag
    is_active = Column(Boolean, server_default=text("TRUE"))
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Self-referential relationship for hierarchy
    children = relationship("AccountAccount", back_populates="parent", cascade="all, delete-orphan")
    parent = relationship("AccountAccount", back_populates="children", remote_side=[id])


class AccountTax(Base):
    """
    Tax Rules for Egypt
    - VAT 14% (Standard), 0% (Export/Exempt)
    - WHT -1% (Services), -3% (Consultancy) - Negative = deducted
    - Table Tax (applied before VAT for specific goods)
    """
    __tablename__ = "account_tax"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    name = Column(String(100), nullable=False)  # e.g., "VAT 14%"
    name_ar = Column(String(100), nullable=True)  # Arabic name
    
    # Tax amount (percentage or fixed)
    amount = Column(DECIMAL(10, 4), default=0.0)  # e.g., 14.0 for VAT, -1.0 for WHT
    amount_type = Column(String(20), default="percent")  # percent, fixed
    
    # Usage context
    type_tax_use = Column(String(20), default="sale")  # sale, purchase, none
    
    # Table Tax: If true, this tax amount is included in the base for subsequent taxes
    include_base_amount = Column(Boolean, default=False)
    
    # Sequence for calculation order
    sequence = Column(Integer, default=10)
    
    # Active flag
    is_active = Column(Boolean, default=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


class AccountJournal(Base):
    """
    Journals to categorize transactions
    - Sales Journal
    - Purchase Journal
    - Bank Journal
    - Cash Journal
    - Miscellaneous
    """
    __tablename__ = "account_journal"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    name = Column(String(100), nullable=False)  # e.g., "Sales Journal"
    name_ar = Column(String(100), nullable=True)
    code = Column(String(10), nullable=False)  # e.g., "SAL", "PUR", "BNK"
    journal_type = Column(String(20), default="general")  # sale, purchase, bank, cash, general
    
    # Default accounts
    default_debit_account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)
    default_credit_account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)
    
    # Currency
    currency = Column(String(3), default="EGP")
    
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


class AccountMove(Base):
    """
    Journal Entry Header
    The main transaction record (invoice, bill, payment, manual entry)
    """
    __tablename__ = "account_move"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    
    # Reference
    name = Column(String(50), nullable=True)  # Auto-generated sequence
    ref = Column(String(255), nullable=True)  # External reference
    date = Column(Date, nullable=False)
    
    # Journal
    journal_id = Column(UUID(as_uuid=True), ForeignKey("account_journal.id"), nullable=True)
    
    # Move type
    move_type = Column(String(30), default="entry")  # entry, out_invoice, out_refund, in_invoice, in_refund
    
    # Partner (Customer/Vendor)
    partner_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)
    
    # State
    state = Column(String(20), default="draft")  # draft, posted, cancelled
    
    # Amounts (calculated)
    amount_untaxed = Column(DECIMAL(15, 2), default=0.0)
    amount_tax = Column(DECIMAL(15, 2), default=0.0)
    amount_total = Column(DECIMAL(15, 2), default=0.0)
    amount_residual = Column(DECIMAL(15, 2), default=0.0) # Amount Due
    
    # Currency & Exchange Rate
    currency = Column(String(3), default="EGP")
    exchange_rate = Column(DECIMAL(10, 6), default=1.0)  # Rate at transaction date
    
    # E-Invoicing (ETA/Manzooma - Future proofing)
    eta_uuid = Column(String(100), nullable=True)  # UUID from Tax Authority
    eta_status = Column(String(20), default="pending")  # pending, submitted, valid, invalid
    eta_submission_date = Column(TIMESTAMP, nullable=True)
    
    # Link to legacy invoice if migrated
    legacy_invoice_id = Column(UUID(as_uuid=True), ForeignKey("invoices.id"), nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    posted_at = Column(TIMESTAMP, nullable=True)
    
    # Check payment status
    payment_state = Column(String(20), default="not_paid") # not_paid, partial, paid

    # Relationships
    lines = relationship("AccountMoveLine", back_populates="move", cascade="all, delete-orphan")
    journal = relationship("AccountJournal")


class AccountMoveLine(Base):
    """
    Journal Entry Lines (Items)
    Each line represents a debit or credit to an account
    """
    __tablename__ = "account_move_line"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    move_id = Column(UUID(as_uuid=True), ForeignKey("account_move.id", ondelete="CASCADE"), nullable=False)
    
    # Account
    account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=False)
    
    # Partner (for receivable/payable accounts)
    partner_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)
    
    # Description
    name = Column(String(500), nullable=True)
    
    # Amounts - double-entry (only one should be non-zero)
    debit = Column(DECIMAL(15, 2), default=0.0)
    credit = Column(DECIMAL(15, 2), default=0.0)
    balance = Column(DECIMAL(15, 2), default=0.0)  # debit - credit
    
    # Quantity/Price for invoice lines
    quantity = Column(DECIMAL(10, 4), default=1.0)
    price_unit = Column(DECIMAL(15, 4), default=0.0)
    discount = Column(DECIMAL(5, 2), default=0.0)  # Percentage
    
    # Taxes applied to this line
    taxes = relationship("AccountTax", secondary=move_line_tax_rel)
    
    # Reconciliation
    is_reconciled = Column(Boolean, default=False)
    reconcile_ref = Column(String(100), nullable=True)  # Matching reference
    
    # Date (same as move date usually)
    date = Column(Date, nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Relationships
    move = relationship("AccountMove", back_populates="lines")
    account = relationship("AccountAccount")


class AccountPayment(Base):
    """
    Payment records for tracking customer receipts and vendor payments
    """
    __tablename__ = "account_payment"
    
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    
    # Payment details
    name = Column(String(50), nullable=True)  # Auto-generated
    date = Column(Date, nullable=False)
    amount = Column(DECIMAL(15, 2), nullable=False)
    
    # Type
    payment_type = Column(String(20), default="inbound")  # inbound (receipt), outbound (payment)
    partner_type = Column(String(20), default="customer")  # customer, supplier
    
    # Partner
    partner_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)
    
    # Payment method
    payment_method = Column(String(50), default="manual")  # manual, bank_transfer, check
    
    # Journal (Bank/Cash)
    journal_id = Column(UUID(as_uuid=True), ForeignKey("account_journal.id"), nullable=True)
    
    # Linked journal entry
    move_id = Column(UUID(as_uuid=True), ForeignKey("account_move.id"), nullable=True)
    
    # State
    state = Column(String(20), default="draft")  # draft, posted, cancelled
    
    # Memo
    memo = Column(Text, nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
