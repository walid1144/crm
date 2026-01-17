import React, { useState } from 'react';

export default function ContractForm({ token, employees, structures, onClose, onSave }) {
    const [formData, setFormData] = useState({
        employee_id: '',
        name: '',
        structure_id: '',
        wage: '',
        date_start: new Date().toISOString().split('T')[0],
        date_end: '',
        state: 'draft'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                wage: parseFloat(formData.wage),
                employee_id: formData.employee_id,
                structure_id: formData.structure_id
            };
            await onSave(payload);
            onClose();
        } catch (err) {
            alert('Failed to save contract: ' + err.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-xl font-bold text-gray-800">New Contract</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Employee */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                            <select
                                required
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                value={formData.employee_id}
                                onChange={e => setFormData({ ...formData, employee_id: e.target.value })}
                            >
                                <option value="">- Select Employee -</option>
                                {employees.map(e => (
                                    <option key={e.id} value={e.id}>{e.name} ({e.job_title})</option>
                                ))}
                            </select>
                        </div>

                        {/* Contract Reference */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Contract Reference</label>
                            <input
                                required
                                type="text"
                                placeholder="e.g. CONTRACT/001"
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        {/* Salary Structure */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Salary Structure</label>
                            <select
                                required
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                value={formData.structure_id}
                                onChange={e => setFormData({ ...formData, structure_id: e.target.value })}
                            >
                                <option value="">- Select Structure -</option>
                                {structures && structures.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Wage */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Wage</label>
                            <input
                                required
                                type="number"
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                value={formData.wage}
                                onChange={e => setFormData({ ...formData, wage: e.target.value })}
                            />
                        </div>

                        {/* Dates */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                required
                                type="date"
                                className="w-full p-2 border rounded-lg outline-none"
                                value={formData.date_start}
                                onChange={e => setFormData({ ...formData, date_start: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded-lg outline-none"
                                value={formData.date_end}
                                onChange={e => setFormData({ ...formData, date_end: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700">Create Contract</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
