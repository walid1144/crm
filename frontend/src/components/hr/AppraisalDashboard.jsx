import React, { useState, useEffect } from 'react';
import { fetchAppraisals, fetchEmployees } from '../../api';
import AppraisalForm from './AppraisalForm';

export default function AppraisalDashboard({ token }) {
    const [appraisals, setAppraisals] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedAppraisal, setSelectedAppraisal] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [appraisalsData, employeesData] = await Promise.all([
                fetchAppraisals(token),
                fetchEmployees(token)
            ]);
            setAppraisals(appraisalsData);
            setEmployees(employeesData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(e => e.id === employeeId);
        return employee ? employee.name : 'Unknown';
    };

    const getEmployeeInitials = (employeeId) => {
        const name = getEmployeeName(employeeId);
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const isOverdue = (dateClose) => {
        if (!dateClose) return false;
        return new Date(dateClose) < new Date();
    };

    const groupedAppraisals = {
        new: appraisals.filter(a => a.state === 'new'),
        pending: appraisals.filter(a => a.state === 'pending'),
        done: appraisals.filter(a => a.state === 'done')
    };

    const KanbanColumn = ({ title, appraisals, color }) => (
        <div className="flex-1 min-w-[300px]">
            <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-700 uppercase text-sm tracking-wide">
                        {title}
                    </h3>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
                        {appraisals.length}
                    </span>
                </div>
                <div className="space-y-3">
                    {appraisals.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-sm">
                            No appraisals
                        </div>
                    ) : (
                        appraisals.map(appraisal => (
                            <div
                                key={appraisal.id}
                                onClick={() => {
                                    setSelectedAppraisal(appraisal);
                                    setIsFormOpen(true);
                                }}
                                className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-lg transition cursor-pointer group"
                            >
                                {/* Employee Info */}
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                        {getEmployeeInitials(appraisal.employee_id)}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition">
                                            {getEmployeeName(appraisal.employee_id)}
                                        </h4>
                                        {appraisal.manager_id && (
                                            <p className="text-xs text-slate-500">
                                                Manager: {getEmployeeName(appraisal.manager_id)}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Deadline */}
                                {appraisal.date_close && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className={`font-medium ${isOverdue(appraisal.date_close) ? 'text-red-600' : 'text-slate-600'}`}>
                                            {new Date(appraisal.date_close).toLocaleDateString()}
                                        </span>
                                        {isOverdue(appraisal.date_close) && (
                                            <span className="ml-auto text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                                                Overdue
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Rating */}
                                {appraisal.final_rating && (
                                    <div className="mt-2 flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <svg
                                                key={star}
                                                className={`w-4 h-4 ${star <= parseInt(appraisal.final_rating.split('_')[0])
                                                        ? 'text-yellow-400 fill-current'
                                                        : 'text-slate-300'
                                                    }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                            </svg>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Performance Appraisals</h2>
                    <p className="text-slate-500 mt-1">Manage employee performance reviews and goals</p>
                </div>
                <button
                    onClick={() => {
                        setSelectedAppraisal(null);
                        setIsFormOpen(true);
                    }}
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    New Appraisal
                </button>
            </div>

            {/* Kanban Board */}
            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading appraisals...</div>
            ) : (
                <div className="flex gap-6 overflow-x-auto pb-4">
                    <KanbanColumn
                        title="To Start"
                        appraisals={groupedAppraisals.new}
                        color="bg-slate-200 text-slate-700"
                    />
                    <KanbanColumn
                        title="In Progress"
                        appraisals={groupedAppraisals.pending}
                        color="bg-blue-100 text-blue-700"
                    />
                    <KanbanColumn
                        title="Completed"
                        appraisals={groupedAppraisals.done}
                        color="bg-green-100 text-green-700"
                    />
                </div>
            )}

            {/* Appraisal Form Modal */}
            {isFormOpen && (
                <AppraisalForm
                    token={token}
                    appraisal={selectedAppraisal}
                    onClose={() => {
                        setIsFormOpen(false);
                        setSelectedAppraisal(null);
                    }}
                    onSuccess={loadData}
                />
            )}
        </div>
    );
}
