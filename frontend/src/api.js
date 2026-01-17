const API_URL = "/api";

export const login = async (email, password) => {
    const params = new URLSearchParams();
    params.append('username', email); // OAuth2PasswordRequestForm expects username
    params.append('password', password);

    const response = await fetch(`${API_URL}/token`, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
    });

    if (!response.ok) {
        throw new Error("Login failed");
    }

    return response.json();
};

export const fetchContacts = async (token, contactType = null) => {
    let url = `${API_URL}/contacts/`;
    if (contactType) {
        url += `?contact_type=${contactType}`;
    }
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch contacts");
    }

    return response.json();
};

export const createContact = async (token, contact) => {
    const response = await fetch(`${API_URL}/contacts/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(contact),
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to create contact");
    }
    return response.json();
};

export const fetchNotes = async (token, contactId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/notes`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch notes");
    return response.json();
};

export const createNote = async (token, contactId, content) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content })
    });
    if (!response.ok) throw new Error("Failed to create note");
    return response.json();
};

export const fetchInvoices = async (token) => {
    const response = await fetch(`${API_URL}/invoices/`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch invoices");
    return response.json();
};

export const sendInvoiceEmail = async (token, invoiceId) => {
    const response = await fetch(`${API_URL}/invoices/${invoiceId}/send-email`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to send invoice email");
    return response.json();
};

export const createInvoice = async (token, invoiceData) => {
    const response = await fetch(`${API_URL}/invoices/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(invoiceData),
    });
    if (!response.ok) throw new Error("Failed to create invoice");
    return response.json();
};

export const fetchTransactions = async (token) => {
    const response = await fetch(`${API_URL}/finance/transactions/`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch transactions");
    return response.json();
};

export const fetchAccountingMoves = async (token, type = null) => {
    let url = `${API_URL}/accounting/moves/`;
    if (type) url += `?move_type=${type}`;
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch moves");
    return response.json();
};

export const postInvoice = async (token, invoiceId) => {
    const response = await fetch(`${API_URL}/accounting/moves/${invoiceId}/post`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to post invoice: ${err}`);
    }
    return response.json();
};

export const createTransaction = async (token, transaction) => {
    const response = await fetch(`${API_URL}/transactions/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(transaction),
    });
    if (!response.ok) throw new Error("Failed to create transaction");
    return response.json();
};

export const fetchUsers = async (token) => {
    const response = await fetch(`${API_URL}/users/`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch users");
    return response.json();
};

export const createUser = async (token, user) => {
    // user = { email, password, role }
    const response = await fetch(`${API_URL}/users/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to invite user");
    return response.json();
};

export const deleteUser = async (token, userId) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to delete user");
    return response.json();
};

export const registerTenant = async (name, email, password, plan = "basic") => {
    // 1. Create Tenant
    const tenantResp = await fetch(`${API_URL}/tenants/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, plan })
    });
    if (!tenantResp.ok) {
        const errText = await tenantResp.text();
        console.error("Tenant creation failed:", tenantResp.status, errText);
        throw new Error(`Failed to create tenant: ${tenantResp.status} ${errText}`);
    }
    const tenant = await tenantResp.json();

    // 2. Create Admin User
    // Note: Verify backend accepts query param for tenant_id or if it should be in body.
    // Updated to use public /register endpoint
    const userResp = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenant_id: tenant.id, email, password })
    });
    if (!userResp.ok) throw new Error("Failed to create admin user");
    return await userResp.json();
};



export const fetchTenant = async (token) => {
    const response = await fetch(`${API_URL}/tenants/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch tenant info");
    return response.json();
};

export const updateBranding = async (token, formData) => {
    const response = await fetch(`${API_URL}/tenants/me/branding`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });
    if (!response.ok) throw new Error("Failed to update branding");
    return response.json();
};

export const fetchPages = async (token) => {
    const response = await fetch(`${API_URL}/website/pages`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch pages");
    return response.json();
};

export const createPage = async (token, page) => {
    const response = await fetch(`${API_URL}/website/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(page)
    });
    if (!response.ok) throw new Error("Failed to create page");
    return response.json();
};

export const updatePage = async (token, pageId, updates) => {
    const response = await fetch(`${API_URL}/website/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update page");
    return response.json();
};

export const fetchEmployees = async (token) => {
    const response = await fetch(`${API_URL}/hr/employees`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch employees");
    return response.json();
};

export const createEmployee = async (token, employee) => {
    const response = await fetch(`${API_URL}/hr/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(employee)
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to create employee: ${err || response.statusText}`);
    }
    return response.json();
};

export const updateEmployee = async (token, employeeId, updates) => {
    const response = await fetch(`${API_URL}/hr/employees/${employeeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update employee");
    return response.json();
};

export const fetchDepartments = async (token) => {
    const response = await fetch(`${API_URL}/hr/departments`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch departments");
    return response.json();
};

export const createDepartment = async (token, department) => {
    const response = await fetch(`${API_URL}/hr/departments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(department)
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to create department: ${err || response.statusText}`);
    }
    return response.json();
};

export const fetchJobs = async (token) => {
    const response = await fetch(`${API_URL}/hr/jobs`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch jobs");
    return response.json();
};

export const createJob = async (token, job) => {
    const response = await fetch(`${API_URL}/hr/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(job)
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to create job: ${err || response.statusText}`);
    }
    return response.json();
};

export const fetchPOSConfigs = async (token) => {
    const response = await fetch(`${API_URL}/pos/configs`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch POS configs");
    return response.json();
};

export const createPOSConfig = async (token, config) => {
    const response = await fetch(`${API_URL}/pos/configs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(config)
    });
    if (!response.ok) throw new Error("Failed to create POS config");
    return response.json();
};

export const openPOSSession = async (token, configId) => {
    const response = await fetch(`${API_URL}/pos/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ config_id: configId })
    });
    if (!response.ok) throw new Error("Failed to open POS session");
    return response.json();
};

export const createPOSOrder = async (token, order) => {
    const response = await fetch(`${API_URL}/pos/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(order)
    });
    if (!response.ok) throw new Error("Failed to create order");
    return response.json();
};

export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData
    });
    if (!response.ok) throw new Error("Failed to upload file");
    return response.json();
};

