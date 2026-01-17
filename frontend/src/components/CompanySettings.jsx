
import React, { useState, useEffect } from 'react';
import { fetchTenant, updateBranding, resetTenantData } from '../api';

export default function CompanySettings({ token, onBrandingUpdate }) {
    const [tenant, setTenant] = useState(null);
    const [name, setName] = useState('');
    const [color, setColor] = useState('#2563eb');
    const [logoFile, setLogoFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const data = await fetchTenant(token);
            setTenant(data);
            setName(data.name);
            if (data.brand_color) setColor(data.brand_color);
        } catch (err) {
            console.error(err);
            setError("Failed to load company settings.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        const formData = new FormData();
        if (logoFile) formData.append('file', logoFile);
        formData.append('color', color);

        try {
            const updatedTenant = await updateBranding(token, formData);
            setTenant(updatedTenant);
            setSuccess('Company branding updated successfully!');
            // Notify parent to update Sidebar immediately
            if (onBrandingUpdate) onBrandingUpdate(updatedTenant);
        } catch (err) {
            setError(err.message || 'Failed to update settings');
        } finally {
            setLoading(false);
        }
    };

    const handleResetData = async () => {
        const confirmText = prompt(
            "⚠️ WARNING: This will delete ALL your business data!\n\n" +
            "This includes: contacts, notes, tasks, appointments, sales orders, purchase orders, " +
            "invoices, products, inventory, projects, employees, and all related data.\n\n" +
            "Your user account and settings will be preserved.\n\n" +
            "Type 'DELETE' to confirm:"
        );

        if (confirmText !== 'DELETE') {
            if (confirmText !== null) {
                alert('Reset cancelled. You must type "DELETE" exactly to confirm.');
            }
            return;
        }

        setResetting(true);
        setError('');
        setSuccess('');

        try {
            console.log("Starting data reset...");
            const result = await resetTenantData(token);
            console.log("Reset result:", result);
            setSuccess('All business data has been reset successfully!');
            // Refresh the page after a short delay to reload data
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            console.error("Reset error:", err);
            setError(err.message || 'Failed to reset data. Check console for details.');
            alert("Error resetting data: " + (err.message || "Unknown error"));
        } finally {
            setResetting(false);
        }
    };

    if (error && !tenant) return <div className="p-8 text-center text-red-500">Error: {error}</div>;
    if (!tenant) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Company Settings</h2>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl">{error}</div>}
                {success && <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-xl">{success}</div>}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Info */}
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">General Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="My Agency"
                                />
                                <p className="text-xs text-slate-400 mt-2">Visible on invoices and emails.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Support Email</label>
                                <input
                                    type="email"
                                    disabled
                                    value="support@omnibusiness.com" // Placeholder or actual data
                                    className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-slate-100"></div>

                    {/* Branding */}
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">White Labeling</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Brand Color</label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="color"
                                        value={color}
                                        onChange={(e) => setColor(e.target.value)}
                                        className="h-12 w-24 rounded cursor-pointer border-0 p-0"
                                    />
                                    <span className="text-slate-600 font-mono text-sm">{color}</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-2">Used for buttons, links, and accents.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Company Logo</label>
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">
                                        {logoFile ? (
                                            <img src={URL.createObjectURL(logoFile)} alt="Preview" className="max-w-full max-h-full object-contain" />
                                        ) : tenant.logo_url ? (
                                            <img src={`http://localhost:8000${tenant.logo_url}`} alt="Current Logo" className="max-w-full max-h-full object-contain" />
                                        ) : (
                                            <span className="text-slate-300 text-xs">No Logo</span>
                                        )}
                                    </div>
                                    <div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setLogoFile(e.target.files[0])}
                                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                                        />
                                        <p className="text-xs text-slate-400 mt-2">Recommended size: 512x512px (PNG/JPG)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6 flex justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg disabled:opacity-70"
                        >
                            {loading ? 'Saving Changes...' : 'Save Settings'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Danger Zone */}
            <div className="mt-8 bg-red-50 rounded-3xl shadow-sm border border-red-200 p-8">
                <h3 className="text-lg font-semibold text-red-800 mb-2">⚠️ Danger Zone</h3>
                <p className="text-sm text-red-600 mb-4">
                    These actions are destructive and cannot be undone.
                </p>

                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-red-200">
                    <div>
                        <h4 className="font-medium text-slate-900">Reset All Business Data</h4>
                        <p className="text-sm text-slate-500">Delete all contacts, orders, invoices, products, and related data. User accounts are preserved.</p>
                    </div>
                    <button
                        onClick={handleResetData}
                        disabled={resetting}
                        className="px-6 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-70"
                    >
                        {resetting ? 'Resetting...' : 'Reset Data'}
                    </button>
                </div>
            </div>
        </div>
    );
}

