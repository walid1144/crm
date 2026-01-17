
import React, { useState } from 'react';

export default function Sidebar({ activeTab, setActiveTab, onLogout, tenant, currentUser }) {
    const [financeExpanded, setFinanceExpanded] = useState(false);

    // Finance sub-items
    const financeSubItems = [
        { id: 'accounting', label: 'Chart of Accounts' },
        { id: 'taxes', label: 'Tax Settings' },
        { id: 'journals', label: 'Journal Entries' },
        { id: 'finance-reports', label: 'Financial Reports' },
        { id: 'profit-loss', label: 'Profit & Loss' },
        { id: 'trial-balance', label: 'Trial Balance' },
        { id: 'general-ledger', label: 'General Ledger' },
    ];

    const allMenuItems = [
        { id: 'launchpad', label: 'Launchpad', public: true },
        { id: 'dashboard', label: 'Dashboard', public: true },
        { id: 'crm', label: 'CRM' },
        { id: 'sales', label: 'Sales' },
        { id: 'invoices', label: 'Invoices' },
        { id: 'purchase', label: 'Purchase' },
        { id: 'inventory', label: 'Inventory' },
        { id: 'projects', label: 'Projects' },
        { id: 'hr', label: 'HR' },
        { id: 'pos', label: 'POS' },
        { id: 'conversations', label: 'Conversations', public: true },
        { id: 'calendars', label: 'Calendars', public: true },
        { id: 'automation', label: 'Automation', public: true },
        { id: 'sites', label: 'Sites', public: true },
        { id: 'reputation', label: 'Reputation', public: true },
        { id: 'reporting', label: 'Reporting' },
        { id: 'finance', label: '💰 Finance', hasSubmenu: true },
        { id: 'settings', label: 'Settings' },
    ];

    // Filter menu based on user permissions
    const menu = allMenuItems.filter(item => {
        if (item.public) return true;
        if (currentUser?.is_admin) return true;
        return currentUser?.permissions?.[item.id] !== false;
    });

    // Check if any finance sub-tab is active
    const isFinanceActive = financeSubItems.some(sub => sub.id === activeTab);

    // Auto-expand finance if a sub-item is active
    React.useEffect(() => {
        if (isFinanceActive) {
            setFinanceExpanded(true);
        }
    }, [isFinanceActive]);

    const handleMenuClick = (item) => {
        if (item.hasSubmenu) {
            setFinanceExpanded(!financeExpanded);
        } else {
            setActiveTab(item.id);
        }
    };

    return (
        <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 shadow-xl z-20">
            <div className="p-8 flex items-center gap-3">
                {tenant?.logo_url ? (
                    <div className="w-10 h-10 rounded-lg bg-white p-1">
                        <img src={`http://localhost:8000${tenant.logo_url}`} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                ) : (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center font-bold text-lg">
                        {tenant?.name?.charAt(0) || 'O'}
                    </div>
                )}
                <div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent truncate max-w-[140px]">
                        {tenant?.name || 'OmniBusiness'}
                    </h1>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">SaaS Platform</p>
                </div>
            </div>
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                {menu.map(item => (
                    <div key={item.id}>
                        <button
                            onClick={() => handleMenuClick(item)}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-between ${(activeTab === item.id || (item.hasSubmenu && isFinanceActive))
                                ? 'bg-blue-600 shadow-lg shadow-blue-500/30 text-white font-medium'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <span>{item.label}</span>
                            {item.hasSubmenu && (
                                <span className="text-xs">{financeExpanded ? '▼' : '▶'}</span>
                            )}
                        </button>

                        {/* Finance Submenu */}
                        {item.hasSubmenu && financeExpanded && (
                            <div className="ml-4 mt-1 space-y-1 border-l-2 border-slate-700 pl-2">
                                {financeSubItems.map(sub => (
                                    <button
                                        key={sub.id}
                                        onClick={() => setActiveTab(sub.id)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${activeTab === sub.id
                                            ? 'bg-blue-500/20 text-blue-400 font-medium'
                                            : 'text-slate-500 hover:bg-slate-800 hover:text-white'
                                            }`}
                                    >
                                        {sub.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </nav>
            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-green-500"></div>
                    <div className="flex-1">
                        <p className="text-sm font-medium truncate">{currentUser?.email?.split('@')[0] || 'User'}</p>
                        <p className="text-xs text-slate-500">{currentUser?.is_admin ? 'Admin' : 'User'}</p>
                    </div>
                </div>
                <button
                    onClick={onLogout}
                    className="w-full mt-2 px-4 py-2 text-xs text-slate-500 hover:text-white transition-colors border border-slate-800 rounded-lg hover:border-slate-600"
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
}