export const fetchProducts = async (token) => {
    const response = await fetch(`${API_URL}/inventory/products`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch products");
    return response.json();
};

export const createProduct = async (token, product) => {
    const response = await fetch(`${API_URL}/inventory/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(product)
    });
    if (!response.ok) throw new Error("Failed to create product");
    return response.json();
};

export const updateProduct = async (token, productId, updates) => {
    const response = await fetch(`${API_URL}/inventory/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update product");
    return response.json();
};

export const fetchWarehouses = async (token) => {
    const response = await fetch(`${API_URL}/inventory/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch warehouses");
    return response.json();
};

export const createWarehouse = async (token, warehouse) => {
    const response = await fetch(`${API_URL}/inventory/warehouses`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(warehouse)
    });
    if (!response.ok) throw new Error("Failed to create warehouse");
    return response.json();
};

export const createStockMove = async (token, move) => {
    const response = await fetch(`${API_URL}/inventory/moves`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(move)
    });
    if (!response.ok) throw new Error("Failed to update stock");
    return response.json();
};

export const fetchProjects = async (token) => {
    const response = await fetch(`${API_URL}/projects/`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch projects");
    return response.json();
};

export const createProject = async (token, project) => {
    const response = await fetch(`${API_URL}/projects/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(project)
    });
    if (!response.ok) throw new Error("Failed to create project");
    return response.json();
};

export const fetchProjectStages = async (token, projectId) => {
    const response = await fetch(`${API_URL}/projects/${projectId}/stages`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
    });
    if (!response.ok) throw new Error("Failed to fetch stages");
    return response.json();
};

