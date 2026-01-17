
import React from 'react';

const allApps = [
    { title: "CRM", icon: "🤝", desc: "Manage leads & customers", color: "from-purple-500 to-indigo-500", route: "crm", permissionKey: "crm" },
    { title: "Sales", icon: "💰", desc: "Quotations & Orders", color: "from-blue-500 to-cyan-500", route: "sales", permissionKey: "sales" },
    { title: "Purchase", icon: "🛒", desc: "RFQs & Purchase Orders", color: "from-pink-500 to-rose-500", route: "purchase", permissionKey: "purchase" },
    { title: "Point of Sale", icon: "🏪", desc: "Retail & Restaurant POS", color: "from-pink-500 to-rose-500", route: "pos", permissionKey: "pos" },
    { title: "Inventory", icon: "📦", desc: "Stock & Warehouses", color: "from-amber-400 to-orange-500", route: "inventory", permissionKey: "inventory" },
    { title: "Project", icon: "📅", desc: "Tasks & Timesheets", color: "from-violet-500 to-purple-500", route: "projects", permissionKey: "projects" },
    { title: "HR", icon: "👥", desc: "HR & Employees", color: "from-sky-500 to-blue-600", route: "hr", permissionKey: "hr" },
    { title: "Reports", icon: "📊", desc: "Analytics & Insights", color: "from-emerald-400 to-teal-500", route: "reporting", permissionKey: "reporting" },
    { title: "Settings", icon: "⚙️", desc: "System & Users", color: "from-slate-500 to-slate-700", route: "settings", permissionKey: "settings" },
];

const Launchpad = ({ setActiveTab, currentUser }) => {
    // Filter apps based on user permissions
    const apps = allApps.filter(app => {
        // Admin users see everything
        if (currentUser?.is_admin) return true;
        // Check specific permission for this app
        return currentUser?.permissions?.[app.permissionKey] !== false;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col items-center justify-center py-10 text-center">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-slate-500 mb-4">
                    Welcome to OmniBusiness
                </h1>
                <p className="text-slate-500 text-lg max-w-2xl">
                    Select an application to get started. All your business tools in one place.
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 hover:gap-6 transition-all">
                {apps.map((app, idx) => (
                    <div
                        key={idx}
                        onClick={() => !app.comingSoon && setActiveTab(app.route)}
                        className={`group relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer ${app.comingSoon ? 'opacity-75 grayscale-[0.5] hover:grayscale-0 cursor-not-allowed' : ''}`}
                    >
                        {/* Background Gradient Blob */}
                        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br ${app.color} opacity-10 group-hover:opacity-20 transition-opacity blur-xl`}></div>

                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center text-2xl shadow-lg mb-4 group-hover:scale-110 transition-transform`}>
                            {app.icon}
                        </div>

                        <h3 className="text-xl font-bold text-slate-800 mb-1">{app.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{app.desc}</p>

                        {app.comingSoon && (
                            <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-1 rounded-full">Coming Soon</span>
                        )}
                    </div>
                ))}
            </div>

            <div className="mt-12 p-8 rounded-3xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex justify-between items-center shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">OmniBusiness Enterprise</h3>
                    <p className="text-slate-300 max-w-md">Upgrade to unlock advanced features like Multi-Company, AI Insights, and more.</p>
                </div>
                <button className="relative z-10 px-6 py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg">
                    Upgrade Now
                </button>

                {/* Decorative Circles */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500 opacity-10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl"></div>
            </div>
        </div>
    );
};

export default Launchpad;

