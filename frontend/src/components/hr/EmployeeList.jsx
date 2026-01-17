import React, { useEffect, useState } from 'react';
import { fetchEmployees, createEmployee, updateEmployee, uploadFile, fetchDepartments, createDepartment, fetchJobs, createJob } from '../../api';

const EmployeeList = ({ token }) => {
    const [activeTab, setActiveTab] = useState('employees');
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [jobs, setJobs] = useState([]);

    // Employee Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmp, setEditingEmp] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', job_title: '', department_id: '', job_id: '', image_url: 'https://i.pravatar.cc/150' });
    const [uploading, setUploading] = useState(false);

    // Department/Job Modal
    const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
    const [newDeptName, setNewDeptName] = useState('');
    const [isJobModalOpen, setIsJobModalOpen] = useState(false);
    const [newJob, setNewJob] = useState({ title: '', department_id: '' });

    useEffect(() => {
        loadData();
    }, [token]);

    const loadData = async () => {
        try {
            const [empData, deptData, jobData] = await Promise.all([
                fetchEmployees(token),
                fetchDepartments(token),
                fetchJobs(token)
            ]);
            setEmployees(empData);
            setDepartments(deptData);
            setJobs(jobData);
        } catch (err) {
            console.error(err);
        }
    };

    const openCreateModal = () => {
        setEditingEmp(null);
        setFormData({ name: '', email: '', phone: '', job_title: '', department_id: '', job_id: '', image_url: 'https://i.pravatar.cc/150' });
        setIsModalOpen(true);
    };

    const openEditModal = (emp) => {
        setEditingEmp(emp);
        setFormData({
            name: emp.name,
            email: emp.email || '',
            phone: emp.phone || '',
            job_title: emp.job_title || '',
            department_id: emp.department_id || '',
            job_id: emp.job_id || '',
            image_url: emp.image_url || ''
        });
        setIsModalOpen(true);
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const data = await uploadFile(file);
            setFormData({ ...formData, image_url: data.url });
        } catch (err) {
            alert("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (!payload.department_id) delete payload.department_id;
            if (!payload.job_id) delete payload.job_id;

            if (editingEmp) {
                await updateEmployee(token, editingEmp.id, payload);
            } else {
                await createEmployee(token, payload);
            }
            setIsModalOpen(false);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCreateDept = async (e) => {
        e.preventDefault();
        try {
            await createDepartment(token, { name: newDeptName });
            setIsDeptModalOpen(false);
            setNewDeptName('');
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        try {
            const payload = { title: newJob.title };
            if (newJob.department_id) payload.department_id = newJob.department_id;
            await createJob(token, payload);
            setIsJobModalOpen(false);
            setNewJob({ title: '', department_id: '' });
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const getDeptName = (id) => departments.find(d => d.id === id)?.name || '-';

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl w-fit">
                {['employees', 'departments', 'jobs'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${activeTab === tab ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* EMPLOYEES TAB */}
            {activeTab === 'employees' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-800">Employees</h3>
                        <button onClick={openCreateModal} className="bg-sky-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-sky-600 transition-colors shadow-md shadow-sky-200">+ New Employee</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {employees.map(emp => (
                            <div key={emp.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group text-center relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-sky-400 to-blue-500 opacity-20 group-hover:opacity-30 transition-opacity"></div>
                                <button onClick={() => openEditModal(emp)} className="absolute top-2 right-2 p-2 bg-white/50 hover:bg-white rounded-full text-slate-600 transition-all opacity-0 group-hover:opacity-100 z-20">✏️</button>
                                <div className="relative z-10">
                                    <img src={emp.image_url} alt={emp.name} className="w-24 h-24 rounded-full mx-auto border-4 border-white shadow-lg mb-4 object-cover" />
                                    <h4 className="font-bold text-lg text-slate-900">{emp.name}</h4>
                                    <p className="text-sky-600 text-sm font-medium mb-1">{emp.job_title || 'Employee'}</p>
                                    <p className="text-slate-400 text-xs">{getDeptName(emp.department_id)}</p>
                                </div>
                            </div>
                        ))}
                        {employees.length === 0 && <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">No employees found.</div>}
                    </div>
                </div>
            )}

            {/* DEPARTMENTS TAB */}
            {activeTab === 'departments' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-800">Departments</h3>
                        <button onClick={() => setIsDeptModalOpen(true)} className="bg-violet-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-violet-600 transition-colors shadow-md shadow-violet-200">+ New Department</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {departments.map(dept => (
                            <div key={dept.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
                                <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center text-2xl">🏢</div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{dept.name}</h4>
                                    <p className="text-xs text-slate-400">{employees.filter(e => e.department_id === dept.id).length} Employees</p>
                                </div>
                            </div>
                        ))}
                        {departments.length === 0 && <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">No departments yet.</div>}
                    </div>
                </div>
            )}

            {/* JOBS TAB */}
            {activeTab === 'jobs' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-800">Job Positions</h3>
                        <button onClick={() => setIsJobModalOpen(true)} className="bg-emerald-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-emerald-600 transition-colors shadow-md shadow-emerald-200">+ New Job</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.map(job => (
                            <div key={job.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
                                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-2xl">💼</div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{job.title}</h4>
                                    <p className="text-xs text-slate-400">{getDeptName(job.department_id)}</p>
                                </div>
                            </div>
                        ))}
                        {jobs.length === 0 && <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">No job positions yet.</div>}
                    </div>
                </div>
            )}

            {/* EMPLOYEE MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-6">{editingEmp ? 'Edit Employee' : 'New Employee'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="flex flex-col items-center mb-4">
                                <img src={formData.image_url} alt="Profile" className="w-20 h-20 rounded-full mb-2 object-cover border-2 border-slate-200" />
                                <label className="cursor-pointer bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-200">
                                    {uploading ? 'Uploading...' : 'Change Photo'}
                                    <input type="file" className="hidden" onChange={handleFileChange} />
                                </label>
                            </div>
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Full Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Job Title" value={formData.job_title} onChange={e => setFormData({ ...formData, job_title: e.target.value })} />
                            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={formData.department_id} onChange={e => setFormData({ ...formData, department_id: e.target.value })}>
                                <option value="">Select Department</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={formData.job_id} onChange={e => setFormData({ ...formData, job_id: e.target.value })}>
                                <option value="">Select Job Position</option>
                                {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                            </select>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" disabled={uploading} className="flex-1 px-4 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 shadow-lg shadow-sky-200 disabled:opacity-50">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DEPARTMENT MODAL */}
            {isDeptModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Department</h2>
                        <form onSubmit={handleCreateDept} className="space-y-4">
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Department Name" value={newDeptName} onChange={e => setNewDeptName(e.target.value)} required />
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsDeptModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-violet-500 text-white font-bold rounded-xl hover:bg-violet-600 shadow-lg shadow-violet-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* JOB MODAL */}
            {isJobModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Job Position</h2>
                        <form onSubmit={handleCreateJob} className="space-y-4">
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Job Title" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} required />
                            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newJob.department_id} onChange={e => setNewJob({ ...newJob, department_id: e.target.value })}>
                                <option value="">No Department</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsJobModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 shadow-lg shadow-emerald-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeList;

