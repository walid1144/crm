import React, { useState, useEffect } from 'react';
import {
    fetchAccounts,
    fetchAccountTree,
    createAccount,
    seedEgyptCOA
} from '../../api';

const ChartOfAccounts = ({ token }) => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [expandedNodes, setExpandedNodes] = useState(new Set(['1', '2', '3', '4']));
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        name_ar: '',
        account_type: 'regular',
        currency: 'EGP',
        reconcile: false,
        parent_id: null
    });

    useEffect(() => {
        loadAccounts();
    }, []);

    const loadAccounts = async () => {
        try {
            setLoading(true);
            const data = await fetchAccounts(token);
            setAccounts(data);
        } catch (error) {
            console.error('Failed to load accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSeedCOA = async () => {
        try {
            await seedEgyptCOA(token);
            loadAccounts();
        } catch (error) {
            console.error('Failed to seed COA:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createAccount(token, formData);
            setShowForm(false);
            setFormData({
                code: '',
                name: '',
                name_ar: '',
                account_type: 'regular',
                currency: 'EGP',
                reconcile: false,
                parent_id: null
            });
            loadAccounts();
        } catch (error) {
            console.error('Failed to create account:', error);
        }
    };

    const toggleNode = (code) => {
        const newExpanded = new Set(expandedNodes);
        if (newExpanded.has(code)) {
            newExpanded.delete(code);
        } else {
            newExpanded.add(code);
        }
        setExpandedNodes(newExpanded);
    };

    const getAccountTypeStyle = (type) => {
        const styles = {
            view: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
            receivable: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            payable: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
            liquidity: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            regular: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        };
        return styles[type] || styles.regular;
    };

    const buildTree = (accounts) => {
        const accountMap = {};
        const roots = [];

        // Create a map of all accounts
        accounts.forEach(acc => {
            accountMap[acc.id] = { ...acc, children: [] };
        });

        // Build the tree
        accounts.forEach(acc => {
            if (acc.parent_id && accountMap[acc.parent_id]) {
                accountMap[acc.parent_id].children.push(accountMap[acc.id]);
            } else {
                roots.push(accountMap[acc.id]);
            }
        });

        // Sort by code
        const sortByCode = (a, b) => a.code.localeCompare(b.code);
        roots.sort(sortByCode);
        Object.values(accountMap).forEach(acc => acc.children.sort(sortByCode));

        return roots;
    };

    const renderTreeNode = (node, level = 0) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedNodes.has(node.code);

        return (
            <div key={node.id}>
                <div
                    className={`flex items-center py-2 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-700`}
                    style={{ paddingLeft: `${level * 24 + 16}px` }}
                    onClick={() => hasChildren && toggleNode(node.code)}
                >
                    {hasChildren && (
                        <span className="mr-2 text-gray-500">
                            {isExpanded ? '▼' : '▶'}
                        </span>
                    )}
                    {!hasChildren && <span className="mr-2 w-4"></span>}

                    <span className="font-mono text-sm font-medium text-gray-600 dark:text-gray-400 w-24">
                        {node.code}
                    </span>

                    <span className="flex-1 font-medium text-gray-900 dark:text-white">
                        {node.name}
                    </span>

                    {node.name_ar && (
                        <span className="text-gray-500 dark:text-gray-400 mr-4 text-right" dir="rtl">
                            {node.name_ar}
                        </span>
                    )}

                    <span className={`px-2 py-1 rounded text-xs font-medium ${getAccountTypeStyle(node.account_type)}`}>
                        {node.account_type}
                    </span>

                    <span className="ml-4 text-sm text-gray-500 w-12 text-center">
                        {node.currency}
                    </span>
                </div>

                {hasChildren && isExpanded && (
                    <div>
                        {node.children.map(child => renderTreeNode(child, level + 1))}
                    </div>
                )}
            </div>
        );
    };

    const tree = buildTree(accounts);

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
                        Chart of Accounts
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Egyptian Accounting Standards (EAS) compliant account structure
                    </p>
                </div>
                <div className="flex gap-2">
                    {accounts.length === 0 && (
                        <button
                            onClick={handleSeedCOA}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                            🇪🇬 Seed Egyptian COA
                        </button>
                    )}
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        + New Account
                    </button>
                </div>
            </div>

            {/* Account Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                        Create New Account
                    </h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Code
                            </label>
                            <input
                                type="text"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="e.g., 101001"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="Account name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Arabic Name (اسم الحساب)
                            </label>
                            <input
                                type="text"
                                value={formData.name_ar}
                                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-right"
                                dir="rtl"
                                placeholder="اسم الحساب بالعربية"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Type
                            </label>
                            <select
                                value={formData.account_type}
                                onChange={(e) => setFormData({ ...formData, account_type: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="view">View (Folder)</option>
                                <option value="receivable">Receivable</option>
                                <option value="payable">Payable</option>
                                <option value="liquidity">Liquidity (Cash/Bank)</option>
                                <option value="regular">Regular</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Currency
                            </label>
                            <select
                                value={formData.currency}
                                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="EGP">EGP (Egyptian Pound)</option>
                                <option value="USD">USD (US Dollar)</option>
                                <option value="EUR">EUR (Euro)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Parent Account
                            </label>
                            <select
                                value={formData.parent_id || ''}
                                onChange={(e) => setFormData({ ...formData, parent_id: e.target.value || null })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="">No Parent (Root)</option>
                                {accounts.filter(a => a.account_type === 'view').map(acc => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.code} - {acc.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-2 flex items-center">
                            <input
                                type="checkbox"
                                id="reconcile"
                                checked={formData.reconcile}
                                onChange={(e) => setFormData({ ...formData, reconcile: e.target.checked })}
                                className="mr-2"
                            />
                            <label htmlFor="reconcile" className="text-sm text-gray-700 dark:text-gray-300">
                                Allow Reconciliation (for bank/receivable/payable matching)
                            </label>
                        </div>
                        <div className="col-span-2 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Create Account
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Account Tree */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600 flex items-center text-sm font-medium text-gray-500 dark:text-gray-400">
                    <span className="w-8"></span>
                    <span className="w-24">Code</span>
                    <span className="flex-1">Name</span>
                    <span className="w-32 text-right">الاسم بالعربية</span>
                    <span className="w-20 text-center ml-4">Type</span>
                    <span className="w-12 text-center ml-4">Currency</span>
                </div>

                {accounts.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <p className="mb-4">No accounts found. Start by seeding the Egyptian Chart of Accounts.</p>
                    </div>
                ) : (
                    <div>
                        {tree.map(node => renderTreeNode(node))}
                    </div>
                )}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded ${getAccountTypeStyle('view')}`}>view</span>
                    <span className="text-gray-600 dark:text-gray-400">Folder (sums children)</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded ${getAccountTypeStyle('receivable')}`}>receivable</span>
                    <span className="text-gray-600 dark:text-gray-400">Customer ledger</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded ${getAccountTypeStyle('payable')}`}>payable</span>
                    <span className="text-gray-600 dark:text-gray-400">Vendor ledger</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded ${getAccountTypeStyle('liquidity')}`}>liquidity</span>
                    <span className="text-gray-600 dark:text-gray-400">Cash/Bank</span>
                </div>
            </div>
        </div>
    );
};

export default ChartOfAccounts;
