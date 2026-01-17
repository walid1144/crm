import React, { useState, useEffect } from 'react';
import { fetchSalesSummary, fetchFinanceSummary, fetchInventorySummary, fetchCRMSummary, fetchProducts, fetchAccountsReceivable, fetchProfitLoss, fetchCashFlow } from '../../api';

const ReportsDashboard = ({ token }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Date range filters
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    // Product search filter
    const [productSearch, setProductSearch] = useState('');
    const [allProducts, setAllProducts] = useState([]);

    const [salesData, setSalesData] = useState({ total_revenue: 0, total_orders: 0, confirmed_orders: 0, draft_orders: 0, average_order_value: 0, top_products: [], revenue_by_date: [], sales_by_user: [] });
    const [financeData, setFinanceData] = useState({
        total_income: 0, total_expense: 0, net_profit: 0, pending_invoices: 0, paid_invoices: 0,
        invoice_by_status: {}, transactions_by_type: [],
        income_by_date: [], expense_by_date: [], recent_transactions: [], expenses_by_user: []
    });
    const [inventoryData, setInventoryData] = useState({ total_products: 0, total_stock_value: 0, low_stock_products: [], warehouses: [], recent_movements: [] });
    const [crmData, setCrmData] = useState({ total_contacts: 0, contacts_by_status: {}, new_contacts_this_month: 0, tasks_pending: 0, tasks_completed: 0, upcoming_appointments: 0 });
    const [receivablesData, setReceivablesData] = useState({
        total_receivable: 0, total_paid: 0, total_unpaid: 0,
        invoices_summary: {}, sales_summary: {}, by_staff: [], items: []
    });
    const [plData, setPlData] = useState({
        total_income: 0, total_expenses: 0, gross_profit: 0, net_profit: 0, profit_margin: 0,
        income_breakdown: [], expense_breakdown: [], period_start: '', period_end: ''
    });
    const [cashFlowData, setCashFlowData] = useState({
        total_inflows: 0, total_outflows: 0, net_cash_flow: 0,
        cash_by_date: [], inflows_by_type: [], outflows_by_type: []
    });

    useEffect(() => {
        loadAllData();
    }, [token]);

    const loadAllData = async (fromDate = null, toDate = null) => {
        setLoading(true);
        setError(null);

        // Load each report independently to handle individual failures
        try {
            const sales = await fetchSalesSummary(token, fromDate, toDate);
            setSalesData(sales);
        } catch (err) {
            console.error("Failed to load sales:", err);
        }

        try {
            const finance = await fetchFinanceSummary(token, fromDate, toDate);
            setFinanceData(finance);
        } catch (err) {
            console.error("Failed to load finance:", err);
        }

        try {
            const inventory = await fetchInventorySummary(token);
            setInventoryData(inventory);
        } catch (err) {
            console.error("Failed to load inventory:", err);
        }

        try {
            const crm = await fetchCRMSummary(token);
            setCrmData(crm);
        } catch (err) {
            console.error("Failed to load CRM:", err);
        }

        // Fetch all products for search/filter
        try {
            const products = await fetchProducts(token);
            setAllProducts(products);
        } catch (err) {
            console.error("Failed to load products:", err);
        }

        // Fetch accounts receivable
        try {
            const receivables = await fetchAccountsReceivable(token);
            setReceivablesData(receivables);
        } catch (err) {
            console.error("Failed to load receivables:", err);
        }

        // Fetch P&L Report
        try {
            const pl = await fetchProfitLoss(token, fromDate, toDate);
            setPlData(pl);
        } catch (err) {
            console.error("Failed to load P&L:", err);
        }

        // Fetch Cash Flow
        try {
            const cf = await fetchCashFlow(token);
            setCashFlowData(cf);
        } catch (err) {
            console.error("Failed to load cash flow:", err);
        }

        setLoading(false);
    };

    const handleApplyFilter = () => {
        loadAllData(dateFrom || null, dateTo || null);
    };

    const handleClearFilter = () => {
        setDateFrom('');
        setDateTo('');
        loadAllData(null, null);
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading analytics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">📊 Reports & Analytics</h1>
                <p className="text-gray-500 mt-1">Real-time insights across your business</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl shadow-sm w-fit flex-wrap">
                {['Overview', 'Sales', 'Finance', 'P&L', 'Cash Flow', 'Receivables', 'Inventory', 'CRM'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase())}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.toLowerCase()
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Date Range Filter */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-wrap items-center gap-4">
                <span className="text-sm font-medium text-gray-700">📅 Filter by Date:</span>
                <div className="flex items-center gap-2">
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="From"
                    />
                    <span className="text-gray-400">to</span>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="To"
                    />
                </div>
                <button
                    onClick={handleApplyFilter}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
                >
                    Apply Filter
                </button>
                {(dateFrom || dateTo) && (
                    <button
                        onClick={handleClearFilter}
                        className="px-4 py-2 text-gray-600 text-sm font-medium hover:bg-gray-100 rounded-lg transition"
                    >
                        Clear
                    </button>
                )}
                {(dateFrom || dateTo) && (
                    <span className="text-sm text-blue-600 font-medium">
                        Showing: {dateFrom || 'Start'} → {dateTo || 'Now'}
                    </span>
                )}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-2xl">💰</div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Revenue</p>
                                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(salesData?.total_revenue)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-2xl">📦</div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Orders</p>
                                    <p className="text-2xl font-bold text-gray-900">{salesData?.total_orders || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-2xl">👥</div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Contacts</p>
                                    <p className="text-2xl font-bold text-gray-900">{crmData?.total_contacts || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center text-2xl">📋</div>
                                <div>
                                    <p className="text-sm text-gray-500">Products</p>
                                    <p className="text-2xl font-bold text-gray-900">{inventoryData?.total_products || 0}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Revenue Chart */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue Trend (Last 30 Days)</h3>
                            {salesData?.revenue_by_date?.length > 0 ? (
                                <div className="h-48 flex items-end gap-1">
                                    {salesData.revenue_by_date.map((item, idx) => {
                                        const maxRev = Math.max(...salesData.revenue_by_date.map(d => d.revenue));
                                        const height = maxRev > 0 ? (item.revenue / maxRev) * 100 : 0;
                                        return (
                                            <div key={idx} className="flex-1 flex flex-col items-center">
                                                <div
                                                    className="w-full bg-blue-500 rounded-t-sm hover:bg-blue-600 transition-colors cursor-pointer"
                                                    style={{ height: `${height}%`, minHeight: '4px' }}
                                                    title={`${item.date}: ${formatCurrency(item.revenue)}`}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="h-48 flex items-center justify-center text-gray-400">
                                    No revenue data yet
                                </div>
                            )}
                        </div>

                        {/* Finance Summary */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Financial Overview</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                    <span className="text-green-700 font-medium">Income</span>
                                    <span className="text-green-700 font-bold">{formatCurrency(financeData?.total_income)}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                    <span className="text-red-700 font-medium">Expenses</span>
                                    <span className="text-red-700 font-bold">{formatCurrency(financeData?.total_expense)}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-2 border-blue-200">
                                    <span className="text-blue-700 font-medium">Net Profit</span>
                                    <span className={`font-bold ${financeData?.net_profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                        {formatCurrency(financeData?.net_profit)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* CRM Tasks */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">📝 CRM Tasks</h3>
                            <div className="flex gap-4">
                                <div className="flex-1 text-center p-4 bg-yellow-50 rounded-lg">
                                    <p className="text-2xl font-bold text-yellow-700">{crmData?.tasks_pending || 0}</p>
                                    <p className="text-sm text-yellow-600">Pending</p>
                                </div>
                                <div className="flex-1 text-center p-4 bg-green-50 rounded-lg">
                                    <p className="text-2xl font-bold text-green-700">{crmData?.tasks_completed || 0}</p>
                                    <p className="text-sm text-green-600">Completed</p>
                                </div>
                            </div>
                        </div>

                        {/* Invoices */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">🧾 Invoices</h3>
                            <div className="flex gap-4">
                                <div className="flex-1 text-center p-4 bg-orange-50 rounded-lg">
                                    <p className="text-2xl font-bold text-orange-700">{financeData?.pending_invoices || 0}</p>
                                    <p className="text-sm text-orange-600">Pending</p>
                                </div>
                                <div className="flex-1 text-center p-4 bg-green-50 rounded-lg">
                                    <p className="text-2xl font-bold text-green-700">{financeData?.paid_invoices || 0}</p>
                                    <p className="text-sm text-green-600">Paid</p>
                                </div>
                            </div>
                        </div>

                        {/* Low Stock Alert */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">⚠️ Low Stock Alert</h3>
                            {inventoryData?.low_stock_products?.length > 0 ? (
                                <div className="space-y-2">
                                    {inventoryData.low_stock_products.slice(0, 3).map((product, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-2 bg-red-50 rounded-lg">
                                            <span className="text-sm text-red-700 truncate">{product.name || 'Product'}</span>
                                            <span className="text-sm font-bold text-red-700">{product.qty} left</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-green-600 text-center py-4">All products stocked!</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Sales Tab */}
            {activeTab === 'sales' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Total Revenue</p>
                            <p className="text-2xl font-bold text-green-600">{formatCurrency(salesData.total_revenue)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Confirmed Orders</p>
                            <p className="text-2xl font-bold text-blue-600">{salesData.confirmed_orders}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Draft Orders</p>
                            <p className="text-2xl font-bold text-yellow-600">{salesData.draft_orders}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Avg Order Value</p>
                            <p className="text-2xl font-bold text-purple-600">{formatCurrency(salesData.average_order_value)}</p>
                        </div>
                    </div>

                    {salesData.top_products?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Top Products by Revenue</h3>
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Product ID</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Quantity Sold</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {salesData.top_products.map((product, idx) => (
                                        <tr key={idx}>
                                            <td className="p-3 text-sm text-gray-700">{product.product_id.slice(0, 8)}...</td>
                                            <td className="p-3 text-sm text-gray-700 text-right">{product.quantity}</td>
                                            <td className="p-3 text-sm font-medium text-green-600 text-right">{formatCurrency(product.revenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Sales by User (Staff Performance) */}
                    {salesData.sales_by_user?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">👤 Sales by Staff Member</h3>
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Staff Email</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Orders</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {salesData.sales_by_user.map((user, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="p-3 text-sm text-gray-700 font-medium">{user.email}</td>
                                            <td className="p-3 text-sm text-gray-700 text-right">{user.orders}</td>
                                            <td className="p-3 text-sm font-medium text-green-600 text-right">{formatCurrency(user.revenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Finance Tab */}
            {activeTab === 'finance' && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-green-50 p-6 rounded-xl shadow-sm border border-green-200">
                            <p className="text-sm text-green-600">Total Income</p>
                            <p className="text-3xl font-bold text-green-700">{formatCurrency(financeData.total_income)}</p>
                        </div>
                        <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-200">
                            <p className="text-sm text-red-600">Total Expenses</p>
                            <p className="text-3xl font-bold text-red-700">{formatCurrency(financeData.total_expense)}</p>
                        </div>
                        <div className={`p-6 rounded-xl shadow-sm border ${financeData.net_profit >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
                            <p className="text-sm text-gray-600">Net Profit</p>
                            <p className={`text-3xl font-bold ${financeData.net_profit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                                {formatCurrency(financeData.net_profit)}
                            </p>
                        </div>
                    </div>

                    {/* Transaction Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Income/Expense by Type */}
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">📊 Transaction Breakdown</h3>
                            <div className="space-y-3">
                                {financeData.transactions_by_type?.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-3 h-3 rounded-full ${item.type === 'sales' || item.type === 'income' ? 'bg-green-500' : 'bg-red-500'
                                                }`}></div>
                                            <span className="text-sm text-gray-700 capitalize">{item.type}</span>
                                        </div>
                                        <span className={`font-bold ${item.type === 'sales' || item.type === 'income' ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            {formatCurrency(item.amount)}
                                        </span>
                                    </div>
                                ))}
                                {(!financeData.transactions_by_type || financeData.transactions_by_type.length === 0) && (
                                    <p className="text-gray-500 text-center py-4">No transactions yet</p>
                                )}
                            </div>
                        </div>

                        {/* Invoices by Status */}
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">🧾 Invoices by Status</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {Object.entries(financeData.invoice_by_status || {}).map(([status, count]) => (
                                    <div key={status} className={`p-4 rounded-lg text-center ${status === 'paid' ? 'bg-green-50' :
                                        status === 'sent' ? 'bg-blue-50' :
                                            status === 'draft' ? 'bg-gray-50' : 'bg-red-50'
                                        }`}>
                                        <p className="text-2xl font-bold text-gray-900">{count}</p>
                                        <p className="text-sm text-gray-600 capitalize">{status}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Income vs Expense by Date - Simple Bar Chart */}
                    {(financeData.income_by_date?.length > 0 || financeData.expense_by_date?.length > 0) && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">📈 Daily Cash Flow</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Income by Date */}
                                <div>
                                    <h4 className="text-sm font-medium text-green-600 mb-2">Income</h4>
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {financeData.income_by_date.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <span className="text-xs text-gray-500 w-20">{item.date}</span>
                                                <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                                                    <div
                                                        className="bg-green-500 h-full rounded-full"
                                                        style={{ width: `${Math.min(100, (item.amount / (financeData.total_income || 1)) * 100)}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs font-medium text-green-600 w-20 text-right">{formatCurrency(item.amount)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* Expense by Date */}
                                <div>
                                    <h4 className="text-sm font-medium text-red-600 mb-2">Expenses</h4>
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {financeData.expense_by_date.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <span className="text-xs text-gray-500 w-20">{item.date}</span>
                                                <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                                                    <div
                                                        className="bg-red-500 h-full rounded-full"
                                                        style={{ width: `${Math.min(100, (item.amount / (financeData.total_expense || 1)) * 100)}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs font-medium text-red-600 w-20 text-right">{formatCurrency(item.amount)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Recent Transactions */}
                    {financeData.recent_transactions?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">🕐 Recent Transactions</h3>
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Date</th>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Type</th>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Description</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {financeData.recent_transactions.map((tx, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="p-3 text-sm text-gray-600">{tx.date}</td>
                                            <td className="p-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${tx.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {tx.type}
                                                </span>
                                            </td>
                                            <td className="p-3 text-sm text-gray-700">{tx.description || '-'}</td>
                                            <td className={`p-3 text-sm font-medium text-right ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Inventory Tab */}
            {activeTab === 'inventory' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Total Products</p>
                            <p className="text-2xl font-bold text-blue-600">{inventoryData.total_products}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Stock Value</p>
                            <p className="text-2xl font-bold text-green-600">{formatCurrency(inventoryData.total_stock_value)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Warehouses</p>
                            <p className="text-2xl font-bold text-purple-600">{inventoryData.warehouses?.length || 0}</p>
                        </div>
                    </div>

                    {/* Product Search */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">🔍 Product Search</h3>
                            <span className="text-sm text-gray-500">
                                {productSearch ? `Showing ${allProducts.filter(p =>
                                    p.name?.toLowerCase().includes(productSearch.toLowerCase())
                                ).length} of ${allProducts.length} products` : `${allProducts.length} products`}
                            </span>
                        </div>
                        <input
                            type="text"
                            placeholder="Search products by name..."
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                            className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />

                        {/* Products Table */}
                        <div className="mt-4 max-h-96 overflow-y-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="text-left p-3 text-sm font-medium text-gray-600">Product Name</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Sales Price</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Cost Price</th>
                                        <th className="text-right p-3 text-sm font-medium text-gray-600">Stock Qty</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {allProducts
                                        .filter(p => !productSearch || p.name?.toLowerCase().includes(productSearch.toLowerCase()))
                                        .map((product, idx) => (
                                            <tr key={product.id || idx} className="hover:bg-gray-50">
                                                <td className="p-3 text-sm text-gray-800 font-medium">{product.name}</td>
                                                <td className="p-3 text-sm text-green-600 text-right">{formatCurrency(product.sales_price)}</td>
                                                <td className="p-3 text-sm text-gray-600 text-right">{formatCurrency(product.cost_price)}</td>
                                                <td className="p-3 text-right">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${(product.quantity_on_hand || 0) <= 5
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-green-100 text-green-700'
                                                        }`}>
                                                        {product.quantity_on_hand || 0}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                            {allProducts.length === 0 && (
                                <p className="text-center py-8 text-gray-500">No products found</p>
                            )}
                        </div>
                    </div>

                    {inventoryData.low_stock_products?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                            <h3 className="text-lg font-semibold mb-4 text-red-700">⚠️ Low Stock Products</h3>
                            <div className="space-y-2">
                                {inventoryData.low_stock_products.map((product, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                        <span className="font-medium text-gray-800">{product.name || product.id}</span>
                                        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-bold">
                                            {product.qty} units left
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* CRM Tab */}
            {activeTab === 'crm' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Total Contacts</p>
                            <p className="text-2xl font-bold text-blue-600">{crmData.total_contacts}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">New This Month</p>
                            <p className="text-2xl font-bold text-green-600">{crmData.new_contacts_this_month}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Pending Tasks</p>
                            <p className="text-2xl font-bold text-yellow-600">{crmData.tasks_pending}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500">Upcoming Appointments</p>
                            <p className="text-2xl font-bold text-purple-600">{crmData.upcoming_appointments}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h3 className="text-lg font-semibold mb-4">Contacts by Status</h3>
                        <div className="flex flex-wrap gap-4">
                            {Object.entries(crmData.contacts_by_status || {}).map(([status, count]) => (
                                <div key={status} className={`px-4 py-3 rounded-lg ${status === 'lead' ? 'bg-blue-50 text-blue-700' :
                                    status === 'customer' ? 'bg-green-50 text-green-700' :
                                        status === 'prospect' ? 'bg-purple-50 text-purple-700' :
                                            'bg-gray-50 text-gray-700'
                                    }`}>
                                    <span className="text-sm font-medium capitalize">{status}</span>
                                    <span className="ml-2 text-xl font-bold">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* P&L TAB */}
            {activeTab === 'p&l' && (
                <div className="space-y-6">
                    <div className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                        <p className="text-sm text-gray-500">Period: <span className="font-medium text-gray-900">{plData.period_start} to {plData.period_end}</span></p>
                        <button className="text-blue-600 text-sm font-medium hover:underline">Download PDF</button>
                    </div>

                    {/* Retail KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                            <p className="text-sm text-gray-500 mb-1">Gross Sales</p>
                            <p className="text-2xl font-bold text-blue-900">{formatCurrency(plData.gross_sales)}</p>
                            <p className="text-xs text-gray-400 mt-1">Total value of goods sold</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-indigo-500">
                            <p className="text-sm text-gray-500 mb-1">Net Sales</p>
                            <p className="text-2xl font-bold text-indigo-900">{formatCurrency(plData.net_sales)}</p>
                            <p className="text-xs text-gray-400 mt-1">Revenue after returns & discounts</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                            <p className="text-sm text-gray-500 mb-1">Gross Profit</p>
                            <p className="text-2xl font-bold text-green-700">{formatCurrency(plData.gross_profit)}</p>
                            <p className="text-xs text-gray-400 mt-1">Net Sales - COGS</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500">
                            <p className="text-sm text-gray-500 mb-1">Net Profit</p>
                            <p className={`text-2xl font-bold ${plData.net_profit >= 0 ? 'text-purple-700' : 'text-red-600'}`}>
                                {formatCurrency(plData.net_profit)}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">Bottom Line</p>
                        </div>
                    </div>

                    {/* Retail Efficiency Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-yellow-50 rounded-lg text-yellow-600">🏷️</div>
                                <div>
                                    <p className="text-sm text-gray-500">Avg Selling Price</p>
                                    <p className="text-xl font-bold text-gray-900">{formatCurrency(plData.avg_selling_price)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-teal-50 rounded-lg text-teal-600">🔄</div>
                                <div>
                                    <p className="text-sm text-gray-500">Sell-Through Rate</p>
                                    <p className="text-xl font-bold text-gray-900">{plData.sell_through_rate}%</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-pink-50 rounded-lg text-pink-600">📉</div>
                                <div>
                                    <p className="text-sm text-gray-500">Profit Margin</p>
                                    <p className="text-xl font-bold text-gray-900">{plData.profit_margin}%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Waterfall Breakdown Table */}
                    <div className="bg-white p-8 rounded-xl shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-6">📉 Profit & Loss Waterfall</h3>
                        <div className="max-w-4xl mx-auto space-y-1">
                            {/* Gross Sales */}
                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                <span className="font-medium text-gray-700">Gross Sales</span>
                                <span className="font-bold text-gray-900">{formatCurrency(plData.gross_sales)}</span>
                            </div>

                            {/* Deductions */}
                            <div className="flex justify-between items-center py-2 px-4 bg-red-50 rounded text-sm">
                                <span className="text-red-700">(-) Returns</span>
                                <span className="text-red-700">{formatCurrency(plData.returns_amount)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 px-4 bg-red-50 rounded text-sm">
                                <span className="text-red-700">(-) Discounts</span>
                                <span className="text-red-700">{formatCurrency(plData.discount_amount)}</span>
                            </div>

                            {/* Net Sales Line */}
                            <div className="flex justify-between items-center py-3 border-t-2 border-gray-200 mt-2">
                                <span className="font-bold text-gray-800">Net Sales</span>
                                <span className="font-bold text-indigo-700">{formatCurrency(plData.net_sales)}</span>
                            </div>

                            {/* COGS */}
                            <div className="flex justify-between items-center py-2 px-4 bg-orange-50 rounded text-sm">
                                <span className="text-orange-700">(-) Cost of Goods Sold (COGS)</span>
                                <span className="text-orange-700">{formatCurrency(plData.expense_breakdown?.find(e => e.category === 'COGS')?.amount || 0)}</span>
                            </div>

                            {/* Gross Profit Line */}
                            <div className="flex justify-between items-center py-3 border-t-2 border-gray-200 mt-2">
                                <span className="font-bold text-gray-800">Gross Profit</span>
                                <span className="font-bold text-green-700">{formatCurrency(plData.gross_profit)}</span>
                            </div>

                            {/* Operating Expenses */}
                            <div className="py-2">
                                <p className="text-sm font-medium text-gray-500 mb-2">Operating Expenses</p>
                                {plData.expense_breakdown?.filter(e => e.category !== 'COGS').map((exp, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-1 px-4 text-sm text-gray-600">
                                        <span>(-) {exp.category}</span>
                                        <span>{formatCurrency(exp.amount)}</span>
                                    </div>
                                ))}
                                {(!plData.expense_breakdown?.some(e => e.category !== 'COGS')) && (
                                    <div className="px-4 text-xs text-gray-400 italic">No operating expenses recorded for period</div>
                                )}
                            </div>

                            {/* Other Income */}
                            {plData.income_breakdown?.filter(i => i.category !== 'Gross Sales' && i.category !== 'Discounts' && i.category !== 'Returns').length > 0 && (
                                <div className="py-2">
                                    <p className="text-sm font-medium text-gray-500 mb-2">Other Income</p>
                                    {plData.income_breakdown.filter(i => i.category !== 'Gross Sales' && i.category !== 'Discounts' && i.category !== 'Returns').map((inc, idx) => (
                                        <div key={idx} className="flex justify-between items-center py-1 px-4 text-sm text-green-700">
                                            <span>(+) {inc.category}</span>
                                            <span>{formatCurrency(inc.amount)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Final Net Profit */}
                            <div className="flex justify-between items-center py-4 border-t-4 border-double border-gray-300 mt-4 bg-gray-50 px-4 rounded-xl">
                                <div>
                                    <span className="text-xl font-black text-gray-900">Net Profit</span>
                                    <p className="text-xs text-gray-500">Final earnings for period</p>
                                </div>
                                <span className={`text-2xl font-black ${plData.net_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(plData.net_profit)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CASH FLOW TAB */}
            {activeTab === 'cash flow' && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                            <p className="text-sm text-gray-500 mb-1">Total Inflows</p>
                            <p className="text-2xl font-bold text-green-600">{formatCurrency(cashFlowData.total_inflows)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                            <p className="text-sm text-gray-500 mb-1">Total Outflows</p>
                            <p className="text-2xl font-bold text-red-600">{formatCurrency(cashFlowData.total_outflows)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                            <p className="text-sm text-gray-500 mb-1">Net Cash Flow</p>
                            <p className={`text-2xl font-bold ${cashFlowData.net_cash_flow >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                                {formatCurrency(cashFlowData.net_cash_flow)}
                            </p>
                        </div>
                    </div>

                    {/* Inflow/Outflow by Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4 text-green-600">⬆️ Inflows by Source</h3>
                            <div className="space-y-3">
                                {cashFlowData.inflows_by_type?.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                        <span className="font-medium">{item.type}</span>
                                        <span className="text-green-700 font-bold">{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4 text-red-600">⬇️ Outflows by Type</h3>
                            <div className="space-y-3">
                                {cashFlowData.outflows_by_type?.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                        <span className="font-medium">{item.type}</span>
                                        <span className="text-red-700 font-bold">{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Daily Cash Flow Table */}
                    {cashFlowData.cash_by_date?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">📅 Daily Cash Flow</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="text-left p-3 font-medium text-gray-600">Date</th>
                                            <th className="text-right p-3 font-medium text-green-600">Inflow</th>
                                            <th className="text-right p-3 font-medium text-red-600">Outflow</th>
                                            <th className="text-right p-3 font-medium text-blue-600">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {cashFlowData.cash_by_date.slice(-10).map((day, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                <td className="p-3 font-medium">{day.date}</td>
                                                <td className="p-3 text-right text-green-600">{formatCurrency(day.inflow)}</td>
                                                <td className="p-3 text-right text-red-600">{formatCurrency(day.outflow)}</td>
                                                <td className={`p-3 text-right font-bold ${day.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                                                    {formatCurrency(day.balance)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* RECEIVABLES TAB */}
            {activeTab === 'receivables' && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                            <p className="text-sm text-gray-500 mb-1">Total Receivable</p>
                            <p className="text-3xl font-bold text-gray-800">{formatCurrency(receivablesData.total_receivable)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                            <p className="text-sm text-gray-500 mb-1">Total Paid</p>
                            <p className="text-3xl font-bold text-green-600">{formatCurrency(receivablesData.total_paid)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                            <p className="text-sm text-gray-500 mb-1">Total Unpaid</p>
                            <p className="text-3xl font-bold text-red-600">{formatCurrency(receivablesData.total_unpaid)}</p>
                        </div>
                    </div>

                    {/* Invoices vs Sales Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">📄 Invoices</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <p className="text-sm text-green-600">Paid</p>
                                    <p className="text-xl font-bold text-green-700">{receivablesData.invoices_summary?.paid_count || 0}</p>
                                    <p className="text-sm text-green-600">{formatCurrency(receivablesData.invoices_summary?.paid_amount)}</p>
                                </div>
                                <div className="p-3 bg-red-50 rounded-lg">
                                    <p className="text-sm text-red-600">Unpaid</p>
                                    <p className="text-xl font-bold text-red-700">{receivablesData.invoices_summary?.unpaid_count || 0}</p>
                                    <p className="text-sm text-red-600">{formatCurrency(receivablesData.invoices_summary?.unpaid_amount)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">🛒 Sales Orders</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <p className="text-sm text-green-600">Paid</p>
                                    <p className="text-xl font-bold text-green-700">{receivablesData.sales_summary?.paid_count || 0}</p>
                                    <p className="text-sm text-green-600">{formatCurrency(receivablesData.sales_summary?.paid_amount)}</p>
                                </div>
                                <div className="p-3 bg-red-50 rounded-lg">
                                    <p className="text-sm text-red-600">Unpaid</p>
                                    <p className="text-xl font-bold text-red-700">{receivablesData.sales_summary?.unpaid_count || 0}</p>
                                    <p className="text-sm text-red-600">{formatCurrency(receivablesData.sales_summary?.unpaid_amount)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance by Staff */}
                    {receivablesData.by_staff?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">👥 Performance by Staff</h3>
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left p-3 font-medium text-gray-600">Staff Email</th>
                                        <th className="text-right p-3 font-medium text-gray-600">Paid Orders</th>
                                        <th className="text-right p-3 font-medium text-gray-600">Paid Amount</th>
                                        <th className="text-right p-3 font-medium text-gray-600">Unpaid Orders</th>
                                        <th className="text-right p-3 font-medium text-gray-600">Unpaid Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {receivablesData.by_staff.map((staff, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="p-3 font-medium">{staff.email || 'Unknown'}</td>
                                            <td className="p-3 text-right text-green-600">{staff.paid_count}</td>
                                            <td className="p-3 text-right text-green-600">{formatCurrency(staff.paid_amount)}</td>
                                            <td className="p-3 text-right text-red-600">{staff.unpaid_count}</td>
                                            <td className="p-3 text-right text-red-600">{formatCurrency(staff.unpaid_amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Detailed Items */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h3 className="text-lg font-semibold mb-4">📋 All Items</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left p-3 font-medium text-gray-600">Type</th>
                                        <th className="text-left p-3 font-medium text-gray-600">Reference</th>
                                        <th className="text-left p-3 font-medium text-gray-600">Client</th>
                                        <th className="text-left p-3 font-medium text-gray-600">Staff</th>
                                        <th className="text-left p-3 font-medium text-gray-600">Status</th>
                                        <th className="text-left p-3 font-medium text-gray-600">Due Date</th>
                                        <th className="text-right p-3 font-medium text-gray-600">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {receivablesData.items?.slice(0, 20).map((item, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="p-3">
                                                <span className={`px-2 py-1 rounded text-xs ${item.type === 'invoice' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                    {item.type === 'invoice' ? 'Invoice' : 'Sale'}
                                                </span>
                                            </td>
                                            <td className="p-3 font-mono text-gray-700">{item.reference}</td>
                                            <td className="p-3 text-gray-700">{item.client_name || '-'}</td>
                                            <td className="p-3 text-gray-500 text-xs">{item.staff_email || '-'}</td>
                                            <td className="p-3">
                                                <span className={`px-2 py-1 rounded text-xs capitalize ${item.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {item.payment_status}
                                                </span>
                                            </td>
                                            <td className="p-3 text-gray-500">{item.due_date || '-'}</td>
                                            <td className="p-3 text-right font-medium">{formatCurrency(item.amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportsDashboard;