export const createProjectStage = async (token, stage) => {
    const response = await fetch(`${API_URL}/projects/stages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(stage)
    });
    if (!response.ok) throw new Error("Failed to create stage");
    return response.json();
};

export const fetchTasks = async (token, projectId) => {
    const response = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
    });
    if (!response.ok) throw new Error("Failed to fetch tasks");
    return response.json();
};

export const createTask = async (token, task) => {
    const response = await fetch(`${API_URL}/projects/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(task)
    });
    if (!response.ok) throw new Error("Failed to create task");
    return response.json();
};

export const updateTask = async (token, taskId, updates) => {
    const response = await fetch(`${API_URL}/projects/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update task");
    return response.json();
};

export const fetchSalesOrders = async (token) => {
    const response = await fetch(`${API_URL}/sales/orders`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch sales orders");
    return response.json();
};

export const fetchSalesOrder = async (token, id) => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch order");
    return response.json();
};

export const createSalesOrder = async (token, order) => {
    const response = await fetch(`${API_URL}/sales/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(order)
    });
    if (!response.ok) throw new Error("Failed to create sales order");
    return response.json();
};

export const confirmSalesOrder = async (token, id) => {
    const response = await fetch(`${API_URL}/sales/orders/${id}/confirm`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to confirm order");
    return response.json();
};

export const updateSalesOrder = async (token, id, updates) => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update sales order");
    return response.json();
};

export const fetchPurchaseOrders = async (token) => {
    const response = await fetch(`${API_URL}/purchase/orders`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch purchase orders");
    return response.json();
};

export const createPurchaseOrder = async (token, order) => {
    const response = await fetch(`${API_URL}/purchase/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(order)
    });
    if (!response.ok) throw new Error("Failed to create purchase order");
    return response.json();
};

export const confirmPurchaseOrder = async (token, id) => {
    const response = await fetch(`${API_URL}/purchase/orders/${id}/confirm`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to confirm purchase order");
    return response.json();
};

// ============ CRM Tasks ============
export const fetchCRMTasks = async (token, contactId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch contact tasks");
    return response.json();
};

export const createCRMTask = async (token, contactId, task) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(task)
    });
    if (!response.ok) throw new Error("Failed to create task");
    return response.json();
};

export const updateCRMTask = async (token, contactId, taskId, updates) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update task");
    return response.json();
};

export const deleteCRMTask = async (token, contactId, taskId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/tasks/${taskId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete task");
    return response.json();
};

// ============ CRM Appointments ============
export const fetchAppointments = async (token, contactId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch appointments");
    return response.json();
};

export const createAppointment = async (token, contactId, appointment) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(appointment)
    });
    if (!response.ok) throw new Error("Failed to create appointment");
    return response.json();
};

export const updateAppointment = async (token, contactId, appointmentId, updates) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/appointments/${appointmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update appointment");
    return response.json();
};

export const deleteAppointment = async (token, contactId, appointmentId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/appointments/${appointmentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete appointment");
    return response.json();
};

// ============ CRM Activity Timeline ============
export const fetchContactActivity = async (token, contactId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/activity`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch activity");
    return response.json();
};

// ============ Reports & Analytics ============
export const fetchSalesSummary = async (token, dateFrom = null, dateTo = null) => {
    let url = `${API_URL}/reports/sales-summary`;
    const params = new URLSearchParams();
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);
    if (params.toString()) url += `?${params.toString()}`;

    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch sales summary");
    return response.json();
};

export const fetchFinanceSummary = async (token, dateFrom = null, dateTo = null) => {
    let url = `${API_URL}/reports/finance-summary`;
    const params = new URLSearchParams();
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);
    if (params.toString()) url += `?${params.toString()}`;

    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch finance summary");
    return response.json();
};

