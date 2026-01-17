import React, { useEffect, useState } from 'react';
import { fetchProjects, createProject } from '../../api';

const ProjectDashboard = ({ token, onSelectProject }) => {
    const [projects, setProjects] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '' });

    useEffect(() => {
        loadProjects();
    }, [token]);

    const loadProjects = async () => {
        try {
            const data = await fetchProjects(token);
            setProjects(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createProject(token, newProject);
            setIsCreateOpen(false);
            setNewProject({ name: '', description: '' });
            loadProjects();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Projects</h3>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-violet-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-violet-600 transition-colors shadow-md shadow-violet-200"
                >
                    + New Project
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {projects.map(project => (
                    <div key={project.id} onClick={() => onSelectProject(project)} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-violet-200 to-fuchsia-300 opacity-20 rounded-bl-full"></div>

                        <div className="relative z-10">
                            <div className="text-4xl mb-4">📅</div>
                            <h4 className="font-bold text-lg text-slate-900 mb-1">{project.name}</h4>
                            <p className="text-slate-500 text-sm line-clamp-2 min-h-[40px]">{project.description || 'No description'}</p>

                            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-violet-600 bg-violet-50 px-3 py-1 rounded-full w-fit">
                                0 Tasks
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Project</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none"
                                placeholder="Project Name"
                                value={newProject.name}
                                onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                required
                            />
                            <textarea
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none h-32 resize-none"
                                placeholder="Description"
                                value={newProject.description}
                                onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                            />

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-violet-500 text-white font-bold rounded-xl hover:bg-violet-600 shadow-lg shadow-violet-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDashboard;
