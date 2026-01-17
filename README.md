# CRM ERP System

A comprehensive multi-tenant CRM/ERP system built with FastAPI (Python) and React.

## Features

### Core Modules
- **CRM** - Contact management, leads, opportunities, tasks, appointments
- **Sales** - Sales orders, invoices, customer management
- **Purchase** - Purchase orders, vendor bills, vendor management
- **Inventory** - Products, warehouses, stock moves, AVCO costing
- **Finance/Accounting** - Chart of Accounts (Egyptian standards), Journal Entries, Vendor Bills, Customer Invoices

### Accounting Automation
- **Dynamic Account Creation**: Automatically creates ledger accounts when:
  - Warehouse created → Inventory account (105xxx)
  - Customer created → Receivable account (106xxx)
  - Vendor created → Payable account (205xxx)
  
- **Automated Journal Entries**:
  - Purchase confirmation → Debit Inventory, Credit Payables
  - Sales confirmation → Debit COGS + Credit Inventory, Debit Receivable + Credit Revenue

## Tech Stack

### Backend
- Python 3.10+
- FastAPI
- SQLAlchemy (PostgreSQL)
- Pydantic

### Frontend
- React 18
- Vite
- TailwindCSS

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Project Structure
```
crm/
├── backend/
│   ├── main.py              # FastAPI app entry
│   ├── database.py          # Database connection
│   ├── models.py            # All model imports
│   └── modules/
│       ├── core/            # Users, Tenants
│       ├── crm/             # Contacts, Leads
│       ├── sales/           # Sales Orders
│       ├── purchase/        # Purchase Orders
│       ├── inventory/       # Products, Warehouses
│       └── finance/         # Accounting, Invoices
└── frontend/
    └── src/
        └── components/      # React components
```

## License
MIT
