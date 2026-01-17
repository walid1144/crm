import React, { useState, useEffect } from 'react';
import { fetchJournalEntries, fetchAccounts, createJournalEntry, postJournalEntry, cancelJournalEntry } from '../../api';

const JournalEntries = ({ token, onNavigateReport }) => {
    const [entries, setEntries] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [filter, setFilter] = useState({ state: '', move_type: '' });
    const [formData, setFormData] = useState({
        ref: '',
        date: new Date().toISOString().split('T')[0],
        move_type: 'entry',
        lines: [
            { account_id: '', name: '', debit: 0, credit: 0 },
            { account_id: '', name: '', debit: 0, credit: 0 }
        ]
    });

    useEffect(() => {
        loadData();
    }, [filter]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [entriesData, accountsData] = await Promise.all([
                fetchJournalEntries(token, filter.state, filter.move_type),
                fetchAccounts(token)
            ]);
            setEntries(entriesData);
            setAccounts(accountsData.filter(a => a.account_type !== 'view'));
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const addLine = () => {
        setFormData({
            ...formData,
            lines: [...formData.lines, { account_id: '', name: '', debit: 0, credit: 0 }]
        });
    };

    const removeLine = (index) => {
        if (formData.lines.length > 2) {
            setFormData({
                ...formData,
                lines: formData.lines.filter((_, i) => i !== index)
            });
        }
    };

    const updateLine = (index, field, value) => {
        const newLines = [...formData.lines];
        newLines[index] = { ...newLines[index], [field]: value };
        setFormData({ ...formData, lines: newLines });
    };

    const getTotalDebit = () => formData.lines.reduce((sum, l) => sum + (parseFloat(l.debit) || 0), 0);
    const getTotalCredit = () => formData.lines.reduce((sum, l) => sum + (parseFloat(l.credit) || 0), 0);
    const isBalanced = () => Math.abs(getTotalDebit() - getTotalCredit()) < 0.01;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isBalanced()) {
            alert('Journal entry must be balanced (Debits = Credits)');
            return;
        }
        try {
            await createJournalEntry(token, formData);
            setShowForm(false);
            setFormData({
                ref: '',
                date: new Date().toISOString().split('T')[0],
                move_type: 'entry',
                lines: [
                    { account_id: '', name: '', debit: 0, credit: 0 },
                    { account_id: '', name: '', debit: 0, credit: 0 }
                ]
            });
            loadData();
        } catch (error) {
            console.error('Failed to create journal entry:', error);
        }
    };

    const handlePost = async (entryId) => {
        try {
            await postJournalEntry(token, entryId);
            loadData();
        } catch (error) {
            console.error('Failed to post entry:', error);
            alert(error.message || 'Failed to post entry');
        }
    };

    const handleCancel = async (entryId) => {
        if (window.confirm('Are you sure you want to cancel this entry?')) {
            try {
                await cancelJournalEntry(token, entryId);
                loadData();
            } catch (error) {
                console.error('Failed to cancel entry:', error);
            }
        }
    };

    const getStateStyle = (state) => {
        const styles = {
            draft: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
            posted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        };
        return styles[state] || styles.draft;
    };

    const getMoveTypeLabel = (type) => {
        const labels = {
            entry: 'Journal Entry',
            out_invoice: 'Customer Invoice',
            out_refund: 'Credit Note',
            in_invoice: 'Vendor Bill',
            in_refund: 'Vendor Credit'
        };
        return labels[type] || type;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Journal Entries
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Double-entry bookkeeping transactions
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    + New Entry
                </button>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <select
                    value={filter.state}
                    onChange={(e) => setFilter({ ...filter, state: e.target.value })}
                    className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                    <option value="">All States</option>
                    <option value="draft">Draft</option>
                    <option value="posted">Posted</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                <select
                    value={filter.move_type}
                    onChange={(e) => setFilter({ ...filter, move_type: e.target.value })}
                    className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                    <option value="">All Types</option>
                    <option value="entry">Journal Entry</option>
                    <option value="out_invoice">Customer Invoice</option>
                    <option value="in_invoice">Vendor Bill</option>
                </select>
            </div>

            {/* Entry Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                        New Journal Entry
                    </h2>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Reference
                                </label>
                                <input
                                    type="text"
                                    value={formData.ref}
                                    onChange={(e) => setFormData({ ...formData, ref: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Optional reference"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Type
                                </label>
                                <select
                                    value={formData.move_type}
                                    onChange={(e) => setFormData({ ...formData, move_type: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                >
                                    <option value="entry">Journal Entry</option>
                                    <option value="out_invoice">Customer Invoice</option>
                                    <option value="in_invoice">Vendor Bill</option>
                                </select>
                            </div>
                        </div>

                        {/* Lines */}
                        <div className="border dark:border-gray-700 rounded-lg overflow-hidden mb-4">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Account</th>
                                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Description</th>
                                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 dark:text-gray-300 w-32">Debit</th>
                                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 dark:text-gray-300 w-32">Credit</th>
                                        <th className="w-12"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {formData.lines.map((line, idx) => (
                                        <tr key={idx}>
                                            <td className="px-2 py-2">
                                                <select
                                                    value={line.account_id}
                                                    onChange={(e) => updateLine(idx, 'account_id', e.target.value)}
                                                    className="w-full px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                                                    required
                                                >
                                                    <option value="">Select account...</option>
                                                    {accounts.map(acc => (
                                                        <option key={acc.id} value={acc.id}>
                                                            {acc.code} - {acc.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-2 py-2">
                                                <input
                                                    type="text"
                                                    value={line.name}
                                                    onChange={(e) => updateLine(idx, 'name', e.target.value)}
                                                    className="w-full px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                                                    placeholder="Description"
                                                />
                                            </td>
                                            <td className="px-2 py-2">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={line.debit || ''}
                                                    onChange={(e) => updateLine(idx, 'debit', parseFloat(e.target.value) || 0)}
                                                    className="w-full px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm text-right"
                                                />
                                            </td>
                                            <td className="px-2 py-2">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={line.credit || ''}
                                                    onChange={(e) => updateLine(idx, 'credit', parseFloat(e.target.value) || 0)}
                                                    className="w-full px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm text-right"
                                                />
                                            </td>
                                            <td className="px-2 py-2 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => removeLine(idx)}
                                                    className="text-red-500 hover:text-red-700 disabled:text-gray-300"
                                                    disabled={formData.lines.length <= 2}
                                                >
                                                    ✕
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <td colSpan="2" className="px-4 py-2">
                                            <button
                                                type="button"
                                                onClick={addLine}
                                                className="text-blue-600 hover:text-blue-800 text-sm"
                                            >
                                                + Add Line
                                            </button>
                                        </td>
                                        <td className="px-4 py-2 text-right font-medium">
                                            {getTotalDebit().toFixed(2)}
                                        </td>
                                        <td className="px-4 py-2 text-right font-medium">
                                            {getTotalCredit().toFixed(2)}
                                        </td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        {/* Balance Check */}
                        <div className={`mb-4 p-3 rounded-lg ${isBalanced() ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}>
                            {isBalanced()
                                ? '✓ Entry is balanced'
                                : `✕ Out of balance by ${Math.abs(getTotalDebit() - getTotalCredit()).toFixed(2)} EGP`
                            }
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!isBalanced()}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                            >
                                Create Entry
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Entries List */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                {entries.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <p>No journal entries found.</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Type</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Reference</th>
                                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700 dark:text-gray-300">Amount</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">State</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y dark:divide-gray-700">
                            {entries.map(entry => (
                                <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                        {entry.name || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                        {new Date(entry.date).toLocaleDateString('en-GB')}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                        {getMoveTypeLabel(entry.move_type)}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                        {entry.ref || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                                        {entry.amount_total?.toFixed(2)} EGP
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStateStyle(entry.state)}`}>
                                            {entry.state}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        {entry.state === 'draft' && (
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => handlePost(entry.id)}
                                                    className="text-green-600 hover:text-green-800 text-sm"
                                                >
                                                    Post
                                                </button>
                                                <button
                                                    onClick={() => handleCancel(entry.id)}
                                                    className="text-red-600 hover:text-red-800 text-sm"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => setSelectedEntry(selectedEntry?.id === entry.id ? null : entry)}
                                            className="text-blue-600 hover:text-blue-800 text-sm ml-2"
                                        >
                                            {selectedEntry?.id === entry.id ? 'Hide' : 'View'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Entry Details Modal */}
            {selectedEntry && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedEntry(null)}>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {selectedEntry.name}
                                </h2>
                                <button onClick={() => setSelectedEntry(null)} className="text-gray-500 hover:text-gray-700">✕</button>
                            </div>

                            <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Date:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white">
                                        {new Date(selectedEntry.date).toLocaleDateString('en-GB')}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Type:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white">
                                        {getMoveTypeLabel(selectedEntry.move_type)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Status:</span>
                                    <span className={`ml-2 px-2 py-1 rounded text-xs ${getStateStyle(selectedEntry.state)}`}>
                                        {selectedEntry.state}
                                    </span>
                                </div>
                            </div>

                            <table className="w-full border dark:border-gray-700 rounded">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-sm">Account</th>
                                        <th className="px-4 py-2 text-left text-sm">Description</th>
                                        <th className="px-4 py-2 text-right text-sm">Debit</th>
                                        <th className="px-4 py-2 text-right text-sm">Credit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedEntry.lines?.map((line, idx) => (
                                        <tr key={idx} className="border-t dark:border-gray-700">
                                            <td
                                                className={`px-4 py-2 text-sm font-medium ${line.account ? 'text-blue-600 hover:underline cursor-pointer' : ''}`}
                                                onClick={() => {
                                                    if (line.account && onNavigateReport) {
                                                        onNavigateReport(line.account.id);
                                                    }
                                                }}
                                            >
                                                {line.account ? `${line.account.code} - ${line.account.name}` : '-'}
                                            </td>
                                            <td className="px-4 py-2 text-sm">{line.name || '-'}</td>
                                            <td className="px-4 py-2 text-sm text-right">{line.debit > 0 ? line.debit.toFixed(2) : ''}</td>
                                            <td className="px-4 py-2 text-sm text-right">{line.credit > 0 ? line.credit.toFixed(2) : ''}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50 dark:bg-gray-700 font-medium">
                                    <tr>
                                        <td className="px-4 py-2" colSpan="2">Total</td>
                                        <td className="px-4 py-2 text-right">
                                            {selectedEntry.lines?.reduce((s, l) => s + (l.debit || 0), 0).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-2 text-right">
                                            {selectedEntry.lines?.reduce((s, l) => s + (l.credit || 0), 0).toFixed(2)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JournalEntries;
