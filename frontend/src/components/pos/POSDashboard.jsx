import React, { useEffect, useState } from 'react';
import { fetchPOSConfigs, createPOSConfig, openPOSSession } from '../../api';

const POSDashboard = ({ token, onOpenSession }) => {
    const [configs, setConfigs] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newConfigName, setNewConfigName] = useState('');

    useEffect(() => {
        loadConfigs();
    }, [token]);

    const loadConfigs = async () => {
        try {
            const data = await fetchPOSConfigs(token);
            setConfigs(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createPOSConfig(token, { name: newConfigName });
            setIsCreateOpen(false);
            setNewConfigName('');
            loadConfigs();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleOpenSession = async (configId) => {
        try {
            const session = await openPOSSession(token, configId);
            onOpenSession(session);
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Point of Sale</h3>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-sky-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-sky-600 transition-colors shadow-md shadow-sky-200"
                >
                    + New Register
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.isArray(configs) && configs.map(config => (
                    <div key={config.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-200 to-orange-300 opacity-20 rounded-bl-full"></div>

                        <div className="relative z-10">
                            <div className="text-4xl mb-4">🏪</div>
                            <h4 className="font-bold text-lg text-slate-900 mb-1">{config.name}</h4>
                            <p className="text-slate-500 text-sm mb-6">Main Shop</p>

                            <button
                                onClick={() => handleOpenSession(config.id)}
                                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg"
                            >
                                Open Session
                            </button>
                        </div>
                    </div>
                ))}

                {(!Array.isArray(configs) || configs.length === 0) && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        No registers found. Create one to start selling.
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Register</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none"
                                placeholder="Shop Name (e.g. Main POS)"
                                value={newConfigName}
                                onChange={e => setNewConfigName(e.target.value)}
                                required
                            />

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 shadow-lg shadow-sky-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default POSDashboard;
