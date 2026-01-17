import React, { useState, useEffect } from 'react';
import { fetchTaxes, createTax, seedEgyptTaxes, calculateTaxes } from '../../api';

const TaxSettings = ({ token }) => {
    const [taxes, setTaxes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [testAmount, setTestAmount] = useState(1000);
    const [selectedTaxIds, setSelectedTaxIds] = useState([]);
    const [taxCalculation, setTaxCalculation] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        name_ar: '',
        amount: 0,
        amount_type: 'percent',
        type_tax_use: 'sale',
        include_base_amount: false,
        sequence: 10
    });

    useEffect(() => {
        loadTaxes();
    }, []);

    const loadTaxes = async () => {
        try {
            setLoading(true);
            const data = await fetchTaxes(token);
            setTaxes(data);
        } catch (error) {
            console.error('Failed to load taxes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSeedTaxes = async () => {
        try {
            await seedEgyptTaxes(token);
            loadTaxes();
        } catch (error) {
            console.error('Failed to seed taxes:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createTax(token, formData);
            setShowForm(false);
            setFormData({
                name: '',
                name_ar: '',
                amount: 0,
                amount_type: 'percent',
                type_tax_use: 'sale',
                include_base_amount: false,
                sequence: 10
            });
            loadTaxes();
        } catch (error) {
            console.error('Failed to create tax:', error);
        }
    };

    const handleCalculate = async () => {
        if (selectedTaxIds.length === 0) {
            alert('Please select at least one tax');
            return;
        }
        try {
            const result = await calculateTaxes(token, testAmount, selectedTaxIds);
            setTaxCalculation(result);
        } catch (error) {
            console.error('Failed to calculate taxes:', error);
        }
    };

    const toggleTaxSelection = (taxId) => {
        if (selectedTaxIds.includes(taxId)) {
            setSelectedTaxIds(selectedTaxIds.filter(id => id !== taxId));
        } else {
            setSelectedTaxIds([...selectedTaxIds, taxId]);
        }
        setTaxCalculation(null);
    };

    const getTaxTypeStyle = (type) => {
        const styles = {
            sale: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            purchase: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            none: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        };
        return styles[type] || styles.none;
    };

    const formatAmount = (amount, type) => {
        const sign = amount < 0 ? '-' : '';
        const absAmount = Math.abs(amount);
        if (type === 'percent') {
            return `${sign}${absAmount}%`;
        }
        return `${sign}${absAmount.toFixed(2)} EGP`;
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
                        Tax Settings
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Egyptian tax rules: VAT 14%, WHT, and Table Tax
                    </p>
                </div>
                <div className="flex gap-2">
                    {taxes.length === 0 && (
                        <button
                            onClick={handleSeedTaxes}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                            🇪🇬 Seed Egyptian Taxes
                        </button>
                    )}
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        + New Tax Rule
                    </button>
                </div>
            </div>

            {/* Tax Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                        Create New Tax Rule
                    </h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="e.g., VAT 14%"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Arabic Name
                            </label>
                            <input
                                type="text"
                                value={formData.name_ar}
                                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-right"
                                dir="rtl"
                                placeholder="ضريبة القيمة المضافة"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Amount
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="14"
                                required
                            />
                            <p className="text-xs text-gray-500 mt-1">Use negative for WHT (e.g., -1 for 1% deduction)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Amount Type
                            </label>
                            <select
                                value={formData.amount_type}
                                onChange={(e) => setFormData({ ...formData, amount_type: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="percent">Percentage (%)</option>
                                <option value="fixed">Fixed Amount (EGP)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Tax Use
                            </label>
                            <select
                                value={formData.type_tax_use}
                                onChange={(e) => setFormData({ ...formData, type_tax_use: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="sale">Sales</option>
                                <option value="purchase">Purchases</option>
                                <option value="none">None</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Sequence
                            </label>
                            <input
                                type="number"
                                value={formData.sequence}
                                onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="10"
                            />
                            <p className="text-xs text-gray-500 mt-1">Lower = calculated first</p>
                        </div>
                        <div className="col-span-2 flex items-center">
                            <input
                                type="checkbox"
                                id="include_base"
                                checked={formData.include_base_amount}
                                onChange={(e) => setFormData({ ...formData, include_base_amount: e.target.checked })}
                                className="mr-2"
                            />
                            <label htmlFor="include_base" className="text-sm text-gray-700 dark:text-gray-300">
                                Include in Base Amount (Table Tax - tax amount added to base for subsequent taxes)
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
                                Create Tax
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Tax List */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                    <div className="px-4 py-3 border-b dark:border-gray-700">
                        <h2 className="font-semibold text-gray-900 dark:text-white">Tax Rules</h2>
                    </div>

                    {taxes.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <p>No tax rules found. Seed Egyptian taxes to get started.</p>
                        </div>
                    ) : (
                        <div className="divide-y dark:divide-gray-700">
                            {taxes.map(tax => (
                                <div
                                    key={tax.id}
                                    className={`p-4 flex items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${selectedTaxIds.includes(tax.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                        }`}
                                    onClick={() => toggleTaxSelection(tax.id)}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedTaxIds.includes(tax.id)}
                                        onChange={() => { }}
                                        className="mr-3"
                                    />
                                    <div className="flex-1">
                                        <div className="font-medium text-gray-900 dark:text-white">
                                            {tax.name}
                                        </div>
                                        {tax.name_ar && (
                                            <div className="text-sm text-gray-500 dark:text-gray-400" dir="rtl">
                                                {tax.name_ar}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${tax.amount < 0 ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                            }`}>
                                            {formatAmount(tax.amount, tax.amount_type)}
                                        </span>
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${getTaxTypeStyle(tax.type_tax_use)}`}>
                                            {tax.type_tax_use}
                                        </span>
                                        {tax.include_base_amount && (
                                            <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                Table Tax
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Tax Calculator */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                    <div className="px-4 py-3 border-b dark:border-gray-700">
                        <h2 className="font-semibold text-gray-900 dark:text-white">Tax Calculator</h2>
                    </div>
                    <div className="p-4">
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Base Amount (EGP)
                            </label>
                            <input
                                type="number"
                                value={testAmount}
                                onChange={(e) => {
                                    setTestAmount(parseFloat(e.target.value) || 0);
                                    setTaxCalculation(null);
                                }}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>

                        <div className="mb-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                                Selected taxes: {selectedTaxIds.length === 0 ? 'None' : selectedTaxIds.length}
                            </p>
                            <button
                                onClick={handleCalculate}
                                disabled={selectedTaxIds.length === 0}
                                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                Calculate Taxes
                            </button>
                        </div>

                        {taxCalculation && (
                            <div className="border-t dark:border-gray-700 pt-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Base Amount:</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {taxCalculation.base.toFixed(2)} EGP
                                        </span>
                                    </div>

                                    {taxCalculation.taxes.map((tax, idx) => (
                                        <div key={idx} className="flex justify-between">
                                            <span className={`text-gray-600 dark:text-gray-400 ${tax.amount < 0 ? 'text-red-600' : ''}`}>
                                                {tax.name}:
                                            </span>
                                            <span className={`font-medium ${tax.amount < 0 ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                                                {tax.amount < 0 ? '' : '+'}{tax.amount.toFixed(2)} EGP
                                            </span>
                                        </div>
                                    ))}

                                    <div className="flex justify-between border-t dark:border-gray-600 pt-2 mt-2">
                                        <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
                                        <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
                                            {taxCalculation.total.toFixed(2)} EGP
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Example Box */}
                        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Egyptian Tax Example</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Invoice 1000 EGP + VAT 14% (140) - WHT 1% (10) = <strong>1130 EGP Payable</strong>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaxSettings;
