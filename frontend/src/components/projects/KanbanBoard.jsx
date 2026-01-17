import React, { useEffect, useState } from 'react';
import { fetchProjectStages, fetchTasks, createTask, updateTask, fetchEmployees, createProjectStage } from '../../api';

const KanbanBoard = ({ token, project, onBack }) => {
    const [stages, setStages] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [activeStageId, setActiveStageId] = useState(null);
    const [newTask, setNewTask] = useState({ title: '', description: '', assigned_to: '' });
    const [error, setError] = useState(null);
    const [isStageInputOpen, setIsStageInputOpen] = useState(false);
    const [newStageName, setNewStageName] = useState('');

    useEffect(() => {
        if (project) loadData();
    }, [token, project]);

    const loadData = async () => {
        try {
            setError(null);

            // Fetch critical data
            const [stagesData, tasksData] = await Promise.all([
                fetchProjectStages(token, project.id),
                fetchTasks(token, project.id)
            ]);

            // Fetch non-critical data (employees)
            let empsData = [];
            try {
                empsData = await fetchEmployees(token);
            } catch (e) {
                console.warn("Could not fetch employees, skipping assigned_to mapping", e);
            }

            // Safeguard: Ensure we set arrays even if API returns null/undefined
            setStages(Array.isArray(stagesData) ? stagesData : []);
            setTasks(Array.isArray(tasksData) ? tasksData : []);
            setEmployees(Array.isArray(empsData) ? empsData : []);
        } catch (err) {
            console.error("Failed to load project data:", err);
            setError("Failed to load project board. Please try again.");
        }
    };

    const handleCreateStage = async () => {
        if (!newStageName.trim()) return;

        // Optimistic / Immediate Update
        const tempId = `temp-${Date.now()}`;
        const newStageOptimistic = { id: tempId, name: newStageName, sequence: stages.length, project_id: project.id };

        try {
            const createdStage = await createProjectStage(token, { project_id: project.id, name: newStageName, sequence: stages.length });

            // Update state with actual DB stage (replaces potential optimistic one if we did that, or just appends)
            setStages(prev => [...prev, createdStage]);

            setNewStageName('');
            setIsStageInputOpen(false);

            // Optionally reload to sync everything, but we already have the new stage
            // loadData(); 
        } catch (err) {
            console.error(err);
            alert("Failed to create stage: " + err.message);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newTask,
                project_id: project.id,
                stage_id: activeStageId,
                assigned_to: newTask.assigned_to === '' ? null : newTask.assigned_to
            };

            await createTask(token, payload);
            setIsTaskModalOpen(false);
            setNewTask({ title: '', description: '', assigned_to: '' });
            loadData();
        } catch (err) {
            console.error(err);
            alert("Failed to create task: " + err.message);
        }
    };

    const moveTask = async (taskId, newStageId) => {
        // Optimistic UI update
        const task = tasks.find(t => t.id === taskId);
        const oldStageId = task.stage_id;

        setTasks(tasks.map(t => t.id === taskId ? { ...t, stage_id: newStageId } : t));

        try {
            await updateTask(token, taskId, { stage_id: newStageId });
        } catch (err) {
            alert("Failed to move task");
            setTasks(tasks.map(t => t.id === taskId ? { ...t, stage_id: oldStageId } : t));
        }
    };

    const openCreateModal = (stageId) => {
        setActiveStageId(stageId);
        setIsTaskModalOpen(true);
    };

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={onBack} className="text-slate-500 hover:text-slate-800 font-bold">← Back</button>
                <h2 className="text-2xl font-bold text-slate-800">{project.name}</h2>
            </div>

            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
                <div className="flex gap-6 h-full min-w-max px-2">
                    {stages.map(stage => {
                        const stageTasks = tasks.filter(t => t.stage_id === stage.id);
                        return (
                            <div key={stage.id} className="w-80 flex flex-col bg-slate-100 rounded-3xl p-4 shadow-inner">
                                <div className="flex justify-between items-center mb-4 px-2">
                                    <h4 className="font-bold text-slate-700">{stage.name}</h4>
                                    <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">{stageTasks.length}</span>
                                </div>

                                <div className="flex-1 overflow-y-auto space-y-3 min-h-[100px] mb-4">
                                    {stageTasks.map(task => (
                                        <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-grab hover:shadow-md transition-shadow group relative">
                                            <h5 className="font-bold text-slate-800 text-sm mb-1">{task.title}</h5>
                                            {task.assigned_to && (
                                                <div className="text-xs text-slate-500 flex items-center gap-1 mt-2">
                                                    👤 {employees.find(e => e.id === task.assigned_to)?.name || 'Unknown'}
                                                </div>
                                            )}

                                            {/* Simple Move Controls */}
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                                {stages.indexOf(stage) > 0 && (
                                                    <button onClick={() => moveTask(task.id, stages[stages.indexOf(stage) - 1].id)} className="w-6 h-6 bg-slate-100 rounded shadow hover:bg-slate-200 text-xs">←</button>
                                                )}
                                                {stages.indexOf(stage) < stages.length - 1 && (
                                                    <button onClick={() => moveTask(task.id, stages[stages.indexOf(stage) + 1].id)} className="w-6 h-6 bg-slate-100 rounded shadow hover:bg-slate-200 text-xs">→</button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => openCreateModal(stage.id)}
                                    className="w-full py-2 bg-white text-slate-500 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm"
                                >
                                    + Add Task
                                </button>
                            </div>
                        );
                    })}

                    {/* Add Stage Column */}
                    <div className="w-80 h-16 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 font-bold transition-all p-2">
                        {!isStageInputOpen ? (
                            <button onClick={() => setIsStageInputOpen(true)} className="w-full h-full flex items-center justify-center hover:bg-slate-100 rounded-2xl">
                                + Add Stage
                            </button>
                        ) : (
                            <div className="w-full flex gap-2">
                                <input
                                    autoFocus
                                    className="flex-1 p-2 border rounded-xl text-sm"
                                    placeholder="Stage Name"
                                    value={newStageName}
                                    onChange={e => setNewStageName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleCreateStage()}
                                />
                                <button onClick={handleCreateStage} className="bg-violet-500 text-white px-2 rounded-xl text-xs">Add</button>
                                <button onClick={() => setIsStageInputOpen(false)} className="bg-slate-200 text-slate-600 px-2 rounded-xl text-xs">X</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Create Task Modal */}
            {isTaskModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Task</h2>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Task Title"
                                value={newTask.title}
                                onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                required
                            />
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                value={newTask.assigned_to}
                                onChange={e => setNewTask({ ...newTask, assigned_to: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                                ))}
                            </select>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsTaskModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-600 shadow-lg shadow-blue-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KanbanBoard;
