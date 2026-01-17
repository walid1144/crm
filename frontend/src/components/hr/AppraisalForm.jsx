import React, { useState, useEffect } from 'react';
import { fetchEmployees, createAppraisal, updateAppraisal, fetchGoals } from '../../api';
import GoalsList from './GoalsList';
import GoalForm from './GoalForm';

export default function AppraisalForm({ token, appraisal = null, onClose, onSuccess }) {
    const [activeTab, setActiveTab] = useState('goals');
    const [employees, setEmployees] = useState([]);
    const [isGoalFormOpen, setIsGoalFormOpen] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState(null);

    const [formData, setFormData] = useState({
        employee_id: '',
        manager_id: '',
        date_close: '',
        state: 'new',
        final_rating: '',
        summary_note: '',
        self_assessment: ''
    });

    useEffect(() => {
        loadEmployees();
        if (appraisal) {
            setFormData({
                employee_id: appraisal.employee_id || '',
                manager_id: appraisal.manager_id || '',
                date_close: appraisal.date_close || '',
                state: appraisal.state || 'new',
                final_rating: appraisal.final_rating || '',
                summary_note: appraisal.summary_note || '',
                self_assessment: appraisal.self_assessment || ''
            });
        }
    }, [appraisal]);

    const loadEmployees = async () => {
        try {
            const data = await fetchEmployees(token);
            setEmployees(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (appraisal) {
                await updateAppraisal(token, appraisal.id, formData);
            } else {
                await createAppraisal(token, formData);
            }
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            alert(`Failed to ${appraisal ? 'update' : 'create'} appraisal`);
        }
    };

    const getStateBadge = (state) => {
        const badges = {
            new: 'bg-slate-100 text-slate-700',
            pending: 'bg-blue-100 text-blue-700',
            done: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700'
        };
        return badges[state] || badges.new;
    };

    const tabs = [
        { id: 'goals', label: 'Goals & KPIs', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
        { id: 'self', label: 'Self-Assessment', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
        { id: 'final', label: 'Final Assessment', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' }
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold text-slate-900">
                            {appraisal ? 'Edit Appraisal' : 'New Appraisal'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 rounded-lg transition"
                        >
                            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Basic Info */}
                    <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Employee <span className="text-red-500">*</span>
                            </label>
                            <select
                                required
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                value={formData.employee_id}
                                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                                disabled={!!appraisal}
                            >
                                <option value="">Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Manager
                            </label>
                            <select
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                value={formData.manager_id}
                                onChange={(e) => setFormData({ ...formData, manager_id: e.target.value })}
                            >
                                <option value="">Select Manager</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Deadline
                            </label>
                            <input
                                type="date"
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                value={formData.date_close}
                                onChange={(e) => setFormData({ ...formData, date_close: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Status Bar */}
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-700">Status:</span>
                        <div className="flex gap-2">
                            {['new', 'pending', 'done', 'cancelled'].map(state => (
                                <button
                                    key={state}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, state })}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition ${formData.state === state
                                            ? getStateBadge(state)
                                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                        }`}
                                >
                                    {state}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 mt-4 border-b border-slate-200">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-3 font-medium transition ${activeTab === tab.id
                                        ? 'text-blue-600 border-b-2 border-blue-600'
                                        : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} />
                                </svg>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'goals' && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-slate-900">Goals & KPIs</h3>
                                {appraisal && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedGoal(null);
                                            setIsGoalFormOpen(true);
                                        }}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition text-sm flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                        </svg>
                                        Add Goal
                                    </button>
                                )}
                            </div>
                            {appraisal ? (
                                <GoalsList
                                    token={token}
                                    appraisalId={appraisal.id}
                                    onEdit={(goal) => {
                                        setSelectedGoal(goal);
                                        setIsGoalFormOpen(true);
                                    }}
                                />
                            ) : (
                                <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                                    <p className="text-slate-500">Save the appraisal first to add goals</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'self' && (
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Employee Self-Assessment</h3>
                            <textarea
                                rows="10"
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Employee's self-assessment of their performance..."
                                value={formData.self_assessment}
                                onChange={(e) => setFormData({ ...formData, self_assessment: e.target.value })}
                            />
                            <p className="text-sm text-slate-500 mt-2">
                                This section can be filled by the employee before the manager review.
                            </p>
                        </div>
                    )}

                    {activeTab === 'final' && (
                        <div className="space-y-5">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 mb-4">Manager's Final Assessment</h3>

                                {/* Rating */}
                                <div className="mb-5">
                                    <label className="block text-sm font-medium text-slate-700 mb-3">
                                        Overall Rating
                                    </label>
                                    <div className="flex gap-3">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, final_rating: `${star}_star` })}
                                                className="group"
                                            >
                                                <svg
                                                    className={`w-10 h-10 transition ${formData.final_rating && star <= parseInt(formData.final_rating.split('_')[0])
                                                            ? 'text-yellow-400 fill-current'
                                                            : 'text-slate-300 group-hover:text-yellow-200'
                                                        }`}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                                </svg>
                                            </button>
                                        ))}
                                    </div>
                                    {formData.final_rating && (
                                        <p className="text-sm text-slate-600 mt-2">
                                            Rating: {formData.final_rating.replace('_', ' ').replace('star', 'Star')}
                                        </p>
                                    )}
                                </div>

                                {/* Summary */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Summary & Comments
                                    </label>
                                    <textarea
                                        rows="10"
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Provide detailed feedback on the employee's performance, achievements, and areas for improvement..."
                                        value={formData.summary_note}
                                        onChange={(e) => setFormData({ ...formData, summary_note: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-medium transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                        >
                            {appraisal ? 'Update Appraisal' : 'Create Appraisal'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Goal Form Modal */}
            {isGoalFormOpen && appraisal && (
                <GoalForm
                    token={token}
                    goal={selectedGoal}
                    employeeId={appraisal.employee_id}
                    appraisalId={appraisal.id}
                    onClose={() => {
                        setIsGoalFormOpen(false);
                        setSelectedGoal(null);
                    }}
                    onSuccess={() => {
                        setIsGoalFormOpen(false);
                        setSelectedGoal(null);
                        // Trigger goals list refresh
                    }}
                />
            )}
        </div>
    );
}
