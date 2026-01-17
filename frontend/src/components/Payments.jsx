import React, { useState, useEffect } from 'react';
import { fetchInvoices, createInvoice, fetchContacts } from '../api';
import InvoiceDetails from './InvoiceDetails';

export default function Payments({ token }) {
    const [activeTab, setActiveTab] = useState('invoices');
    const [invoices, setInvoices] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewInvoice, setViewInvoice] = useState(null);

    // Form State
    const [selectedContact, setSelectedContact] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [notes, setNotes] = useState('');
    const [applyTax, setApplyTax] = useState(false);
    const [taxRate, setTaxRate] = useState(14);
    const [applyDiscountNotice, setApplyDiscountNotice] = useState(false);
    const [discountNoticeRate, setDiscountNoticeRate] = useState(1);
    const [items, setItems] = useState([{ product_code: '', description: '', quantity: 1, unit_price: 0, discount_percentage: 0 }]);

    useEffect(() => {
        loadData();
    }, [token]);

    const loadData = async () => {
        setLoading(true);
        try {
            console.log("Fetching payments data...");
            const [invData, contactData] = await Promise.all([
                fetchInvoices(token),
                fetchContacts(token)
            ]);
            console.log("Invoices:", invData);
            console.log("Contacts:", contactData);
            setInvoices(invData);
            setContacts(contactData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = () => {
        setItems([...items, { product_code: '', description: '', quantity: 1, unit_price: 0, discount_percentage: 0 }]);
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleRemoveItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const calculateTotals = () => {
        let subtotal = 0;
        items.forEach(item => {
            const amount = item.quantity * item.unit_price * (1 - (item.discount_percentage / 100));
            subtotal += amount;
        });

        const discountNotice = applyDiscountNotice ? subtotal * (discountNoticeRate / 100) : 0;
        const taxAmount = applyTax ? subtotal * (taxRate / 100) : 0;
        const total = subtotal + taxAmount - discountNotice;

        return { subtotal, discountNotice, taxAmount, total };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedContact) {
            alert("Please select a contact");
            return;
        }

        const payload = {
            contact_id: selectedContact,
            due_date: dueDate ? new Date(dueDate).toISOString() : null,
            notes: notes,
            apply_tax: applyTax,
            tax_rate: Number(taxRate),
            apply_discount_notice: applyDiscountNotice,
            discount_notice_rate: Number(discountNoticeRate),
            items: items.map(item => ({
                product_code: item.product_code,
                description: item.description,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                discount_percentage: Number(item.discount_percentage)
            }))
        };

        try {
            await createInvoice(token, payload);
            setIsModalOpen(false);
            setItems([{ product_code: '', description: '', quantity: 1, unit_price: 0, discount_percentage: 0 }]);
            setSelectedContact('');
            setDueDate('');
            setNotes('');
            setApplyTax(false);
            setTaxRate(14);
            setApplyDiscountNotice(false);
            setDiscountNoticeRate(1);
            loadData();
        } catch (err) {
            alert('Failed to create invoice');
            console.error(err);
        }
    };

    const totals = calculateTotals();
    const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Payments</h2>
                    <p className="text-slate-500 text-sm">Manage invoices and revenue</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    New Invoice
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase">Total Revenue</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">${totalRevenue.toFixed(2)}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase">Invoices Sent</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">{invoices.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase">Overdue</p>
                    <p className="text-3xl font-bold text-red-500 mt-2">$0.00</p>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex gap-6">
                    {['Invoices', 'Recurring Templates', 'Orders', 'Transactions'].map(tab => (
                        <button
                            key={tab}
                            className={`text-sm font-medium pb-4 -mb-4 transition-colors ${activeTab === 'invoices' && tab === 'Invoices' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500 font-semibold">
                        <tr>
                            <th className="p-4">Invoice #</th>
                            <th className="p-4">Client</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Amount</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400">Loading invoices...</td></tr>
                        ) : invoices.length === 0 ? (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400">No invoices found. Create your first one!</td></tr>
                        ) : (
                            invoices.map(inv => {
                                // Find contact name
                                const contact = contacts.find(c => c.id === inv.contact_id);
                                return (
                                    <tr key={inv.id} className="hover:bg-slate-50 transition">
                                        <td className="p-4 font-mono text-xs text-slate-500">#{inv.id.slice(0, 8)}</td>
                                        <td className="p-4 font-medium text-slate-900">{contact?.name || 'Unknown'}</td>
                                        <td className="p-4 text-slate-500">{new Date(inv.created_at).toLocaleDateString()}</td>
                                        <td className="p-4 font-bold text-slate-900">${Number(inv.total_amount).toFixed(2)}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full font-medium uppercase">
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td
                                            onClick={() => setViewInvoice({ ...inv, ...{ items: inv.items || [] } })}
                                            className="p-4 text-right text-blue-600 hover:text-blue-800 text-sm cursor-pointer"
                                        >
                                            View
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* View Invoice Modal */}
            {viewInvoice && (
                <InvoiceDetails
                    invoice={viewInvoice}
                    contact={contacts.find(c => c.id === viewInvoice.contact_id)}
                    onClose={() => setViewInvoice(null)}
                />
            )}

            {/* Create Invoice Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-slate-900">New Invoice</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8">
                            {/* Client Section */}
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Select Client</label>
                                    <select
                                        required
                                        value={selectedContact}
                                        onChange={(e) => setSelectedContact(e.target.value)}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">-- Choose Contact --</option>
                                        {contacts.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Due Date</label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            {/* Line Items */}
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-lg font-bold text-slate-800">Line Items</h4>
                                    <button type="button" onClick={handleAddItem} className="text-sm text-blue-600 hover:text-blue-800 font-medium">+ Add Item</button>
                                </div>

                                {/* Column Headers */}
                                <div className="flex gap-4 mb-2 px-1 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <div className="w-10 text-center">#</div>
                                    <div className="w-24">Code</div>
                                    <div className="flex-1">Description</div>
                                    <div className="w-20">Qty</div>
                                    <div className="w-24">Price</div>
                                    <div className="w-20">Disc %</div>
                                    <div className="w-24 text-right">Total</div>
                                    <div className="w-10"></div> {/* Spacer for delete button */}
                                </div>

                                <div className="space-y-3">
                                    {items.map((item, index) => (
                                        <div key={index} className="flex gap-4 items-start">
                                            <div className="w-10 pt-3 text-slate-400 font-mono text-xs text-center">
                                                {index + 1}
                                            </div>
                                            <div className="w-24">
                                                <input
                                                    type="text"
                                                    placeholder="Code"
                                                    value={item.product_code}
                                                    onChange={(e) => handleItemChange(index, 'product_code', e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    placeholder="Description"
                                                    required
                                                    value={item.description}
                                                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="w-20">
                                                <input
                                                    type="number"
                                                    placeholder="Qty"
                                                    required
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="w-24">
                                                <input
                                                    type="number"
                                                    placeholder="Price"
                                                    required
                                                    min="0"
                                                    step="0.01"
                                                    value={item.unit_price}
                                                    onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="w-20">
                                                <input
                                                    type="number"
                                                    placeholder="Disc%"
                                                    min="0"
                                                    max="100"
                                                    value={item.discount_percentage}
                                                    onChange={(e) => handleItemChange(index, 'discount_percentage', e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="w-24 py-3 text-right font-medium text-slate-700 text-sm">
                                                ${(item.quantity * item.unit_price * (1 - item.discount_percentage / 100)).toFixed(2)}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(index)}
                                                className="p-3 text-red-400 hover:text-red-600"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Notes / Terms</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add any notes, terms and conditions, or payment instructions..."
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                />
                            </div>

                            {/* Total Summary */}
                            <div className="flex justify-end p-6 bg-slate-50 rounded-xl">
                                <div className="w-72 space-y-3">
                                    <div className="flex justify-between text-slate-500">
                                        <span>Subtotal</span>
                                        <span>${totals.subtotal.toFixed(2)}</span>
                                    </div>

                                    {/* Tax Toggles */}
                                    <div className="py-2 space-y-2 border-y border-slate-200 my-2">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex justify-between items-center">
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={applyDiscountNotice}
                                                        onChange={(e) => setApplyDiscountNotice(e.target.checked)}
                                                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                                                    />
                                                    <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">Apply Discount Notice</span>
                                                </label>
                                                {applyDiscountNotice && (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={discountNoticeRate}
                                                            onChange={(e) => setDiscountNoticeRate(e.target.value)}
                                                            className="w-16 p-1 text-right text-sm border border-slate-300 rounded bg-white"
                                                        />
                                                        <span className="text-sm text-slate-500">%</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={applyTax}
                                                        onChange={(e) => setApplyTax(e.target.checked)}
                                                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                                                    />
                                                    <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">Apply Tax</span>
                                                </label>
                                                {applyTax && (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={taxRate}
                                                            onChange={(e) => setTaxRate(e.target.value)}
                                                            className="w-16 p-1 text-right text-sm border border-slate-300 rounded bg-white"
                                                        />
                                                        <span className="text-sm text-slate-500">%</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {applyDiscountNotice && (
                                        <div className="flex justify-between text-slate-500">
                                            <span>Discount Notice ({discountNoticeRate}%)</span>
                                            <span className="text-red-500">-${totals.discountNotice.toFixed(2)}</span>
                                        </div>
                                    )}
                                    {applyTax && (
                                        <div className="flex justify-between text-slate-500">
                                            <span>Tax ({taxRate}%)</span>
                                            <span>${totals.taxAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center text-xl font-bold text-slate-900 border-t border-slate-200 pt-3">
                                        <span>Total</span>
                                        <span>${totals.total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </form>

                        <div className="p-6 border-t border-slate-100 flex justify-end gap-4 bg-slate-50 rounded-b-2xl">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-6 py-3 text-slate-600 font-medium hover:bg-slate-200 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg transition-transform active:scale-95"
                            >
                                Create Invoice
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
