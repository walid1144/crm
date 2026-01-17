import React, { useState } from 'react';

export default function LeaveRequestForm({ token, leaveTypes, employees, onClose, onSave }) {
    const [formData, setFormData] = useState({
        employee_id: '',
        leave_type_id: '',
        date_from: '',
        date_to: '',
        description: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await onSave({
                ...formData,
                employee_id: formData.employee_id,
                leave_type_id: formData.leave_type_id
            });
            onClose();
        } catch (err) {
            alert('Failed to request leave: ' + err.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-xl font-bold text-gray-800">Request Time Off</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Employee Selection (if admin) or auto-fill */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                        <select
                            required
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none"
                            value={formData.employee_id}
                            onChange={e => setFormData({ ...formData, employee_id: e.target.value })}
                        >
                            <option value="">- Select Employee -</option>
                            {employees.map(e => (
                                <option key={e.id} value={e.id}>{e.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Leave Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                        <select
                            required
                            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none"
                            value={formData.leave_type_id}
                            onChange={e => setFormData({ ...formData, leave_type_id: e.target.value })}
                        >
                            <option value="">- Select Type -</option>
                            {leaveTypes.map(lt => (
                                <option key={lt.id} value={lt.id}>{lt.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                            <input
                                required
                                type="date"
                                className="w-full p-2 border rounded-lg outline-none"
                                value={formData.date_from}
                                onChange={e => setFormData({ ...formData, date_from: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                            <input
                                required
                                type="date"
                                className="w-full p-2 border rounded-lg outline-none"
                                value={formData.date_to}
                                onChange={e => setFormData({ ...formData, date_to: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                        <textarea
                            className="w-full p-2 border rounded-lg outline-none h-24 resize-none"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Reason for leave..."
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-yellow-600 text-white font-medium rounded-lg hover:bg-yellow-700">Submit Request</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