export const fetchInventorySummary = async (token) => {
    const response = await fetch(`${API_URL}/reports/inventory-summary`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch inventory summary");
    return response.json();
};

export const fetchCRMSummary = async (token) => {
    const response = await fetch(`${API_URL}/reports/crm-summary`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch CRM summary");
    return response.json();
};

export const fetchAccountsReceivable = async (token) => {
    const response = await fetch(`${API_URL}/reports/accounts-receivable`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch accounts receivable");
    return response.json();
};

export const fetchProfitLoss = async (token, dateFrom = null, dateTo = null) => {
    let url = `${API_URL}/accounting/reports/profit-loss`;
    const params = new URLSearchParams();
    if (dateFrom) params.append('from_date', dateFrom);
    if (dateTo) params.append('to_date', dateTo);
    if (params.toString()) url += `?${params.toString()}`;

    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch profit & loss");
    return response.json();
};

export const fetchTrialBalance = async (token, dateFrom = null, dateTo = null) => {
    let url = `${API_URL}/accounting/reports/trial-balance`;
    const params = new URLSearchParams();
    if (dateFrom) params.append('from_date', dateFrom);
    if (dateTo) params.append('to_date', dateTo);
    if (params.toString()) url += `?${params.toString()}`;

    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch trial balance");
    return response.json();
};

export const fetchCashFlow = async (token) => {
    const response = await fetch(`${API_URL}/reports/cash-flow`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch cash flow");
    return response.json();
};

export const fetchOverdueAlerts = async (token) => {
    const response = await fetch(`${API_URL}/reports/overdue-alerts`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch overdue alerts");
    return response.json();
};

// ============ Data Management ============
export const resetTenantData = async (token) => {
    const response = await fetch(`${API_URL}/tenants/me/reset-data`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to reset data");
    return response.json();
};

// ============ HR MODULE ============
// Contracts
export const fetchContracts = async (token, employeeId = null) => {
    const url = employeeId ? `${API_URL}/hr/contracts?employee_id=${employeeId}` : `${API_URL}/hr/contracts`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch contracts");
    return response.json();
};

export const createContract = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/contracts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create contract");
    return response.json();
};

// Applicants
export const fetchApplicants = async (token, jobId = null) => {
    const url = jobId ? `${API_URL}/hr/applicants?job_id=${jobId}` : `${API_URL}/hr/applicants`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch applicants");
    return response.json();
};

export const createApplicant = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/applicants`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create applicant");
    return response.json();
};

export const updateApplicantStage = async (token, applicantId, stage) => {
    const response = await fetch(`${API_URL}/hr/applicants/${applicantId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ stage })
    });
    if (!response.ok) throw new Error("Failed to update applicant");
    return response.json();
};

export const hireApplicant = async (token, applicantId) => {
    const response = await fetch(`${API_URL}/hr/applicants/${applicantId}/hire`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to hire applicant");
    return response.json();
};

// Leave Types
export const fetchLeaveTypes = async (token) => {
    const response = await fetch(`${API_URL}/hr/leave-types`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch leave types");
    return response.json();
};

export const createLeaveType = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/leave-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create leave type");
    return response.json();
};

// Leaves
export const fetchLeaves = async (token, employeeId = null, state = null) => {
    let url = `${API_URL}/hr/leaves`;
    const params = [];
    if (employeeId) params.push(`employee_id=${employeeId}`);
    if (state) params.push(`state=${state}`);
    if (params.length) url += `?${params.join('&')}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch leaves");
    return response.json();
};

export const requestLeave = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/leaves`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to request leave");
    return response.json();
};

export const approveLeave = async (token, leaveId) => {
    const response = await fetch(`${API_URL}/hr/leaves/${leaveId}/approve`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to approve leave");
    return response.json();
};

export const refuseLeave = async (token, leaveId) => {
    const response = await fetch(`${API_URL}/hr/leaves/${leaveId}/refuse`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to refuse leave");
    return response.json();
};

// Attendance
export const fetchAttendance = async (token, employeeId = null) => {
    const url = employeeId ? `${API_URL}/hr/attendance?employee_id=${employeeId}` : `${API_URL}/hr/attendance`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch attendance");
    return response.json();
};

export const getAttendanceStatus = async (token, employeeId) => {
    const response = await fetch(`${API_URL}/hr/attendance/status/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to get attendance status");
    return response.json();
};

export const checkIn = async (token, employeeId) => {
    const response = await fetch(`${API_URL}/hr/attendance/check-in/${employeeId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to check in");
    return response.json();
};

export const checkOut = async (token, attendanceId) => {
    const response = await fetch(`${API_URL}/hr/attendance/check-out/${attendanceId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to check out");
    return response.json();
};

// Salary Rules
export const fetchSalaryRules = async (token) => {
    const response = await fetch(`${API_URL}/hr/salary-rules`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch salary rules");
    return response.json();
};

export const createSalaryRule = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/salary-rules`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create salary rule");
    return response.json();
};

// Salary Structures
export const fetchSalaryStructures = async (token) => {
    const response = await fetch(`${API_URL}/hr/salary-structures`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch salary structures");
    return response.json();
};

export const createSalaryStructure = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/salary-structures`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create salary structure");
    return response.json();
};

// Payslips
export const fetchPayslips = async (token, employeeId = null) => {
    const url = employeeId ? `${API_URL}/hr/payslips?employee_id=${employeeId}` : `${API_URL}/hr/payslips`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch payslips");
    return response.json();
};

export const generatePayslip = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/payslips`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to generate payslip");
    return response.json();
};

export const fetchPayslipLines = async (token, payslipId) => {
    const response = await fetch(`${API_URL}/hr/payslips/${payslipId}/lines`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch payslip lines");
    return response.json();
};

export const confirmPayslip = async (token, payslipId) => {
    const response = await fetch(`${API_URL}/hr/payslips/${payslipId}/confirm`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to confirm payslip");
    return response.json();
};

// ============ APPRAISALS ============
export const fetchAppraisals = async (token, employeeId = null, managerId = null, state = null) => {
    let url = `${API_URL}/hr/appraisals`;
    const params = [];
    if (employeeId) params.push(`employee_id=${employeeId}`);
    if (managerId) params.push(`manager_id=${managerId}`);
    if (state) params.push(`state=${state}`);
    if (params.length) url += `?${params.join('&')}`;

    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch appraisals");
    return response.json();
};

export const fetchAppraisal = async (token, appraisalId) => {
    const response = await fetch(`${API_URL}/hr/appraisals/${appraisalId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch appraisal");
    return response.json();
};

export const createAppraisal = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/appraisals`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create appraisal");
    return response.json();
};

export const updateAppraisal = async (token, appraisalId, updates) => {
    const response = await fetch(`${API_URL}/hr/appraisals/${appraisalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update appraisal");
    return response.json();
};

export const deleteAppraisal = async (token, appraisalId) => {
    const response = await fetch(`${API_URL}/hr/appraisals/${appraisalId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete appraisal");
    return response.json();
};

export const fetchEmployeeAppraisals = async (token, employeeId) => {
    const response = await fetch(`${API_URL}/hr/employees/${employeeId}/appraisals`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch employee appraisals");
    return response.json();
};

// ============ APPRAISAL GOALS ============
export const fetchGoals = async (token, employeeId = null, appraisalId = null) => {
    let url = `${API_URL}/hr/goals`;
    const params = [];
    if (employeeId) params.push(`employee_id=${employeeId}`);
    if (appraisalId) params.push(`appraisal_id=${appraisalId}`);
    if (params.length) url += `?${params.join('&')}`;

    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch goals");
    return response.json();
};

export const fetchGoal = async (token, goalId) => {
    const response = await fetch(`${API_URL}/hr/goals/${goalId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch goal");
    return response.json();
};

export const createGoal = async (token, data) => {
    const response = await fetch(`${API_URL}/hr/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create goal");
    return response.json();
};

export const updateGoal = async (token, goalId, updates) => {
    const response = await fetch(`${API_URL}/hr/goals/${goalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update goal");
    return response.json();
};

export const deleteGoal = async (token, goalId) => {
    const response = await fetch(`${API_URL}/hr/goals/${goalId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete goal");
    return response.json();
};

// ============ CRM PIPELINE - STAGES ============
export const fetchStages = async (token) => {
    const response = await fetch(`${API_URL}/stages/`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch stages");
    return response.json();
};

export const createStage = async (token, data) => {
    const response = await fetch(`${API_URL}/stages/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create stage");
    return response.json();
};

// ============ CRM PIPELINE - LEADS/OPPORTUNITIES ============
export const fetchLeads = async (token, stageId = null, userId = null, partnerId = null) => {
    let url = `${API_URL}/leads/`;
    const params = [];
    if (stageId) params.push(`stage_id=${stageId}`);
    if (userId) params.push(`user_id=${userId}`);
    if (partnerId) params.push(`partner_id=${partnerId}`);
    if (params.length) url += `?${params.join('&')}`;

    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch leads");
    return response.json();
};

export const fetchLead = async (token, leadId) => {
    const response = await fetch(`${API_URL}/leads/${leadId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch lead");
    return response.json();
};

export const createLead = async (token, data) => {
    const response = await fetch(`${API_URL}/leads/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to create lead");
    return response.json();
};

export const updateLead = async (token, leadId, updates) => {
    const response = await fetch(`${API_URL}/leads/${leadId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update lead");
    return response.json();
};

export const moveLeadToStage = async (token, leadId, stageId) => {
    const response = await fetch(`${API_URL}/leads/${leadId}/stage?stage_id=${stageId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to move lead");
    return response.json();
};

export const deleteLead = async (token, leadId) => {
    const response = await fetch(`${API_URL}/leads/${leadId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete lead");
    return response.json();
};

// ============ CUSTOMER 360 VIEW ============
export const fetchContactSummary = async (token, contactId) => {
    const response = await fetch(`${API_URL}/contacts/${contactId}/summary`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch contact summary");
    return response.json();
};

// ============ USER MANAGEMENT ============
export const getCurrentUser = async (token) => {
    const response = await fetch(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch current user");
    return response.json();
};

export const updateUserPermissions = async (token, userId, updates) => {
    const response = await fetch(`${API_URL}/users/${userId}/permissions`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to update permissions");
    }
    return response.json();
};

// ============ CALENDAR ============
export const fetchCalendarEvents = async (token, start, end, myCalendar = true) => {
    const params = new URLSearchParams({ start, end, my_calendar: myCalendar });
    const response = await fetch(`${API_URL}/calendar/events/aggregated?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch calendar events");
    return response.json();
};

export const createCalendarEvent = async (token, event) => {
    const response = await fetch(`${API_URL}/calendar/events`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(event)
    });
    if (!response.ok) throw new Error("Failed to create event");
    return response.json();
};

export const updateCalendarEvent = async (token, eventId, updates) => {
    const response = await fetch(`${API_URL}/calendar/events/${eventId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error("Failed to update event");
    return response.json();
};

export const deleteCalendarEvent = async (token, eventId) => {
    const response = await fetch(`${API_URL}/calendar/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete event");
    return response.json();
};

export const checkUserAvailability = async (token, userId, start, end) => {
    const params = new URLSearchParams({ start, end });
    const response = await fetch(`${API_URL}/calendar/availability/${userId}?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to check availability");
    return response.json();
};

// ============ ACCOUNTING MODULE ============

// Chart of Accounts
export const fetchAccounts = async (token, accountType = null) => {
    let url = `${API_URL}/accounting/accounts/`;
    if (accountType) url += `?account_type=${accountType}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch accounts");
    return response.json();
};

export const fetchAccountTree = async (token) => {
    const response = await fetch(`${API_URL}/accounting/accounts/tree/`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch account tree");
    return response.json();
};

export const createAccount = async (token, account) => {
    const response = await fetch(`${API_URL}/accounting/accounts/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(account)
    });
    if (!response.ok) throw new Error("Failed to create account");
    return response.json();
};

export const seedEgyptCOA = async (token) => {
    const response = await fetch(`${API_URL}/accounting/seed/egypt-coa/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to seed Chart of Accounts");
    return response.json();
};

// Taxes
export const fetchTaxes = async (token, typeTaxUse = null) => {
    let url = `${API_URL}/accounting/taxes/`;
    if (typeTaxUse) url += `?type_tax_use=${typeTaxUse}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch taxes");
    return response.json();
};

export const createTax = async (token, tax) => {
    const response = await fetch(`${API_URL}/accounting/taxes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(tax)
    });
    if (!response.ok) throw new Error("Failed to create tax");
    return response.json();
};

export const seedEgyptTaxes = async (token) => {
    const response = await fetch(`${API_URL}/accounting/seed/egypt-taxes/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to seed taxes");
    return response.json();
};

export const calculateTaxes = async (token, baseAmount, taxIds) => {
    const params = new URLSearchParams({ base_amount: baseAmount });
    taxIds.forEach(id => params.append('tax_ids', id));
    const response = await fetch(`${API_URL}/accounting/taxes/calculate/?${params}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to calculate taxes");
    return response.json();
};

// Journals
export const fetchJournals = async (token, journalType = null) => {
    let url = `${API_URL}/accounting/journals/`;
    if (journalType) url += `?journal_type=${journalType}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch journals");
    return response.json();
};

export const seedJournals = async (token) => {
    const response = await fetch(`${API_URL}/accounting/seed/journals/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to seed journals");
    return response.json();
};

// Journal Entries (Moves)
export const fetchJournalEntries = async (token, state = null, moveType = null) => {
    let url = `${API_URL}/accounting/moves/`;
    const params = new URLSearchParams();
    if (state) params.append('state', state);
    if (moveType) params.append('move_type', moveType);
    if (params.toString()) url += `?${params.toString()}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch journal entries");
    return response.json();
};

export const createJournalEntry = async (token, entry) => {
    const response = await fetch(`${API_URL}/accounting/moves/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(entry)
    });
    if (!response.ok) throw new Error("Failed to create journal entry");
    return response.json();
};

export const postJournalEntry = async (token, entryId) => {
    const response = await fetch(`${API_URL}/accounting/moves/${entryId}/post`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to post journal entry");
    }
    return response.json();
};

export const cancelJournalEntry = async (token, entryId) => {
    const response = await fetch(`${API_URL}/accounting/moves/${entryId}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to cancel journal entry");
    return response.json();
};

// Payments
export const fetchPayments = async (token, paymentType = null) => {
    let url = `${API_URL}/accounting/payments/`;
    if (paymentType) url += `?payment_type=${paymentType}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Failed to fetch payments");
    return response.json();
};

export const createPayment = async (token, payment) => {
    const response = await fetch(`${API_URL}/accounting/payments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payment)
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to create payment: ${err}`);
    }
    return response.json();
};

// Financial Reports
export const fetchBalanceSheet = async (token, asOfDate) => {
    const response = await fetch(`${API_URL}/accounting/reports/balance-sheet?as_of_date=${asOfDate}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch balance sheet");
    return response.json();
};

export const fetchAccountingProfitLoss = async (token, fromDate, toDate) => {
    const response = await fetch(`${API_URL}/accounting/reports/profit-loss?from_date=${fromDate}&to_date=${toDate}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch profit & loss");
    return response.json();
};

export const fetchPartnerLedger = async (token, partnerId, fromDate, toDate) => {
    const response = await fetch(`${API_URL}/accounting/reports/partner-ledger/${partnerId}?from_date=${fromDate}&to_date=${toDate}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch partner ledger");
    return response.json();
};

export const fetchTaxReport = async (token, fromDate, toDate) => {
    const response = await fetch(`${API_URL}/accounting/reports/tax-report?from_date=${fromDate}&to_date=${toDate}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch tax report");
    return response.json();
};

export const fetchGeneralLedger = async (token, accountId, fromDate, toDate) => {
    const response = await fetch(`${API_URL}/accounting/reports/general-ledger/${accountId}?from_date=${fromDate}&to_date=${toDate}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch general ledger");
    return response.json();
};

export const createInvoiceFromOrder = async (token, orderId) => {
    const response = await fetch(`${API_URL}/sales/orders/${orderId}/create-invoice`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Failed to create invoice: ${err}`);
    }
    return response.json();
};

export const fetchAccountJournals = async (token) => {
    const response = await fetch(`${API_URL}/accounting/journals/`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to fetch journals");
    return response.json();
};
