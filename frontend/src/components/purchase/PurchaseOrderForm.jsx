import React, { useState, useEffect } from 'react';
import { createPurchaseOrder, fetchContacts, fetchProducts } from '../../api';

const PurchaseOrderForm = ({ token, onBack }) => {
    const [vendors, setVendors] = useState([]);
    const [products, setProducts] = useState([]);

    const [selectedVendor, setSelectedVendor] = useState('');
    const [lines, setLines] = useState([]);

    useEffect(() => {
        const loadMetadata = async () => {
            try {
                console.log('[PurchaseOrderForm] Loading vendors and products...');
                const [cData, pData] = await Promise.all([
                    fetchContacts(token, 'vendor'),  // Only fetch vendors for purchases
                    fetchProducts(token)
                ]);
                console.log('[PurchaseOrderForm] Vendors received:', cData);
                console.log('[PurchaseOrderForm] Products received:', pData);
                setVendors(cData);
                setProducts(pData);
            } catch (err) {
                console.error("[PurchaseOrderForm] Failed to load vendors/products:", err);
                alert("Failed to load vendors/products. Check console for details.");
            }
        };
        loadMetadata();
    }, [token]);

    const addLine = () => {
        setLines([...lines, { product_id: '', quantity: 1, price_unit: 0 }]);
    };

    const updateLine = (index, field, value) => {
        const newLines = [...lines];
        newLines[index][field] = value;

        // Auto-set cost price if product changes
        if (field === 'product_id') {
            const prod = products.find(p => p.id === value);
            if (prod) {
                // Use cost_price from the product model for purchases
                newLines[index].price_unit = parseFloat(prod.cost_price) || 0;
            }
        }
        setLines(newLines);
    };

    const removeLine = (index) => {
        setLines(lines.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                vendor_id: selectedVendor || null,
                lines: lines.map(l => ({
                    product_id: l.product_id,
                    quantity: parseFloat(l.quantity),
                    price_unit: parseFloat(l.price_unit)
                }))
            };
            await createPurchaseOrder(token, payload);
            if (onBack) onBack();
        } catch (err) {
            alert("Failed to create RFQ: " + err.message);
        }
    };

    const total = lines.reduce((acc, l) => acc + (l.quantity * l.price_unit), 0);

    return (
        <div className="p-8 bg-gray-50 min-h-screen flex justify-center">
            <div className="bg-white w-full max-w-4xl p-8 rounded-xl shadow-lg">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">New Request for Quotation</h1>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
                        <select
                            value={selectedVendor}
                            onChange={e => setSelectedVendor(e.target.value)}
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        >
                            <option value="">Select Vendor...</option>
                            {vendors.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-lg font-semibold text-gray-700">Order Lines</h2>
                            <button type="button" onClick={addLine} className="text-purple-600 hover:text-purple-800 font-medium">+ Add Product</button>
                        </div>

                        <div className="space-y-3">
                            {lines.map((line, idx) => (
                                <div key={idx} className="flex gap-4 items-end bg-gray-50 p-3 rounded-lg border">
                                    <div className="flex-1">
                                        <label className="text-xs text-gray-500 block mb-1">Product</label>
                                        <select
                                            value={line.product_id}
                                            onChange={e => updateLine(idx, 'product_id', e.target.value)}
                                            className="w-full p-2 border rounded bg-white"
                                            required
                                        >
                                            <option value="">Select Product...</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-24">
                                        <label className="text-xs text-gray-500 block mb-1">Quantity</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={line.quantity}
                                            onChange={e => updateLine(idx, 'quantity', e.target.value)}
                                            className="w-full p-2 border rounded text-right"
                                        />
                                    </div>
                                    <div className="w-24">
                                        <label className="text-xs text-gray-500 block mb-1">Unit Price</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={line.price_unit}
                                            onChange={e => updateLine(idx, 'price_unit', e.target.value)}
                                            className="w-full p-2 border rounded text-right"
                                        />
                                    </div>
                                    <div className="w-24 text-right pb-2 font-medium">
                                        ${(line.quantity * line.price_unit).toFixed(2)}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeLine(idx)}
                                        className="text-red-500 hover:text-red-700 pb-2 px-2"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-6 border-t">
                        <div className="text-xl font-bold text-gray-800">
                            Total: ${total.toFixed(2)}
                        </div>
                        <div className="space-x-4">
                            <button
                                type="button"
                                onClick={onBack}
                                className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition shadow-md"
                            >
                                Create RFQ
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PurchaseOrderForm;
