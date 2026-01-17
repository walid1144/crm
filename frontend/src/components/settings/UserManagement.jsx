import React, { useState, useEffect } from 'react';
import { fetchUsers, updateUserPermissions } from '../../api';

const UserManagement = ({ token, currentUser }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);

    const sections = [
        { id: 'crm', label: 'CRM', description: 'Customer contacts and opportunities' },
        { id: 'sales', label: 'Sales', description: 'Sales orders and quotations' },
        { id: 'purchase', label: 'Purchase', description: 'Purchase orders and vendors' },
        { id: 'inventory', label: 'Inventory', description: 'Products and warehouses' },
        { id: 'projects', label: 'Projects', description: 'Project management' },
        { id: 'hr', label: 'HR', description: 'Human resources' },
        { id: 'pos', label: 'POS', description: 'Point of sale' },
        { id: 'reporting', label: 'Reporting', description: 'Reports and analytics' },
        { id: 'settings', label: 'Settings', description: 'System settings' },
    ];

    useEffect(() => {
        loadUsers();
    }, [token]);

    const loadUsers = async () => {
        try {
            const data = await fetchUsers(token);
            setUsers(data);
        } catch (err) {
            console.error('Failed to load users', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePermissionChange = async (userId, section, value) => {
        const user = users.find(u => u.id === userId);
        const newPermissions = { ...user.permissions, [section]: value };

        try {
            await updateUserPermissions(token, userId, { permissions: newPermissions });
            // Update local state
            setUsers(users.map(u =>
                u.id === userId ? { ...u, permissions: newPermissions } : u
            ));
        } catch (err) {
            alert('Failed to update permissions: ' + err.message);
        }
    };

    const handleAdminToggle = async (userId, isAdmin) => {
        try {
            await updateUserPermissions(token, userId, { is_admin: isAdmin });
            setUsers(users.map(u =>
                u.id === userId ? { ...u, is_admin: isAdmin } : u
            ));
        } catch (err) {
            alert('Failed to update admin status: ' + err.message);
        }
    };

    if (loading) return <div className="p-8">Loading users...</div>;

    // Check if current user is admin
    if (!currentUser?.is_admin) {
        return (
            <div className="p-8 text-center">
                <div className="text-6xl mb-4">🔒</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
                <p className="text-gray-500">Only administrators can manage user permissions.</p>
            </div>
        );
    }

    return (
        <div className="p-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
                <p className="text-gray-500 mt-1">Manage user permissions and access levels</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">User</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">Admin</th>
                            {sections.map(section => (
                                <th key={section.id} className="px-3 py-4 text-center text-sm font-semibold text-gray-600">
                                    {section.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                                            {user.email.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800">{user.email}</p>
                                            <p className="text-xs text-gray-500">{user.role}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={user.is_admin || false}
                                            onChange={(e) => handleAdminToggle(user.id, e.target.checked)}
                                            disabled={currentUser?.id === user.id}
                                            className="sr-only peer"
                                        />
                                        <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${currentUser?.id === user.id ? 'opacity-50' : ''}`}></div>
                                    </label>
                                </td>
                                {sections.map(section => (
                                    <td key={section.id} className="px-3 py-4 text-center">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={user.permissions?.[section.id] ?? true}
                                                onChange={(e) => handlePermissionChange(user.id, section.id, e.target.checked)}
                                                disabled={user.is_admin}
                                                className="sr-only peer"
                                            />
                                            <div className={`w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500 ${user.is_admin ? 'opacity-50' : ''}`}></div>
                                        </label>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                    <strong>💡 Tip:</strong> Admin users have full access to all sections. Toggle off "Admin" to customize individual section permissions.
                </p>
            </div>
        </div>
    );
};

export default UserManagement;
