import { useState, useEffect } from 'react';
import { fetchInvoices, fetchContacts, fetchOverdueAlerts } from '../api';

const Dashboard = ({ token }) => {
    const [stats, setStats] = useState({ revenue: 0, activeLeads: 0, invoicesSent: 0 });
    const [loading, setLoading] = useState(true);
    const [overdueAlerts, setOverdueAlerts] = useState({ total_overdue_count: 0, total_overdue_amount: 0, items: [] });

    useEffect(() => {
        const loadStats = async () => {
            try {
                const [invoices, contacts] = await Promise.all([
                    fetchInvoices(token),
                    fetchContacts(token)
                ]);

                const revenue = invoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0);
                const activeLeads = contacts.filter(c => c.status === 'lead').length;

                setStats({
                    revenue,
                    activeLeads,
                    invoicesSent: invoices.length
                });

                // Load overdue alerts
                try {
                    const overdue = await fetchOverdueAlerts(token);
                    setOverdueAlerts(overdue);
                } catch (err) {
                    console.error("Failed to load overdue alerts:", err);
                }
            } catch (err) {
                console.error("Failed to load dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };

        if (token) loadStats();
    }, [token]);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>

            {/* Overdue Alert Banner */}
            {overdueAlerts.total_overdue_count > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🚨</span>
                        <div>
                            <h3 className="font-bold text-red-800">Overdue Payments Alert</h3>
                            <p className="text-red-600">
                                <span className="font-bold">{overdueAlerts.total_overdue_count}</span> items overdue, totaling{' '}
                                <span className="font-bold">${overdueAlerts.total_overdue_amount.toFixed(2)}</span>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Revenue Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-32">
                    <div>
                        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Revenue</h3>
                        <p className="text-3xl font-bold text-slate-900 mt-1">${stats.revenue.toFixed(2)}</p>
                    </div>
                    <div className="text-xs text-green-600 font-medium flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                        +100% from last month
                    </div>
                </div>

                {/* Leads Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-32">
                    <div>
                        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Active Leads</h3>
                        <p className="text-3xl font-bold text-blue-600 mt-1">{stats.activeLeads}</p>
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                        Potential customers
                    </div>
                </div>

                {/* Invoices Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-32">
                    <div>
                        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Invoices Sent</h3>
                        <p className="text-3xl font-bold text-purple-600 mt-1">{stats.invoicesSent}</p>
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                        Lifetime total
                    </div>
                </div>

                {/* Overdue Badge Card */}
                <div className={`p-6 rounded-2xl shadow-sm border flex flex-col justify-between h-32 ${overdueAlerts.total_overdue_count > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100'}`}>
                    <div>
                        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Overdue</h3>
                        <p className={`text-3xl font-bold mt-1 ${overdueAlerts.total_overdue_count > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {overdueAlerts.total_overdue_count}
                        </p>
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                        {overdueAlerts.total_overdue_count > 0 ? `$${overdueAlerts.total_overdue_amount.toFixed(2)} pending` : 'All payments on time!'}
                    </div>
                </div>
            </div>

            {/* Overdue Items List */}
            {overdueAlerts.items?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="text-lg font-bold text-red-800 mb-4">⚠️ Overdue Items</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-red-50">
                                <tr>
                                    <th className="text-left p-3 font-medium text-gray-600">Type</th>
                                    <th className="text-left p-3 font-medium text-gray-600">Reference</th>
                                    <th className="text-left p-3 font-medium text-gray-600">Client</th>
                                    <th className="text-left p-3 font-medium text-gray-600">Due Date</th>
                                    <th className="text-right p-3 font-medium text-gray-600">Days Overdue</th>
                                    <th className="text-right p-3 font-medium text-gray-600">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {overdueAlerts.items.slice(0, 5).map((item, idx) => (
                                    <tr key={idx} className="hover:bg-red-25">
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded text-xs ${item.type === 'invoice' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                {item.type === 'invoice' ? 'Invoice' : 'Sale'}
                                            </span>
                                        </td>
                                        <td className="p-3 font-mono text-gray-700">{item.reference}</td>
                                        <td className="p-3 text-gray-700">{item.client_name || '-'}</td>
                                        <td className="p-3 text-gray-500">{item.due_date}</td>
                                        <td className="p-3 text-right text-red-600 font-bold">{item.days_overdue} days</td>
                                        <td className="p-3 text-right font-medium">${item.amount.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Recent Activity Mockup */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                    <div className="flex items-center gap-4 text-sm">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-slate-500">System initialization complete</span>
                        <span className="text-slate-300 ml-auto">Just now</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-slate-500">Revenue calculation updated</span>
                        <span className="text-slate-300 ml-auto">1 min ago</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
