import React, { useState } from 'react';
import PurchaseDashboard from './PurchaseDashboard';
import PurchaseOrderForm from './PurchaseOrderForm';
import InvoiceList from '../InvoiceList';
import Payments from '../Payments';
import ContactList from '../ContactList';

const PurchaseModule = ({ token }) => {
    const [activeTab, setActiveTab] = useState('orders');
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);

    const tabs = [
        { id: 'orders', label: '📦 Orders', icon: '📦' },
        { id: 'invoices', label: '📄 Bills', icon: '📄' },
        { id: 'payments', label: '💳 Payments', icon: '💳' },
        { id: 'vendors', label: '🏢 Vendors', icon: '🏢' },
    ];

    const renderContent = () => {
        if (activeTab === 'orders') {
            if (isCreatingOrder) {
                return <PurchaseOrderForm token={token} onBack={() => setIsCreatingOrder(false)} />;
            }
            return <PurchaseDashboard token={token} onCreateClick={() => setIsCreatingOrder(true)} />;
        }

        if (activeTab === 'invoices') {
            return (
                <div className="p-8">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-800">Vendor Bills</h1>
                        <p className="text-gray-500 mt-1">Manage bills and invoices from your vendors</p>
                    </div>
                    <InvoiceList token={token} invoiceType="vendor" />
                </div>
            );
        }

        if (activeTab === 'payments') {
            return (
                <div className="p-8">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-800">Vendor Payments</h1>
                        <p className="text-gray-500 mt-1">Track payments made to vendors</p>
                    </div>
                    <Payments token={token} paymentType="vendor" />
                </div>
            );
        }

        if (activeTab === 'vendors') {
            return (
                <div className="p-8">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-800">Vendors</h1>
                        <p className="text-gray-500 mt-1">Manage your supplier and vendor contacts</p>
                    </div>
                    <ContactList token={token} filterType="vendor" />
                </div>
            );
        }

        return null;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Tab Navigation */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="flex gap-1 px-8 pt-4">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                setIsCreatingOrder(false);
                            }}
                            className={`px-6 py-3 font-medium text-sm rounded-t-lg transition-all ${activeTab === tab.id
                                    ? 'bg-purple-600 text-white shadow-lg'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="bg-gray-50">
                {renderContent()}
            </div>
        </div>
    );
};

export default PurchaseModule;
