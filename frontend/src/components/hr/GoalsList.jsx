import React, { useState, useEffect } from 'react';
import { fetchGoals, updateGoal, deleteGoal } from '../../api';

export default function GoalsList({ token, employeeId = null, appraisalId = null, onEdit }) {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadGoals();
    }, [employeeId, appraisalId]);

    const loadGoals = async () => {
        setLoading(true);
        try {
            const data = await fetchGoals(token, employeeId, appraisalId);
            setGoals(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleProgressUpdate = async (goalId, newProgress) => {
        try {
            await updateGoal(token, goalId, { progress: newProgress });
            loadGoals();
        } catch (err) {
            console.error(err);
            alert('Failed to update progress');
        }
    };

    const handleDelete = async (goalId) => {
        if (!confirm('Are you sure you want to delete this goal?')) return;
        try {
            await deleteGoal(token, goalId);
            loadGoals();
        } catch (err) {
            console.error(err);
            alert('Failed to delete goal');
        }
    };

    const isOverdue = (deadline) => {
        if (!deadline) return false;
        return new Date(deadline) < new Date();
    };

    const getProgressColor = (progress) => {
        if (progress >= 75) return 'bg-green-500';
        if (progress >= 50) return 'bg-blue-500';
        if (progress >= 25) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    if (loading) {
        return <div className="text-center py-8 text-slate-400">Loading goals...</div>;
    }

    if (goals.length === 0) {
        return (
            <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-slate-500 font-medium">No goals yet</p>
                <p className="text-slate-400 text-sm mt-1">Create a goal to start tracking progress</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {goals.map((goal) => (
                <div key={goal.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition">
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                            <h4 className="font-semibold text-slate-900 text-lg">{goal.name}</h4>
                            {goal.description && (
                                <p className="text-slate-600 text-sm mt-1">{goal.description}</p>
                            )}
                        </div>
                        <div className="flex gap-2 ml-4">
                            {onEdit && (
                                <button
                                    onClick={() => onEdit(goal)}
                                    className="p-2 text-slate-400 hover:text-blue-600 transition"
                                    title="Edit goal"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </button>
                            )}
                            <button
                                onClick={() => handleDelete(goal.id)}
                                className="p-2 text-slate-400 hover:text-red-600 transition"
                                title="Delete goal"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-700">Progress</span>
                            <span className="text-sm font-bold text-slate-900">{goal.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                            <div
                                className={`h-full ${getProgressColor(goal.progress)} transition-all duration-500 rounded-full`}
                                style={{ width: `${goal.progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Progress Slider */}
                    <div className="mb-3">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={goal.progress}
                            onChange={(e) => handleProgressUpdate(goal.id, parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                    </div>

                    {/* Deadline */}
                    {goal.deadline && (
                        <div className="flex items-center gap-2 text-sm">
                            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className={`font-medium ${isOverdue(goal.deadline) ? 'text-red-600' : 'text-slate-600'}`}>
                                Deadline: {new Date(goal.deadline).toLocaleDateString()}
                                {isOverdue(goal.deadline) && <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Overdue</span>}
                            </span>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
