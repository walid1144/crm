CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TENANTS (Companies)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    plan VARCHAR(20) DEFAULT 'basic',
    logo_url VARCHAR(255),
    brand_color VARCHAR(50) DEFAULT '#2563eb',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'admin',
    UNIQUE(tenant_id, email)
);

-- 3. CRM: CONTACTS
CREATE TABLE crm_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    tags TEXT,
    status VARCHAR(50) DEFAULT 'lead',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. CRM: NOTES
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    contact_id UUID REFERENCES crm_contacts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. ERP: TRANSACTIONS
CREATE TABLE erp_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    amount DECIMAL(10,2),
    type VARCHAR(20), -- 'income' or 'expense'
    description TEXT,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. ERP: INVOICES
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    contact_id UUID REFERENCES crm_contacts(id),
    status VARCHAR(20) DEFAULT 'draft',
    total_amount DECIMAL(10, 2) DEFAULT 0.00,
    subtotal DECIMAL(10, 2) DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    apply_tax BOOLEAN DEFAULT FALSE,
    tax_rate DECIMAL(5, 2) DEFAULT 14.00,
    apply_discount_notice BOOLEAN DEFAULT FALSE,
    discount_notice_rate DECIMAL(5, 2) DEFAULT 1.00,
    due_date TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. ERP: INVOICE ITEMS
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    product_code VARCHAR(50),
    description TEXT,
    quantity DECIMAL(10, 2) DEFAULT 1.0,
    unit_price DECIMAL(10, 2) DEFAULT 0.00,
    discount_percentage DECIMAL(5, 2) DEFAULT 0.00,
    amount DECIMAL(10, 2) DEFAULT 0.00
);


