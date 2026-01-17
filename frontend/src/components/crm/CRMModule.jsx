import React, { useState } from 'react';
import ContactList from '../ContactList';
import OpportunityPipeline from './OpportunityPipeline';

const CRMModule = ({ token }) => {
    const [activeTab, setActiveTab] = useState('customers');

    const tabs = [
        { id: 'customers', label: '👥 Customers', icon: '👥' },
        { id: 'opportunities', label: '🎯 Opportunities', icon: '🎯' },
    ];

    const renderContent = () => {
        if (activeTab === 'customers') {
            return (
                <div className="p-8">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-800">Customers</h1>
                        <p className="text-gray-500 mt-1">Manage your customer contacts and relationships</p>
                    </div>
                    <ContactList token={token} filterType="customer" />
                </div>
            );
        }

        if (activeTab === 'opportunities') {
            return <OpportunityPipeline token={token} />;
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
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 font-medium text-sm rounded-t-lg transition-all ${activeTab === tab.id
                                    ? 'bg-blue-600 text-white shadow-lg'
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

export default CRMModule;
