import React, { useEffect, useState } from 'react';
import { fetchProducts, createProduct, updateProduct, createStockMove, fetchWarehouses } from '../../api';

const ProductList = ({ token }) => {
    const [products, setProducts] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    // Create Product State
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newProd, setNewProd] = useState({ name: '', type: 'storable', sales_price: 0, cost_price: 0 });

    // Edit Product State
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editProd, setEditProd] = useState(null);

    // Update Stock State
    const [isUpdateStockOpen, setIsUpdateStockOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [stockUpdate, setStockUpdate] = useState({ warehouse_id: '', quantity: 0, type: 'in', reference: 'Manual Adjustment' });

    useEffect(() => {
        loadData();
    }, [token]);

    const loadData = async () => {
        try {
            const [prodData, whData] = await Promise.all([
                fetchProducts(token),
                fetchWarehouses(token)
            ]);
            setProducts(prodData);
            setWarehouses(whData);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createProduct(token, newProd);
            setIsCreateOpen(false);
            setNewProd({ name: '', type: 'storable', sales_price: 0, cost_price: 0 });
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const openEdit = (prod) => {
        setEditProd(prod);
        setIsEditOpen(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await updateProduct(token, editProd.id, {
                name: editProd.name,
                type: editProd.type,
                sales_price: parseFloat(editProd.sales_price),
                cost_price: parseFloat(editProd.cost_price),
                sku: editProd.sku,
                barcode: editProd.barcode
            });
            setIsEditOpen(false);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const openStockUpdate = (product) => {
        setSelectedProduct(product);
        setStockUpdate({
            warehouse_id: warehouses.length > 0 ? warehouses[0].id : '',
            quantity: 0,
            type: 'in',
            reference: 'Manual Adjustment'
        });
        setIsUpdateStockOpen(true);
    };

    const handleStockUpdate = async (e) => {
        e.preventDefault();
        if (!stockUpdate.warehouse_id) {
            alert("Please create a warehouse first!");
            return;
        }
        try {
            await createStockMove(token, {
                product_id: selectedProduct.id,
                ...stockUpdate,
                quantity: parseFloat(stockUpdate.quantity)
            });
            setIsUpdateStockOpen(false);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">Products</h3>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
                >
                    + Add Product
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider text-left">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Sales Price</th>
                            <th className="p-4">Qty On Hand</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {products.map(prod => (
                            <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-medium text-slate-800">{prod.name}</td>
                                <td className="p-4 text-slate-500 capitalize">{prod.type}</td>
                                <td className="p-4 text-slate-500">${prod.sales_price}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${prod.quantity_on_hand > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                        {prod.quantity_on_hand} Units
                                    </span>
                                </td>
                                <td className="p-4 flex gap-2">
                                    <button
                                        onClick={() => openEdit(prod)}
                                        className="text-slate-600 hover:text-indigo-600 text-xs font-bold uppercase"
                                    >
                                        Edit
                                    </button>
                                    {prod.type === 'storable' && (
                                        <button
                                            onClick={() => openStockUpdate(prod)}
                                            className="text-indigo-600 hover:text-indigo-800 text-xs font-bold uppercase"
                                        >
                                            Update Qty
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {products.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-sm">No products found.</div>
                )}
            </div>

            {/* Create Product Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Product</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Product Name"
                                value={newProd.name}
                                onChange={e => setNewProd({ ...newProd, name: e.target.value })}
                                required
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <select
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={newProd.type}
                                    onChange={e => setNewProd({ ...newProd, type: e.target.value })}
                                >
                                    <option value="storable">Storable Product</option>
                                    <option value="service">Service</option>
                                    <option value="consumable">Consumable</option>
                                </select>
                                <input
                                    type="number"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="Sales Price"
                                    value={newProd.sales_price}
                                    onChange={e => setNewProd({ ...newProd, sales_price: parseFloat(e.target.value) })}
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Update Stock Modal */}
            {isUpdateStockOpen && selectedProduct && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-2">Update Quantity</h2>
                        <p className="text-slate-500 mb-6">Adjust stock for <span className="font-bold text-slate-800">{selectedProduct.name}</span></p>

                        <form onSubmit={handleStockUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => setStockUpdate({ ...stockUpdate, type: 'in' })}
                                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${stockUpdate.type === 'in' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
                                    >
                                        Add Stock (+)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setStockUpdate({ ...stockUpdate, type: 'out' })}
                                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${stockUpdate.type === 'out' ? 'bg-white shadow-sm text-red-600' : 'text-slate-500'}`}
                                    >
                                        Remove Stock (-)
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantity</label>
                                <input
                                    type="number"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-lg"
                                    placeholder="0"
                                    value={stockUpdate.quantity}
                                    onChange={e => setStockUpdate({ ...stockUpdate, quantity: e.target.value })}
                                    required
                                    min="0.1"
                                    step="0.1"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Warehouse</label>
                                <select
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={stockUpdate.warehouse_id}
                                    onChange={e => setStockUpdate({ ...stockUpdate, warehouse_id: e.target.value })}
                                >
                                    {warehouses.map(wh => (
                                        <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                                    ))}
                                    {warehouses.length === 0 && <option value="">No Warehouses Created</option>}
                                </select>
                            </div>

                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                placeholder="Reference (Optional)"
                                value={stockUpdate.reference}
                                onChange={e => setStockUpdate({ ...stockUpdate, reference: e.target.value })}
                            />

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsUpdateStockOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200">Update Stock</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {isEditOpen && editProd && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Edit Product</h2>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Product Name"
                                value={editProd.name}
                                onChange={e => setEditProd({ ...editProd, name: e.target.value })}
                                required
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <select
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={editProd.type}
                                    onChange={e => setEditProd({ ...editProd, type: e.target.value })}
                                >
                                    <option value="storable">Storable Product</option>
                                    <option value="service">Service</option>
                                    <option value="consumable">Consumable</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Sales Price</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="Sales Price"
                                        value={editProd.sales_price}
                                        onChange={e => setEditProd({ ...editProd, sales_price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Cost Price</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="Cost Price"
                                        value={editProd.cost_price}
                                        onChange={e => setEditProd({ ...editProd, cost_price: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductList;
