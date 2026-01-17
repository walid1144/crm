import React, { useState } from 'react';

export default function JobForm({ token, departments, onClose, onSave }) {
    const [formData, setFormData] = useState({
        title: '',
        department_id: '',
        description: '',
        expected_employees: 1,
        is_published: false
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await onSave({
                ...formData,
                department_id: formData.department_id || null,
                expected_employees: parseInt(formData.expected_employees)
            });
            onClose();
        } catch (err) {
            alert('Failed to save job position: ' + err.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-xl font-bold text-gray-800">New Job Position</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                        <input
                            required
                            type="text"
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <select
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            value={formData.department_id}
                            onChange={e => setFormData({ ...formData, department_id: e.target.value })}
                        >
                            <option value="">- Select Department -</option>
                            {departments.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Expected New Hires</label>
                        <input
                            type="number"
                            min="0"
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            value={formData.expected_employees}
                            onChange={e => setFormData({ ...formData, expected_employees: e.target.value })}
                        />
                    </div>

                    {/* Published Toggle */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={formData.is_published}
                            onChange={e => setFormData({ ...formData, is_published: e.target.checked })}
                            className="w-4 h-4 text-purple-600 rounded"
                        />
                        <label className="text-sm font-medium text-gray-700">Published on Recruitment Page</label>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700">Save Position</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
