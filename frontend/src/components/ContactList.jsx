import React, { useState, useEffect } from 'react';
import { fetchContacts, createContact } from '../api';
import ContactDetail from './ContactDetail';

export default function ContactList({ token, filterType = null }) {
    const [contacts, setContacts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [loading, setLoading] = useState(false);
    // If filterType is provided, use it; otherwise allow user to switch tabs
    const [activeTab, setActiveTab] = useState(filterType || 'all'); // all, customers, vendors
    const [hierarchyFilter, setHierarchyFilter] = useState('all'); // all, companies, individuals

    // Determine default contact type based on filterType
    const defaultContactType = filterType === 'vendor' ? 'vendor' : 'customer';

    // Form State
    const [newContact, setNewContact] = useState({
        name: '',
        email: '',
        phone: '',
        tags: '',
        status: 'lead',
        contact_type: defaultContactType,
        is_company: false,
        parent_id: null,
        job_title: '',
        company_name: ''
    });

    useEffect(() => {
        loadContacts();
    }, [token, activeTab, hierarchyFilter]);

    const loadContacts = async () => {
        setLoading(true);
        try {
            // Handle both singular (from filterType prop) and plural (from tabs) forms
            let contactType = null;
            if (activeTab === 'all') {
                contactType = null;
            } else if (activeTab === 'customers' || activeTab === 'customer') {
                contactType = 'customer';
            } else if (activeTab === 'vendors' || activeTab === 'vendor') {
                contactType = 'vendor';
            }

            let data = await fetchContacts(token, contactType);

            // Apply hierarchy filter
            if (hierarchyFilter === 'companies') {
                data = data.filter(c => c.is_company);
            } else if (hierarchyFilter === 'individuals') {
                data = data.filter(c => !c.is_company);
            }

            setContacts(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createContact(token, newContact);
            setIsModalOpen(false);
            setNewContact({
                name: '',
                email: '',
                phone: '',
                tags: '',
                status: 'lead',
                contact_type: 'customer',
                is_company: false,
                parent_id: null,
                job_title: '',
                company_name: ''
            });
            loadContacts();
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.message}`);
        }
    };

    const getParentCompanyName = (parentId) => {
        const parent = contacts.find(c => c.id === parentId);
        return parent ? parent.name : null;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-bold text-slate-800">Smart Lists</h3>
                    <p className="text-slate-500 text-sm">All Contacts</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition font-medium text-sm">
                        Import
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm shadow-sm"
                    >
                        + Add Contact
                    </button>
                </div>
            </div>

            {/* Tab Navigation - Only show type tabs if no filterType is provided */}
            <div className="flex gap-2 border-b border-slate-200">
                {!filterType && (
                    <>
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-4 py-2 font-medium text-sm transition border-b-2 ${activeTab === 'all'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            All Contacts
                        </button>
                        <button
                            onClick={() => setActiveTab('customers')}
                            className={`px-4 py-2 font-medium text-sm transition border-b-2 ${activeTab === 'customers'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Customers
                        </button>
                        <button
                            onClick={() => setActiveTab('vendors')}
                            className={`px-4 py-2 font-medium text-sm transition border-b-2 ${activeTab === 'vendors'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Vendors
                        </button>
                    </>
                )}
                <button
                    onClick={() => setHierarchyFilter('all')}
                    className={`px-3 py-2 font-medium text-xs transition border-b-2 ${hierarchyFilter === 'all'
                        ? 'border-green-600 text-green-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                >
                    All Types
                </button>
                <button
                    onClick={() => setHierarchyFilter('companies')}
                    className={`px-3 py-2 font-medium text-xs transition border-b-2 ${hierarchyFilter === 'companies'
                        ? 'border-green-600 text-green-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                >
                    🏢 Companies
                </button>
                <button
                    onClick={() => setHierarchyFilter('individuals')}
                    className={`px-3 py-2 font-medium text-xs transition border-b-2 ${hierarchyFilter === 'individuals'
                        ? 'border-green-600 text-green-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                >
                    👤 Individuals
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                            <th className="p-4">Name</th>
                            <th className="p-4">Contact Info</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Tags</th>
                            <th className="p-4">Created</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400">Loading contacts...</td></tr>
                        ) : contacts.length === 0 ? (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400">No contacts found. Add one to get started!</td></tr>
                        ) : (
                            contacts.map((contact) => (
                                <tr
                                    key={contact.id}
                                    onClick={() => setSelectedContact(contact)}
                                    className="hover:bg-slate-50 transition cursor-pointer group"
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                                                {contact.name.charAt(0)}
                                            </div>
                                            <span className="font-medium text-slate-900">{contact.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-slate-600">{contact.email}</span>
                                            {contact.phone && <span className="text-xs text-slate-400">{contact.phone}</span>}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            {contact.is_company ? (
                                                <span className="text-lg" title="Company">🏢</span>
                                            ) : (
                                                <span className="text-lg" title="Individual">👤</span>
                                            )}
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium ${contact.contact_type === 'customer'
                                                ? 'bg-blue-100 text-blue-700'
                                                : 'bg-purple-100 text-purple-700'
                                                }`}>
                                                {contact.contact_type === 'customer' ? 'Customer' : 'Vendor'}
                                            </span>
                                        </div>
                                        {!contact.is_company && (contact.parent_id || contact.company_name) && (
                                            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                                <span>@</span>
                                                <span>{getParentCompanyName(contact.parent_id) || contact.company_name}</span>
                                            </div>
                                        )}
                                        {contact.job_title && (
                                            <div className="text-xs text-slate-500 mt-0.5">{contact.job_title}</div>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-1 flex-wrap">
                                            {contact.tags ? contact.tags.split(',').map(tag => (
                                                <span key={tag} className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-xs text-slate-600">
                                                    {tag.trim()}
                                                </span>
                                            )) : <span className="text-slate-300 text-xs">-</span>}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-500">
                                        {contact.created_at ? new Date(contact.created_at).toLocaleDateString() : 'Just now'}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-slate-400 hover:text-blue-600 transition p-1">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Contact Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Contact</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newContact.name}
                                        onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newContact.email}
                                        onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newContact.phone}
                                        onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                                    />
                                </div>
                                {/* Only show Contact Type dropdown if no filterType is provided (general contacts view) */}
                                {!filterType && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Type</label>
                                        <select
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                            value={newContact.contact_type}
                                            onChange={(e) => setNewContact({ ...newContact, contact_type: e.target.value })}
                                        >
                                            <option value="customer">Customer</option>
                                            <option value="vendor">Vendor</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tags</label>
                                <input
                                    type="text"
                                    placeholder="vip, lead"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                    value={newContact.tags}
                                    onChange={(e) => setNewContact({ ...newContact, tags: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                                >
                                    Save Contact
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Slide-over Detail View */}
            {selectedContact && (
                <ContactDetail
                    contact={selectedContact}
                    token={token}
                    onClose={() => setSelectedContact(null)}
                />
            )}
        </div>
    );
}
