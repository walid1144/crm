import React, { useState, useEffect } from 'react';
import {
    fetchEmployees, createEmployee, fetchDepartments, fetchJobs,
    fetchContracts, createContract, fetchApplicants, createApplicant, updateApplicantStage, hireApplicant,
    fetchLeaveTypes, fetchLeaves, requestLeave, approveLeave, refuseLeave,
    fetchAttendance, getAttendanceStatus, checkIn, checkOut,
    fetchPayslips, generatePayslip, fetchPayslipLines, fetchSalaryStructures,
    createDepartment, createJob
} from '../../api';
import EmployeeForm from './forms/EmployeeForm';
import ContractForm from './forms/ContractForm';
import ApplicantForm from './forms/ApplicantForm';
import LeaveRequestForm from './forms/LeaveRequestForm';
import DepartmentForm from './forms/DepartmentForm';
import JobForm from './forms/JobForm';
import AppraisalDashboard from './AppraisalDashboard';

const STAGES = ['initial', 'first_interview', 'second_interview', 'contract_proposal', 'hired'];
const STAGE_LABELS = {
    initial: 'Initial',
    first_interview: '1st Interview',
    second_interview: '2nd Interview',
    contract_proposal: 'Contract',
    hired: 'Hired'
};

export default function HRDashboard({ token }) {
    const [activeTab, setActiveTab] = useState('employees');
    const [loading, setLoading] = useState(true);

    // Data states
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [attendances, setAttendances] = useState([]);
    const [payslips, setPayslips] = useState([]);
    const [salaryStructures, setSalaryStructures] = useState([]);

    // Modal states
    const [showEmployeeForm, setShowEmployeeForm] = useState(false);
    const [showContractForm, setShowContractForm] = useState(false);
    const [showApplicantForm, setShowApplicantForm] = useState(false);
    const [showLeaveForm, setShowLeaveForm] = useState(false);
    const [showDepartmentForm, setShowDepartmentForm] = useState(false);
    const [showJobForm, setShowJobForm] = useState(false);

    // Selection states
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [attendanceStatus, setAttendanceStatus] = useState(null);

    useEffect(() => {
        loadData();
    }, [token]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [emps, depts, jobList, contractList, appList, ltypes, leaveList, attList, payList, structList] = await Promise.all([
                fetchEmployees(token),
                fetchDepartments(token),
                fetchJobs(token),
                fetchContracts(token),
                fetchApplicants(token),
                fetchLeaveTypes(token),
                fetchLeaves(token),
                fetchAttendance(token),
                fetchPayslips(token),
                fetchSalaryStructures(token)
            ]);
            setEmployees(emps || []);
            setDepartments(depts || []);
            setJobs(jobList || []);
            setContracts(contractList || []);
            setApplicants(appList || []);
            setLeaveTypes(ltypes || []);
            setLeaves(leaveList || []);
            setAttendances(attList || []);
            setPayslips(payList || []);
            setSalaryStructures(structList || []);
        } catch (err) {
            console.error("Failed to load HR data:", err);
        }
        setLoading(false);
    };

    const getDeptName = (deptId) => departments.find(d => d.id === deptId)?.name || '-';
    const getJobName = (jobId) => jobs.find(j => j.id === jobId)?.title || '-';
    const getEmpName = (empId) => employees.find(e => e.id === empId)?.name || '-';
    const getLeaveTypeName = (id) => leaveTypes.find(lt => lt.id === id)?.name || '-';

    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);

    // --- Handlers ---
    const handleSaveEmployee = async (data) => {
        try {
            if (data.id) {
                // Update logic if needed, for now assume create new or update existing
                // await updateEmployee(token, data.id, data);
                // alert('Employee updated');
            } else {
                await createEmployee(token, data);
            }
            loadData();
        } catch (err) {
            throw err; // let form handle it
        }
    };

    const handleSaveContract = async (data) => {
        await createContract(token, data);
        loadData();
    };

    const handleSaveApplicant = async (data) => {
        await createApplicant(token, data);
        loadData();
    };

    const handleSaveLeave = async (data) => {
        await requestLeave(token, data);
        loadData();
    };

    const handleSaveDepartment = async (data) => {
        await createDepartment(token, data);
        loadData();
    };

    const handleSaveJob = async (data) => {
        await createJob(token, data);
        loadData();
    };

    const handleHireApplicant = async (applicantId) => {
        if (!window.confirm('Convert this applicant to an employee?')) return;
        try {
            await hireApplicant(token, applicantId);
            alert('✅ Applicant hired successfully!');
            loadData();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    const handleApproveLeave = async (leaveId) => {
        try {
            await approveLeave(token, leaveId);
            loadData();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    const handleRefuseLeave = async (leaveId) => {
        try {
            await refuseLeave(token, leaveId);
            loadData();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    const handleCheckIn = async (employeeId) => {
        try {
            await checkIn(token, employeeId);
            alert('✅ Checked in!');
            loadData();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    const handleCheckOut = async (attendanceId) => {
        try {
            await checkOut(token, attendanceId);
            alert('✅ Checked out!');
            loadData();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading HR Suite...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">👥 HR Suite</h1>
                <p className="text-gray-500 mt-1">Employee Management, Recruitment, Time Off, Attendance & Payroll</p>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <p className="text-sm text-gray-500">Employees</p>
                    <p className="text-2xl font-bold text-blue-600">{employees.length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-purple-500">
                    <p className="text-sm text-gray-500">Applicants</p>
                    <p className="text-2xl font-bold text-purple-600">{applicants.filter(a => a.stage !== 'hired').length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-500">
                    <p className="text-sm text-gray-500">Pending Leaves</p>
                    <p className="text-2xl font-bold text-yellow-600">{leaves.filter(l => l.state === 'to_approve').length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500">
                    <p className="text-sm text-gray-500">Contracts</p>
                    <p className="text-2xl font-bold text-green-600">{contracts.filter(c => c.state === 'running').length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-red-500">
                    <p className="text-sm text-gray-500">Payslips</p>
                    <p className="text-2xl font-bold text-red-600">{payslips.length}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl shadow-sm w-fit flex-wrap">
                {['Employees', 'Recruitment', 'Contracts', 'Time Off', 'Attendance', 'Payroll', 'Appraisals', 'Departments', 'Jobs'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '-'))}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === tab.toLowerCase().replace(' ', '-')
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* EMPLOYEES TAB */}
            {activeTab === 'employees' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">All Employees</h2>
                        <button onClick={() => setShowEmployeeForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 font-medium">
                            + New Employee
                        </button>
                    </div>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left p-3 font-medium text-gray-600">Name</th>
                                <th className="text-left p-3 font-medium text-gray-600">Job Title</th>
                                <th className="text-left p-3 font-medium text-gray-600">Department</th>
                                <th className="text-left p-3 font-medium text-gray-600">Status</th>
                                <th className="text-left p-3 font-medium text-gray-600">Work Email</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {employees.map(emp => (
                                <tr key={emp.id} className="hover:bg-gray-50">
                                    <td className="p-3 font-medium">{emp.name}</td>
                                    <td className="p-3 text-gray-600">{emp.job_title || '-'}</td>
                                    <td className="p-3 text-gray-600">{getDeptName(emp.department_id)}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${emp.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {emp.status}
                                        </span>
                                    </td>
                                    <td className="p-3 text-gray-600">{emp.work_email || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* RECRUITMENT TAB */}
            {activeTab === 'recruitment' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                        <h2 className="text-lg font-semibold">Recruitment Pipeline</h2>
                        <button onClick={() => setShowApplicantForm(true)} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 font-medium">
                            + Add Applicant
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {STAGES.map(stage => (
                            <div key={stage} className="bg-white rounded-xl shadow-sm p-4">
                                <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">{STAGE_LABELS[stage]}</h3>
                                <div className="space-y-2">
                                    {applicants.filter(a => a.stage === stage).map(app => (
                                        <div key={app.id} className="bg-gray-50 p-3 rounded-lg border hover:shadow-md transition-all">
                                            <p className="font-medium text-gray-800">{app.name}</p>
                                            <p className="text-xs text-gray-500">{app.email}</p>
                                            <p className="text-xs text-blue-600">{getJobName(app.job_id)}</p>
                                            {stage === 'contract_proposal' && (
                                                <button
                                                    onClick={() => handleHireApplicant(app.id)}
                                                    className="mt-2 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                                                >
                                                    ✅ Hire
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {applicants.filter(a => a.stage === stage).length === 0 && (
                                        <p className="text-sm text-gray-400 text-center py-4">No applicants</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CONTRACTS TAB */}
            {activeTab === 'contracts' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Employee Contracts</h2>
                        <button onClick={() => setShowContractForm(true)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 font-medium">
                            + New Contract
                        </button>
                    </div>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left p-3 font-medium text-gray-600">Employee</th>
                                <th className="text-left p-3 font-medium text-gray-600">Contract Name</th>
                                <th className="text-right p-3 font-medium text-gray-600">Wage</th>
                                <th className="text-left p-3 font-medium text-gray-600">Start</th>
                                <th className="text-left p-3 font-medium text-gray-600">End</th>
                                <th className="text-left p-3 font-medium text-gray-600">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {contracts.map(c => (
                                <tr key={c.id} className="hover:bg-gray-50">
                                    <td className="p-3 font-medium">{getEmpName(c.employee_id)}</td>
                                    <td className="p-3 text-gray-600">{c.name || '-'}</td>
                                    <td className="p-3 text-right font-bold text-green-600">{formatCurrency(c.wage)}</td>
                                    <td className="p-3 text-gray-600">{c.date_start || '-'}</td>
                                    <td className="p-3 text-gray-600">{c.date_end || 'Ongoing'}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${c.state === 'running' ? 'bg-green-100 text-green-700' : c.state === 'draft' ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-700'}`}>
                                            {c.state}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TIME OFF TAB */}
            {activeTab === 'time-off' && (
                <div className="space-y-6">
                    {/* Pending Leaves */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b bg-yellow-50 flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-yellow-800">⏳ Pending Approval</h2>
                            <button onClick={() => setShowLeaveForm(true)} className="px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm hover:bg-yellow-700 font-medium">
                                + Request Time Off
                            </button>
                        </div>
                        <div className="divide-y">
                            {leaves.filter(l => l.state === 'to_approve').map(leave => (
                                <div key={leave.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                                    <div>
                                        <p className="font-medium">{getEmpName(leave.employee_id)}</p>
                                        <p className="text-sm text-gray-500">
                                            {getLeaveTypeName(leave.leave_type_id)} • {leave.days} day(s)
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {new Date(leave.date_from).toLocaleDateString()} - {new Date(leave.date_to).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleApproveLeave(leave.id)} className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                                            Approve
                                        </button>
                                        <button onClick={() => handleRefuseLeave(leave.id)} className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">
                                            Refuse
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {leaves.filter(l => l.state === 'to_approve').length === 0 && (
                                <p className="p-4 text-gray-500 text-center">No pending leave requests</p>
                            )}
                        </div>
                    </div>

                    {/* All Leaves */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b">
                            <h2 className="text-lg font-semibold">All Leave Requests</h2>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left p-3">Employee</th>
                                    <th className="text-left p-3">Type</th>
                                    <th className="text-left p-3">From</th>
                                    <th className="text-left p-3">To</th>
                                    <th className="text-right p-3">Days</th>
                                    <th className="text-left p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {leaves.slice(0, 20).map(l => (
                                    <tr key={l.id} className="hover:bg-gray-50">
                                        <td className="p-3 font-medium">{getEmpName(l.employee_id)}</td>
                                        <td className="p-3">{getLeaveTypeName(l.leave_type_id)}</td>
                                        <td className="p-3">{new Date(l.date_from).toLocaleDateString()}</td>
                                        <td className="p-3">{new Date(l.date_to).toLocaleDateString()}</td>
                                        <td className="p-3 text-right">{l.days}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${l.state === 'approved' ? 'bg-green-100 text-green-700' : l.state === 'refused' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {l.state}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ATTENDANCE TAB */}
            {activeTab === 'attendance' && (
                <div className="space-y-6">
                    {/* Quick Check-in for employees */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold mb-4">⏰ Quick Check-in/Out</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {employees.slice(0, 8).map(emp => {
                                const openAtt = attendances.find(a => a.employee_id === emp.id && !a.check_out);
                                return (
                                    <div key={emp.id} className={`p-4 rounded-lg border ${openAtt ? 'bg-green-50 border-green-200' : 'bg-gray-50'}`}>
                                        <p className="font-medium text-gray-800">{emp.name}</p>
                                        <p className="text-xs text-gray-500 mb-2">{emp.job_title || 'Employee'}</p>
                                        {openAtt ? (
                                            <button
                                                onClick={() => handleCheckOut(openAtt.id)}
                                                className="w-full bg-red-600 text-white py-2 rounded text-sm hover:bg-red-700"
                                            >
                                                🔴 Check Out
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleCheckIn(emp.id)}
                                                className="w-full bg-green-600 text-white py-2 rounded text-sm hover:bg-green-700"
                                            >
                                                🟢 Check In
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Attendance Log */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b">
                            <h2 className="text-lg font-semibold">Recent Attendance</h2>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left p-3">Employee</th>
                                    <th className="text-left p-3">Check In</th>
                                    <th className="text-left p-3">Check Out</th>
                                    <th className="text-right p-3">Hours</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {attendances.slice(0, 20).map(att => (
                                    <tr key={att.id} className="hover:bg-gray-50">
                                        <td className="p-3 font-medium">{getEmpName(att.employee_id)}</td>
                                        <td className="p-3">{new Date(att.check_in).toLocaleString()}</td>
                                        <td className="p-3">{att.check_out ? new Date(att.check_out).toLocaleString() : <span className="text-green-600 font-medium">Working...</span>}</td>
                                        <td className="p-3 text-right font-medium">{att.worked_hours ? `${att.worked_hours}h` : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* APPRAISALS TAB */}
            {activeTab === 'appraisals' && (
                <AppraisalDashboard token={token} />
            )}

            {/* PAYROLL TAB */}
            {activeTab === 'payroll' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="text-lg font-semibold">💰 Payslips</h2>
                    </div>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left p-3">Employee</th>
                                <th className="text-left p-3">Period</th>
                                <th className="text-right p-3">Gross</th>
                                <th className="text-right p-3">Deductions</th>
                                <th className="text-right p-3">Net</th>
                                <th className="text-left p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {payslips.map(ps => (
                                <tr key={ps.id} className="hover:bg-gray-50">
                                    <td className="p-3 font-medium">{getEmpName(ps.employee_id)}</td>
                                    <td className="p-3 text-gray-600">{ps.name || `${ps.date_from} - ${ps.date_to}`}</td>
                                    <td className="p-3 text-right text-gray-600">{formatCurrency(ps.gross_amount)}</td>
                                    <td className="p-3 text-right text-red-600">-{formatCurrency(ps.deduction_amount)}</td>
                                    <td className="p-3 text-right font-bold text-green-600">{formatCurrency(ps.net_amount)}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${ps.state === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {ps.state}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {payslips.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">No payslips generated yet</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* DEPARTMENTS TAB */}
            {
                activeTab === 'departments' && (
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b flex justify-between items-center">
                            <h2 className="text-lg font-semibold">Departments</h2>
                            <button onClick={() => setShowDepartmentForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 font-medium">
                                + New Department
                            </button>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left p-3">Name</th>
                                    <th className="text-left p-3">Parent Department</th>
                                    <th className="text-right p-3">Employees</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {departments.map(dept => (
                                    <tr key={dept.id} className="hover:bg-gray-50">
                                        <td className="p-3 font-medium">{dept.name}</td>
                                        <td className="p-3 text-gray-500">{departments.find(d => d.id === dept.parent_id)?.name || '-'}</td>
                                        <td className="p-3 text-right font-bold text-blue-600">{employees.filter(e => e.department_id === dept.id).length}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            }

            {/* JOBS TAB */}
            {
                activeTab === 'jobs' && (
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b flex justify-between items-center">
                            <h2 className="text-lg font-semibold">Job Positions</h2>
                            <button onClick={() => setShowJobForm(true)} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 font-medium">
                                + New Job
                            </button>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left p-3">Job Title</th>
                                    <th className="text-left p-3">Department</th>
                                    <th className="text-right p-3">Current / Expected</th>
                                    <th className="text-left p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {jobs.map(job => (
                                    <tr key={job.id} className="hover:bg-gray-50">
                                        <td className="p-3 font-medium">{job.title}</td>
                                        <td className="p-3 text-gray-500">{departments.find(d => d.id === job.department_id)?.name || '-'}</td>
                                        <td className="p-3 text-right">
                                            <span className="font-bold text-blue-600">{employees.filter(e => e.job_id === job.id).length}</span>
                                            <span className="text-gray-400"> / {job.expected_employees}</span>
                                        </td>
                                        <td className="p-3">
                                            {job.is_published ? (
                                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Published</span>
                                            ) : (
                                                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">Internal</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            }

            {/* Modals */}
            {
                showEmployeeForm && (
                    <EmployeeForm
                        token={token}
                        employee={null}
                        departments={departments}
                        jobs={jobs}
                        onClose={() => setShowEmployeeForm(false)}
                        onSave={handleSaveEmployee}
                    />
                )
            }
            {
                showContractForm && (
                    <ContractForm
                        token={token}
                        employees={employees}
                        structures={salaryStructures}
                        onClose={() => setShowContractForm(false)}
                        onSave={handleSaveContract}
                    />
                )
            }
            {
                showApplicantForm && (
                    <ApplicantForm
                        token={token}
                        jobs={jobs}
                        onClose={() => setShowApplicantForm(false)}
                        onSave={handleSaveApplicant}
                    />
                )
            }
            {
                showLeaveForm && (
                    <LeaveRequestForm
                        token={token}
                        leaveTypes={leaveTypes}
                        employees={employees}
                        onClose={() => setShowLeaveForm(false)}
                        onSave={handleSaveLeave}
                    />
                )
            }
            {
                showDepartmentForm && (
                    <DepartmentForm
                        token={token}
                        departments={departments}
                        onClose={() => setShowDepartmentForm(false)}
                        onSave={handleSaveDepartment}
                    />
                )
            }
            {
                showJobForm && (
                    <JobForm
                        token={token}
                        departments={departments}
                        onClose={() => setShowJobForm(false)}
                        onSave={handleSaveJob}
                    />
                )
            }
        </div >
    );
}
