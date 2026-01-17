import React, { useEffect, useState } from 'react';
import { fetchProducts, createPOSOrder } from '../../api';

const POSInterface = ({ token, session, onCloseSession }) => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadProducts();
    }, [token]);

    const loadProducts = async () => {
        try {
            const data = await fetchProducts(token);
            setProducts(data);
        } catch (err) {
            console.error(err);
        }
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.product.id === product.id);
        if (existing) {
            setCart(cart.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item));
        } else {
            setCart([...cart, { product, qty: 1 }]);
        }
    };

    const updateQty = (productId, delta) => {
        setCart(cart.map(item => {
            if (item.product.id === productId) {
                const newQty = Math.max(0, item.qty + delta);
                return { ...item, qty: newQty };
            }
            return item;
        }).filter(item => item.qty > 0));
    };

    const calculateTotal = () => {
        return cart.reduce((sum, item) => sum + (item.product.sales_price * item.qty), 0);
    };

    const handlePayment = async () => {
        if (cart.length === 0) return;
        const total = calculateTotal();

        const orderData = {
            session_id: session.id,
            amount_total: total,
            lines: cart.map(item => ({
                product_id: item.product.id,
                qty: item.qty,
                price_unit: item.product.sales_price
            }))
        };

        try {
            await createPOSOrder(token, orderData);
            alert(`Payment Succesful! Total: $${total.toFixed(2)}`);
            setCart([]);
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="fixed inset-0 bg-slate-100 z-50 flex flex-col md:flex-row h-screen w-screen overflow-hidden">
            {/* Left: Product Grid */}
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <button onClick={onCloseSession} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300">
                        Exit
                    </button>
                    <input
                        className="flex-1 max-w-md mx-4 p-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-500 outline-none"
                        placeholder="Search Products..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <div className="text-slate-500 font-bold">{session?.id.slice(0, 8)}...</div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-y-auto pb-20 no-scrollbar">
                    {filteredProducts.map(product => (
                        <div
                            key={product.id}
                            onClick={() => addToCart(product)}
                            className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col items-center text-center h-48 justify-between"
                        >
                            <div className="w-full h-24 bg-slate-50 rounded-xl mb-2 flex items-center justify-center text-4xl">
                                📦
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm line-clamp-2">{product.name}</h4>
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-bold mt-1">
                                ${product.sales_price}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Cart & Payment */}
            <div className="w-full md:w-96 bg-white shadow-2xl flex flex-col border-l border-slate-200">
                <div className="p-6 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-xl font-bold text-slate-800">Current Order</h3>
                    <p className="text-slate-500 text-sm">Customer: Walking Customer</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.map(item => (
                        <div key={item.product.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                            <div className="flex-1">
                                <h4 className="font-bold text-slate-800 text-sm">{item.product.name}</h4>
                                <div className="text-slate-500 text-xs">${item.product.sales_price} x {item.qty}</div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-slate-900">${(item.product.sales_price * item.qty).toFixed(2)}</span>
                                <div className="flex flex-col gap-1">
                                    <button onClick={(e) => { e.stopPropagation(); updateQty(item.product.id, 1) }} className="w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-xs font-bold hover:bg-slate-100">+</button>
                                    <button onClick={(e) => { e.stopPropagation(); updateQty(item.product.id, -1) }} className="w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-xs font-bold hover:bg-slate-100">-</button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {cart.length === 0 && (
                        <div className="text-center text-slate-400 py-10">Cart is empty</div>
                    )}
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-200">
                    <div className="flex justify-between items-center mb-2 text-slate-600">
                        <span>Subtotal</span>
                        <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-6 text-2xl font-bold text-slate-900">
                        <span>Total</span>
                        <span>${calculateTotal().toFixed(2)}</span>
                    </div>

                    <button
                        onClick={handlePayment}
                        disabled={cart.length === 0}
                        className="w-full py-4 bg-green-500 text-white rounded-2xl font-bold text-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <span>💳</span> Payment
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POSInterface;
