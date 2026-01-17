import React, { useState, useEffect } from 'react';
import { fetchPurchaseOrders, confirmPurchaseOrder } from '../../api';

const PurchaseDashboard = ({ token, onCreateClick }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadOrders = async () => {
        try {
            const data = await fetchPurchaseOrders(token);
            setOrders(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, [token]);

    const handleConfirm = async (id) => {
        console.log('[PurchaseDashboard] Confirm clicked for order:', id);
        try {
            console.log('[PurchaseDashboard] Calling API to confirm order...');
            const result = await confirmPurchaseOrder(token, id);
            console.log('[PurchaseDashboard] Order confirmed successfully:', result);
            alert('Order confirmed successfully!');
            loadOrders();
        } catch (err) {
            console.error('[PurchaseDashboard] Confirm failed:', err);
            alert("Failed to confirm: " + err.message);
        }
    };

    if (loading) return <div className="p-8">Loading Purchasing...</div>;

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Purchase Orders</h1>
                <button
                    onClick={onCreateClick}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
                >
                    + Create RFQ
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-100 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600">Order Ref</th>
                            <th className="p-4 font-semibold text-gray-600">State</th>
                            <th className="p-4 font-semibold text-gray-600">Total</th>
                            <th className="p-4 font-semibold text-gray-600">Date</th>
                            <th className="p-4 font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-50 transition">
                                <td className="p-4 font-medium text-gray-800">{order.name}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${order.state === 'purchase' ? 'bg-green-100 text-green-700' :
                                        order.state === 'cancel' ? 'bg-red-100 text-red-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                        {order.state === 'draft' ? 'RFQ' : order.state.toUpperCase()}
                                    </span>
                                </td>
                                <td className="p-4 font-medium">${order.amount_total.toFixed(2)}</td>
                                <td className="p-4 text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                                <td className="p-4">
                                    {order.state === 'draft' && (
                                        <button
                                            onClick={() => handleConfirm(order.id)}
                                            className="text-green-600 hover:text-green-800 text-sm font-medium mr-3"
                                        >
                                            Confirm
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {orders.length === 0 && (
                    <div className="p-8 text-center text-gray-500">No purchase orders found. Create an RFQ to get started.</div>
                )}
            </div>
        </div>
    );
};

export default PurchaseDashboard;
