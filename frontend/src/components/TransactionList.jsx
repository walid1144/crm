
import React, { useState, useEffect } from 'react';
import { fetchTransactions, createTransaction } from '../api';

export default function TransactionList({ token }) {
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('income');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        try {
            const data = await fetchTransactions(token);
            setTransactions(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadData();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createTransaction(token, { amount: parseFloat(amount), type, description });
            setAmount('');
            setDescription('');
            loadData();
        } catch (err) {
            alert('Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <div className="bg-white/70 backdrop-blur-lg border border-white/20 p-6 rounded-2xl shadow-sm">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">Financial Overview</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-200/60 text-slate-500 text-sm">
                                        <th className="p-4 font-medium">Date</th>
                                        <th className="p-4 font-medium">Description</th>
                                        <th className="p-4 font-medium">Type</th>
                                        <th className="p-4 font-medium text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {transactions.map((t) => (
                                        <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4 text-sm text-slate-600">
                                                {new Date(t.date).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 font-medium text-slate-800">{t.description}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {t.type}
                                                </span>
                                            </td>
                                            <td className={`p-4 text-right font-bold ${t.type === 'income' ? 'text-green-600' : 'text-slate-700'
                                                }`}>
                                                {t.type === 'expense' ? '-' : '+'}${t.amount.toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="p-8 text-center text-slate-400">
                                                No transactions yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                        <h3 className="font-bold text-lg mb-4 text-slate-800">Add Transaction</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">Type</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setType('income')}
                                        className={`p-2 rounded-lg text-sm font-medium transition-all ${type === 'income' ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-slate-100 text-slate-600'
                                            }`}
                                    >
                                        Income
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setType('expense')}
                                        className={`p-2 rounded-lg text-sm font-medium transition-all ${type === 'expense' ? 'bg-slate-800 text-white shadow-lg shadow-slate-800/30' : 'bg-slate-100 text-slate-600'
                                            }`}
                                    >
                                        Expense
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">Amount</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">Description</label>
                                <input
                                    type="text"
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g. Sales, Office Rent"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Add Transaction'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
