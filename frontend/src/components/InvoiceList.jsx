import React, { useState, useEffect } from 'react';
import { fetchInvoices, fetchContacts, createInvoice, fetchProducts, sendInvoiceEmail, fetchAccountingMoves, postInvoice } from '../api';
import InvoiceDetails from './InvoiceDetails';

export default function InvoiceList({ token, invoiceType = 'customer' }) { // 'customer' or 'vendor'
    const [invoices, setInvoices] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showForm, setShowForm] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        contact_id: '',
        due_date: '',
        notes: '',
        apply_tax: true,
        tax_rate: 14,
        items: [{ description: '', quantity: 1, unit_price: 0 }]
    });

    useEffect(() => {
        loadData();
    }, [token, invoiceType]);

    const loadData = async () => {
        setLoading(true);
        try {
            const moveType = invoiceType === 'vendor' ? 'in_invoice' : 'out_invoice';
            const contactType = invoiceType === 'vendor' ? 'vendor' : 'customer';

            // For customer invoices we might have legacy 'Invoice' table data via fetchInvoices
            // For vendor bills we primarily rely on 'in_invoice' moves (since crud.py now creates moves for them)
            // But let's fetch both if customer, or just moves if vendor.

            const promises = [
                fetchAccountingMoves(token, moveType),
                fetchContacts(token, contactType),
                fetchProducts(token)
            ];

            // Only fetch legacy invoices if customer type
            if (invoiceType === 'customer') {
                promises.push(fetchInvoices(token));
            }

            const results = await Promise.all(promises);
            const moveData = results[0];
            const contactData = results[1];
            const productData = results[2];
            const legacyInvoices = invoiceType === 'customer' ? results[3] : [];

            // Map AccountMoves to Invoice structure
            const mappedMoves = moveData.map(move => ({
                id: move.id,
                display_id: move.name || 'DRAFT', // Use Move Name (INV/2025/...)
                contact_id: move.partner_id,
                move_type: move.move_type, // CRITICAL: Preserve move_type
                status: move.state === 'posted'
                    ? (move.payment_state === 'paid' ? 'paid' : (move.payment_state === 'partial' ? 'partial' : 'sent'))
                    : 'draft',
                total_amount: move.amount_total,
                subtotal: move.amount_untaxed,
                tax_amount: move.amount_tax,
                amount_residual: move.amount_residual,
                due_date: move.date,
                created_at: move.created_at,
                is_move: true,
                items: move.lines
                    .filter(l => (invoiceType === 'customer' ? l.credit > 0 : l.debit > 0) && l.account_id !== move.partner_id)
                    .map(l => ({
                        description: l.name,
                        quantity: l.quantity,
                        unit_price: l.price_unit,
                        amount: invoiceType === 'customer' ? l.credit : l.debit
                    }))
            }));

            // Merge Lists (Legacy only for customer)
            // Deduplicate if needed? ideally legacy invoices shouldn't overlap with moves unless migration happened.
            setInvoices([...legacyInvoices, ...mappedMoves]);
            setContacts(contactData);
            setProducts(productData);
        } catch (err) {
            console.error("Failed to load data:", err);
        }
        setLoading(false);
    };

    const getContactName = (contactId) => {
        const contact = contacts.find(c => c.id === contactId);
        return contact?.name || 'Unknown';
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700';
            case 'sent': return 'bg-blue-100 text-blue-700';
            case 'draft': return 'bg-gray-100 text-gray-700';
            case 'void': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const handlePost = async (e, invoiceId) => {
        e.stopPropagation();
        if (!window.confirm(`Confirm and Post this ${invoiceType === 'vendor' ? 'Bill' : 'Invoice'}? This action cannot be undone.`)) return;
        try {
            await postInvoice(token, invoiceId);
            loadData();
            alert(`${invoiceType === 'vendor' ? 'Bill' : 'Invoice'} Posted Successfully!`);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleSendEmail = async (e, invoiceId) => {
        e.stopPropagation();
        if (!window.confirm('Send invoice email to client?')) return;
        try {
            const result = await sendInvoiceEmail(token, invoiceId);
            alert(`✅ ${result.message}`);
        } catch (err) {
            alert('Failed to send email: ' + err.message);
        }
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = !search ||
            inv.id.toLowerCase().includes(search.toLowerCase()) ||
            getContactName(inv.contact_id).toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const addLineItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { description: '', quantity: 1, unit_price: 0 }]
        });
    };

    const updateLineItem = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // If product selected, auto-fill description and price
        if (field === 'product_id' && value) {
            const prod = products.find(p => p.id === value);
            if (prod) {
                newItems[index].description = prod.name;

                // For Vendor Bills, use cost price if available
                if (invoiceType === 'vendor') {
                    newItems[index].unit_price = parseFloat(prod.cost_price) || 0;
                } else {
                    newItems[index].unit_price = parseFloat(prod.sales_price) || 0;
                }
            }
        }

        setFormData({ ...formData, items: newItems });
    };

    const removeLineItem = (index) => {
        setFormData({
            ...formData,
            items: formData.items.filter((_, i) => i !== index)
        });
    };

    const calculateSubtotal = () => {
        return formData.items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
    };

    const calculateTax = () => {
        if (!formData.apply_tax) return 0;
        return calculateSubtotal() * (formData.tax_rate / 100);
    };

    const calculateTotal = () => {
        return calculateSubtotal() + calculateTax();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const invoicePayload = {
                contact_id: formData.contact_id || null,
                type: invoiceType === 'vendor' ? 'in_invoice' : 'out_invoice', // PASS TYPE HERE
                due_date: formData.due_date || null,
                notes: formData.notes,
                apply_tax: formData.apply_tax,
                tax_rate: parseFloat(formData.tax_rate) || 0,
                items: formData.items.map(item => ({
                    description: item.description,
                    quantity: parseFloat(item.quantity),
                    unit_price: parseFloat(item.unit_price)
                }))
            };
            await createInvoice(token, invoicePayload);
            setShowForm(false);
            setFormData({
                contact_id: '',
                due_date: '',
                notes: '',
                apply_tax: true,
                tax_rate: 14,
                items: [{ description: '', quantity: 1, unit_price: 0 }]
            });
            loadData();
        } catch (err) {
            alert("Failed to create invoice: " + err.message);
        }
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading {invoiceType === 'vendor' ? 'bills' : 'invoices'}...</p>
                </div>
            </div>
        );
    }

    // Invoice Form
    if (showForm) {
        return (
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="bg-white max-w-4xl mx-auto p-8 rounded-xl shadow-lg">
                    <h1 className="text-2xl font-bold mb-6 text-gray-800">
                        Create New {invoiceType === 'vendor' ? 'Vendor Bill' : 'Customer Invoice'}
                    </h1>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {invoiceType === 'vendor' ? 'Vendor' : 'Client'}
                                </label>
                                <select
                                    value={formData.contact_id}
                                    onChange={(e) => setFormData({ ...formData, contact_id: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select {invoiceType === 'vendor' ? 'Vendor' : 'Client'}...</option>
                                    {contacts.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    value={formData.due_date}
                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-lg font-semibold text-gray-700">Line Items</h2>
                                <button type="button" onClick={addLineItem} className="text-blue-600 hover:text-blue-800 font-medium">+ Add Item</button>
                            </div>
                            <div className="space-y-3">
                                {formData.items.map((item, idx) => (
                                    <div key={idx} className="flex gap-4 items-end bg-gray-50 p-3 rounded-lg border">
                                        <div className="w-48">
                                            <label className="text-xs text-gray-500 block mb-1">Product</label>
                                            <select
                                                value={item.product_id || ''}
                                                onChange={(e) => updateLineItem(idx, 'product_id', e.target.value)}
                                                className="w-full p-2 border rounded bg-white"
                                            >
                                                <option value="">Select or type...</option>
                                                {products.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500 block mb-1">Description</label>
                                            <input
                                                type="text"
                                                value={item.description}
                                                onChange={(e) => updateLineItem(idx, 'description', e.target.value)}
                                                className="w-full p-2 border rounded bg-white"
                                                placeholder="Item description..."
                                                required
                                            />
                                        </div>
                                        <div className="w-24">
                                            <label className="text-xs text-gray-500 block mb-1">Qty</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => updateLineItem(idx, 'quantity', e.target.value)}
                                                className="w-full p-2 border rounded text-right"
                                            />
                                        </div>
                                        <div className="w-28">
                                            <label className="text-xs text-gray-500 block mb-1">Price</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item.unit_price}
                                                onChange={(e) => updateLineItem(idx, 'unit_price', e.target.value)}
                                                className="w-full p-2 border rounded text-right"
                                            />
                                        </div>
                                        <div className="w-24 text-right pb-2 font-medium">
                                            {formatCurrency(item.quantity * item.unit_price)}
                                        </div>
                                        {formData.items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeLineItem(idx)}
                                                className="text-red-500 hover:text-red-700 pb-2 px-2"
                                            >×</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tax Settings */}
                        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="apply_tax"
                                        checked={formData.apply_tax}
                                        onChange={(e) => setFormData({ ...formData, apply_tax: e.target.checked })}
                                        className="w-5 h-5 text-blue-600 rounded"
                                    />
                                    <label htmlFor="apply_tax" className="text-sm font-medium text-gray-700">Apply Tax</label>
                                </div>
                                {formData.apply_tax && (
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm text-gray-600">Tax Rate:</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.1"
                                            value={formData.tax_rate}
                                            onChange={(e) => setFormData({ ...formData, tax_rate: e.target.value })}
                                            className="w-20 p-2 border rounded text-right"
                                        />
                                        <span className="text-gray-600">%</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full p-2 border rounded-lg"
                                rows="3"
                                placeholder="Payment terms, notes..."
                            ></textarea>
                        </div>

                        <div className="flex justify-between items-center pt-6 border-t">
                            <div className="space-y-1">
                                <div className="text-sm text-gray-600">Subtotal: {formatCurrency(calculateSubtotal())}</div>
                                {formData.apply_tax && (
                                    <div className="text-sm text-gray-600">Tax ({formData.tax_rate}%): {formatCurrency(calculateTax())}</div>
                                )}
                                <div className="text-xl font-bold text-gray-800">Total: {formatCurrency(calculateTotal())}</div>
                            </div>
                            <div className="space-x-4">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                >Cancel</button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-md"
                                >
                                    Create {invoiceType === 'vendor' ? 'Bill' : 'Invoice'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {invoiceType === 'vendor' ? '🧾 Vendor Bills' : '🧾 Customer Invoices'}
                    </h1>
                    <p className="text-gray-500">
                        {invoiceType === 'vendor' ? 'Manage your bills and track payables' : 'Manage your invoices and track payments'}
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                >
                    + New {invoiceType === 'vendor' ? 'Bill' : 'Invoice'}
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-gray-400">
                    <p className="text-sm text-gray-500">Draft</p>
                    <p className="text-2xl font-bold text-gray-700">
                        {invoices.filter(i => i.status === 'draft').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-blue-400">
                    <p className="text-sm text-gray-500">Sent</p>
                    <p className="text-2xl font-bold text-blue-700">
                        {invoices.filter(i => i.status === 'sent').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-400">
                    <p className="text-sm text-gray-500">Paid</p>
                    <p className="text-2xl font-bold text-green-700">
                        {invoices.filter(i => i.status === 'paid').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-purple-400">
                    <p className="text-sm text-gray-500">Total Value</p>
                    <p className="text-2xl font-bold text-purple-700">
                        {formatCurrency(invoices.reduce((sum, i) => sum + (i.total_amount || 0), 0))}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-wrap gap-4 items-center">
                <input
                    type="text"
                    placeholder={`Search ${invoiceType === 'vendor' ? 'bills' : 'invoices'}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 min-w-[200px] px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                    <option value="all">All Status</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="void">Void</option>
                </select>
                <span className="text-sm text-gray-500">
                    Showing {filteredInvoices.length} of {invoices.length}
                </span>
            </div>

            {/* Invoice List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="text-left p-4 text-sm font-medium text-gray-600">
                                {invoiceType === 'vendor' ? 'Bill #' : 'Invoice #'}
                            </th>
                            <th className="text-left p-4 text-sm font-medium text-gray-600">
                                {invoiceType === 'vendor' ? 'Vendor' : 'Client'}
                            </th>
                            <th className="text-left p-4 text-sm font-medium text-gray-600">Date</th>
                            <th className="text-left p-4 text-sm font-medium text-gray-600">Due Date</th>
                            <th className="text-left p-4 text-sm font-medium text-gray-600">Status</th>
                            <th className="text-right p-4 text-sm font-medium text-gray-600">Amount</th>
                            <th className="text-right p-4 text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredInvoices.map((invoice) => (
                            <tr key={invoice.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedInvoice(invoice)}>
                                <td className="p-4 text-sm font-mono text-gray-700">
                                    {invoice.display_id || ('#' + invoice.id.slice(0, 8))}
                                </td>
                                <td className="p-4 text-sm text-gray-800 font-medium">
                                    {getContactName(invoice.contact_id)}
                                </td>
                                <td className="p-4 text-sm text-gray-600">
                                    {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString() : '-'}
                                </td>
                                <td className="p-4 text-sm text-gray-600">
                                    {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : '-'}
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusStyle(invoice.status)}`}>
                                        {invoice.status}
                                    </span>
                                </td>
                                <td className="p-4 text-sm font-medium text-gray-900 text-right">
                                    {formatCurrency(invoice.total_amount)}
                                    {invoice.amount_residual > 0 && invoice.status === 'partial' && (
                                        <div className="text-xs text-orange-600">Due: {formatCurrency(invoice.amount_residual)}</div>
                                    )}
                                </td>
                                <td className="p-4 text-right space-x-2">
                                    <button
                                        className="text-green-600 hover:text-green-800 text-sm font-medium"
                                        onClick={(e) => handleSendEmail(e, invoice.id)}
                                    >
                                        📧 Send
                                    </button>
                                    <button
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        onClick={(e) => { e.stopPropagation(); setSelectedInvoice(invoice); }}
                                    >
                                        View
                                    </button>
                                    {invoice.status === 'draft' && (
                                        <button
                                            className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                                            onClick={(e) => handlePost(e, invoice.id)}
                                        >
                                            Post
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredInvoices.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        {invoices.length === 0 ? `No ${invoiceType === 'vendor' ? 'bills' : 'invoices'} yet. Create your first one!` : 'No results match your filters.'}
                    </div>
                )}
            </div>

            {/* Invoice Details Modal */}
            {selectedInvoice && (
                <InvoiceDetails
                    invoice={selectedInvoice}
                    contact={contacts.find(c => c.id === selectedInvoice.contact_id)}
                    onClose={() => setSelectedInvoice(null)}
                    token={token}
                />
            )}
        </div>
    );
}
