import React, { useState, useEffect } from 'react';
import {
    fetchNotes, createNote,
    fetchCRMTasks, createCRMTask, updateCRMTask, deleteCRMTask,
    fetchAppointments, createAppointment, updateAppointment,
    fetchContactActivity,
    fetchContactSummary
} from '../api';

export default function ContactDetail({ contact, onClose, token }) {
    const [activeTab, setActiveTab] = useState('activity');

    // Notes state
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState('');
    const [loadingNotes, setLoadingNotes] = useState(false);

    // Tasks state
    const [tasks, setTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(false);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '', priority: 'medium' });

    // Appointments state
    const [appointments, setAppointments] = useState([]);
    const [loadingAppointments, setLoadingAppointments] = useState(false);
    const [showAppointmentForm, setShowAppointmentForm] = useState(false);
    const [newAppointment, setNewAppointment] = useState({
        title: '', description: '', start_time: '', end_time: '', location: ''
    });

    // Activity state
    const [activities, setActivities] = useState([]);
    const [loadingActivity, setLoadingActivity] = useState(false);

    // Customer 360 Summary
    const [summary, setSummary] = useState(null);
    const [loadingSummary, setLoadingSummary] = useState(false);

    useEffect(() => {
        if (!contact) return;

        // Load summary on mount
        loadSummary();

        if (activeTab === 'notes') loadNotes();
        else if (activeTab === 'tasks') loadTasks();
        else if (activeTab === 'appointments') loadAppointments();
        else if (activeTab === 'activity') loadActivity();
    }, [contact, activeTab]);

    // ============ Notes ============
    const loadNotes = async () => {
        setLoadingNotes(true);
        try {
            const data = await fetchNotes(token, contact.id);
            setNotes(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingNotes(false);
        }
    };

    const handleAddNote = async (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!newNote.trim()) return;
            try {
                const note = await createNote(token, contact.id, newNote);
                setNotes([note, ...notes]);
                setNewNote('');
            } catch (err) {
                alert("Failed to add note");
            }
        }
    };

    // ============ Tasks ============
    const loadTasks = async () => {
        setLoadingTasks(true);
        try {
            const data = await fetchCRMTasks(token, contact.id);
            setTasks(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingTasks(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!newTask.title.trim()) return;
        try {
            const task = await createCRMTask(token, contact.id, {
                ...newTask,
                due_date: newTask.due_date ? new Date(newTask.due_date).toISOString() : null
            });
            setTasks([task, ...tasks]);
            setNewTask({ title: '', description: '', due_date: '', priority: 'medium' });
            setShowTaskForm(false);
        } catch (err) {
            alert("Failed to create task");
        }
    };

    const handleToggleTaskComplete = async (task) => {
        try {
            const updated = await updateCRMTask(token, contact.id, task.id, {
                is_completed: !task.is_completed
            });
            setTasks(tasks.map(t => t.id === task.id ? updated : t));
        } catch (err) {
            alert("Failed to update task");
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Delete this task?")) return;
        try {
            await deleteCRMTask(token, contact.id, taskId);
            setTasks(tasks.filter(t => t.id !== taskId));
        } catch (err) {
            alert("Failed to delete task");
        }
    };

    // ============ Appointments ============
    const loadAppointments = async () => {
        setLoadingAppointments(true);
        try {
            const data = await fetchAppointments(token, contact.id);
            setAppointments(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingAppointments(false);
        }
    };

    const handleCreateAppointment = async (e) => {
        e.preventDefault();
        if (!newAppointment.title.trim() || !newAppointment.start_time || !newAppointment.end_time) {
            alert("Please fill in title, start time, and end time");
            return;
        }
        try {
            const apt = await createAppointment(token, contact.id, {
                ...newAppointment,
                start_time: new Date(newAppointment.start_time).toISOString(),
                end_time: new Date(newAppointment.end_time).toISOString()
            });
            setAppointments([apt, ...appointments]);
            setNewAppointment({ title: '', description: '', start_time: '', end_time: '', location: '' });
            setShowAppointmentForm(false);
        } catch (err) {
            alert("Failed to create appointment");
        }
    };

    // ============ Activity ============
    const loadActivity = async () => {
        setLoadingActivity(true);
        try {
            const data = await fetchContactActivity(token, contact.id);
            setActivities(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingActivity(false);
        }
    };

    // ============ Customer 360 Summary ============
    const loadSummary = async () => {
        setLoadingSummary(true);
        try {
            const data = await fetchContactSummary(token, contact.id);
            setSummary(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingSummary(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getActivityIcon = (type) => {
        switch (type) {
            case 'note': return '📝';
            case 'task': return '✅';
            case 'appointment': return '📅';
            default: return '📌';
        }
    };

    const getActivityColor = (type) => {
        switch (type) {
            case 'note': return 'bg-blue-100 text-blue-600';
            case 'task': return 'bg-green-100 text-green-600';
            case 'appointment': return 'bg-purple-100 text-purple-600';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-700';
            case 'medium': return 'bg-yellow-100 text-yellow-700';
            case 'low': return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    if (!contact) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

            {/* Slide-over Panel */}
            <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b border-slate-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                            {contact.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{contact.name}</h2>
                            <p className="text-slate-500 text-sm">{contact.email}</p>
                            <div className="flex gap-2 mt-2">
                                {contact.tags?.split(',').map(tag => (
                                    <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full font-medium">
                                        {tag.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Customer 360 Smart Buttons */}
                {summary && (
                    <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
                        <div className="grid grid-cols-3 gap-3">
                            {/* Total Sales */}
                            <div className="bg-white p-3 rounded-xl border border-slate-200 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium">Total Sales</p>
                                        <p className="text-lg font-bold text-green-600 mt-1">
                                            {formatCurrency(summary.total_sales)}
                                        </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Opportunities */}
                            <div className="bg-white p-3 rounded-xl border border-slate-200 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium">Opportunities</p>
                                        <div className="flex items-baseline gap-2 mt-1">
                                            <p className="text-lg font-bold text-blue-600">{summary.open_opportunities}</p>
                                            <p className="text-xs text-slate-400">{formatCurrency(summary.total_opportunity_value)}</p>
                                        </div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Projects */}
                            <div className="bg-white p-3 rounded-xl border border-slate-200 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium">Active Projects</p>
                                        <p className="text-lg font-bold text-purple-600 mt-1">
                                            {summary.active_projects}
                                        </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Body */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    {/* Tabs */}
                    <div className="flex border-b border-slate-100 px-6">
                        {['Activity', 'Notes', 'Tasks', 'Appointments'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab.toLowerCase())}
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.toLowerCase() ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-slate-50">

                        {/* ============ Activity Tab ============ */}
                        {activeTab === 'activity' && (
                            <div className="space-y-4">
                                {loadingActivity ? (
                                    <p className="text-center text-slate-400 text-sm">Loading activity...</p>
                                ) : activities.length === 0 ? (
                                    <p className="text-center text-slate-400 text-sm py-8">No activity yet. Add notes, tasks, or appointments to see them here.</p>
                                ) : (
                                    activities.map(activity => (
                                        <div key={`${activity.type}-${activity.id}`} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${getActivityColor(activity.type)}`}>
                                                {getActivityIcon(activity.type)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-slate-900">{activity.title}</span>
                                                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${getActivityColor(activity.type)}`}>
                                                        {activity.type}
                                                    </span>
                                                    {activity.status && (
                                                        <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600 font-medium">
                                                            {activity.status}
                                                        </span>
                                                    )}
                                                </div>
                                                {activity.description && (
                                                    <p className="text-slate-600 text-sm mt-1">{activity.description}</p>
                                                )}
                                                <p className="text-xs text-slate-400 mt-2">
                                                    {new Date(activity.timestamp).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* ============ Notes Tab ============ */}
                        {activeTab === 'notes' && (
                            <div className="space-y-6">
                                {/* Note Input */}
                                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
                                    <textarea
                                        className="w-full text-sm outline-none resize-none placeholder:text-slate-400"
                                        rows="3"
                                        placeholder="Write a note... (Press Enter to save)"
                                        value={newNote}
                                        onChange={(e) => setNewNote(e.target.value)}
                                        onKeyDown={handleAddNote}
                                    />
                                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                                        <span className="text-xs text-slate-400">Press Enter to save</span>
                                        <button
                                            onClick={() => handleAddNote({ key: 'Enter', preventDefault: () => { } })}
                                            className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition"
                                        >
                                            Save Note
                                        </button>
                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="space-y-4">
                                    {loadingNotes ? (
                                        <p className="text-center text-slate-400 text-sm">Loading notes...</p>
                                    ) : notes.length === 0 ? (
                                        <p className="text-center text-slate-400 text-sm py-8">No notes yet.</p>
                                    ) : (
                                        notes.map(note => (
                                            <div key={note.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                                <p className="text-slate-700 text-sm whitespace-pre-wrap">{note.content}</p>
                                                <div className="mt-3 flex items-center justify-between">
                                                    <span className="text-xs text-slate-400">
                                                        {new Date(note.created_at).toLocaleString()}
                                                    </span>
                                                    <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold" title="User">
                                                        U
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ============ Tasks Tab ============ */}
                        {activeTab === 'tasks' && (
                            <div className="space-y-4">
                                {/* Add Task Button / Form */}
                                {!showTaskForm ? (
                                    <button
                                        onClick={() => setShowTaskForm(true)}
                                        className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors font-medium"
                                    >
                                        + Add Task
                                    </button>
                                ) : (
                                    <form onSubmit={handleCreateTask} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                                        <input
                                            type="text"
                                            placeholder="Task title *"
                                            value={newTask.title}
                                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            autoFocus
                                        />
                                        <textarea
                                            placeholder="Description (optional)"
                                            value={newTask.description}
                                            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                            rows="2"
                                        />
                                        <div className="flex gap-3">
                                            <input
                                                type="datetime-local"
                                                value={newTask.due_date}
                                                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <select
                                                value={newTask.priority}
                                                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="low">Low</option>
                                                <option value="medium">Medium</option>
                                                <option value="high">High</option>
                                            </select>
                                        </div>
                                        <div className="flex gap-2 justify-end">
                                            <button
                                                type="button"
                                                onClick={() => setShowTaskForm(false)}
                                                className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
                                            >
                                                Create Task
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* Tasks List */}
                                {loadingTasks ? (
                                    <p className="text-center text-slate-400 text-sm">Loading tasks...</p>
                                ) : tasks.length === 0 ? (
                                    <p className="text-center text-slate-400 text-sm py-8">No tasks yet.</p>
                                ) : (
                                    tasks.map(task => (
                                        <div key={task.id} className={`bg-white p-4 rounded-xl border shadow-sm transition-all ${task.is_completed ? 'opacity-60 border-slate-100' : 'border-slate-200'}`}>
                                            <div className="flex items-start gap-3">
                                                <button
                                                    onClick={() => handleToggleTaskComplete(task)}
                                                    className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${task.is_completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-green-400'}`}
                                                >
                                                    {task.is_completed && (
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </button>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`font-medium ${task.is_completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                                            {task.title}
                                                        </span>
                                                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                                                            {task.priority}
                                                        </span>
                                                    </div>
                                                    {task.description && (
                                                        <p className="text-slate-600 text-sm mt-1">{task.description}</p>
                                                    )}
                                                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                                                        {task.due_date && (
                                                            <span>📅 Due: {new Date(task.due_date).toLocaleString()}</span>
                                                        )}
                                                        <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteTask(task.id)}
                                                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* ============ Appointments Tab ============ */}
                        {activeTab === 'appointments' && (
                            <div className="space-y-4">
                                {/* Add Appointment Button / Form */}
                                {!showAppointmentForm ? (
                                    <button
                                        onClick={() => setShowAppointmentForm(true)}
                                        className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-purple-400 hover:text-purple-600 transition-colors font-medium"
                                    >
                                        + Schedule Appointment
                                    </button>
                                ) : (
                                    <form onSubmit={handleCreateAppointment} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                                        <input
                                            type="text"
                                            placeholder="Appointment title *"
                                            value={newAppointment.title}
                                            onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            autoFocus
                                        />
                                        <textarea
                                            placeholder="Description (optional)"
                                            value={newAppointment.description}
                                            onChange={(e) => setNewAppointment({ ...newAppointment, description: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                                            rows="2"
                                        />
                                        <div className="flex gap-3">
                                            <div className="flex-1">
                                                <label className="block text-xs text-slate-500 mb-1">Start Time *</label>
                                                <input
                                                    type="datetime-local"
                                                    value={newAppointment.start_time}
                                                    onChange={(e) => setNewAppointment({ ...newAppointment, start_time: e.target.value })}
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <label className="block text-xs text-slate-500 mb-1">End Time *</label>
                                                <input
                                                    type="datetime-local"
                                                    value={newAppointment.end_time}
                                                    onChange={(e) => setNewAppointment({ ...newAppointment, end_time: e.target.value })}
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                />
                                            </div>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Location (optional)"
                                            value={newAppointment.location}
                                            onChange={(e) => setNewAppointment({ ...newAppointment, location: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                        <div className="flex gap-2 justify-end">
                                            <button
                                                type="button"
                                                onClick={() => setShowAppointmentForm(false)}
                                                className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition"
                                            >
                                                Schedule
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* Appointments List */}
                                {loadingAppointments ? (
                                    <p className="text-center text-slate-400 text-sm">Loading appointments...</p>
                                ) : appointments.length === 0 ? (
                                    <p className="text-center text-slate-400 text-sm py-8">No appointments scheduled.</p>
                                ) : (
                                    appointments.map(apt => (
                                        <div key={apt.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-lg">
                                                    📅
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-slate-900">{apt.title}</span>
                                                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                            apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                                'bg-blue-100 text-blue-700'
                                                            }`}>
                                                            {apt.status}
                                                        </span>
                                                    </div>
                                                    {apt.description && (
                                                        <p className="text-slate-600 text-sm mt-1">{apt.description}</p>
                                                    )}
                                                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                                                        <span>🕐 {new Date(apt.start_time).toLocaleString()} - {new Date(apt.end_time).toLocaleTimeString()}</span>
                                                        {apt.location && <span>📍 {apt.location}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
