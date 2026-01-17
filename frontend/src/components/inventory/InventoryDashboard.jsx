import React, { useEffect, useState } from 'react';
import { fetchWarehouses, createWarehouse, fetchProducts } from '../../api';

const InventoryDashboard = ({ token }) => {
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newWh, setNewWh] = useState({ name: '', code: '', address: '' });

    useEffect(() => {
        loadData();
    }, [token]);

    const loadData = async () => {
        try {
            const whData = await fetchWarehouses(token);
            const prodData = await fetchProducts(token);
            setWarehouses(whData);
            setProducts(prodData);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createWarehouse(token, newWh);
            setIsCreateOpen(false);
            setNewWh({ name: '', code: '', address: '' });
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-8">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-3xl p-6 text-white shadow-lg">
                    <h3 className="text-indigo-100 font-medium">Total Products</h3>
                    <div className="text-4xl font-bold mt-2">{products.length}</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg">
                    <h3 className="text-emerald-100 font-medium">Total Warehouses</h3>
                    <div className="text-4xl font-bold mt-2">{warehouses.length}</div>
                </div>
                <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-lg">
                    <h3 className="text-amber-100 font-medium">Stock Transfers</h3>
                    <div className="text-4xl font-bold mt-2">0</div>
                </div>
            </div>

            {/* Warehouse Cards */}
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Warehouses</h3>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
                >
                    + New Warehouse
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {warehouses.map(wh => (
                    <div key={wh.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h4 className="font-bold text-lg text-slate-900">{wh.name}</h4>
                                <span className="text-slate-500 text-sm font-mono bg-slate-100 px-2 py-1 rounded-md">{wh.code}</span>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                🏢
                            </div>
                        </div>

                        <div className="space-y-3">
                            <ActionRow label="Receipts" count={0} action="Process" color="bg-blue-50 text-blue-600" />
                            <ActionRow label="Delivery Orders" count={0} action="Process" color="bg-emerald-50 text-emerald-600" />
                            <ActionRow label="Internal Transfers" count={0} action="Process" color="bg-amber-50 text-amber-600" />
                        </div>
                    </div>
                ))}

                {warehouses.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        No warehouses found. Create one directly!
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Warehouse</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Warehouse Name (e.g. San Francisco)"
                                value={newWh.name}
                                onChange={e => setNewWh({ ...newWh, name: e.target.value })}
                                required
                            />
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Short Code (e.g. SF)"
                                value={newWh.code}
                                onChange={e => setNewWh({ ...newWh, code: e.target.value })}
                                required
                            />
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Address"
                                value={newWh.address}
                                onChange={e => setNewWh({ ...newWh, address: e.target.value })}
                            />
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const ActionRow = ({ label, count, action, color }) => (
    <div className="flex justify-between items-center group/row cursor-pointer hover:bg-slate-50 p-2 rounded-lg -mx-2 transition-colors">
        <div>
            <div className="text-sm font-bold text-slate-700">{label}</div>
            <div className="text-xs text-slate-400">{count} To Process</div>
        </div>
        <button className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide opacity-0 group-hover/row:opacity-100 transition-opacity ${color}`}>
            {action}
        </button>
    </div>
);

export default InventoryDashboard;
