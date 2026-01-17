import React, { useState, useEffect } from 'react';
import { fetchUsers } from '../../api';

const CalendarSidebar = ({ showMyCalendar, setShowMyCalendar, selectedCoworkers, setSelectedCoworkers, token }) => {
    const [coworkers, setCoworkers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadCoworkers();
    }, [token]);

    const loadCoworkers = async () => {
        try {
            const users = await fetchUsers(token);
            setCoworkers(users);
        } catch (err) {
            console.error('Failed to load coworkers:', err);
        }
    };

    const filteredCoworkers = coworkers.filter(user =>
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleCoworker = (userId) => {
        if (selectedCoworkers.includes(userId)) {
            setSelectedCoworkers(selectedCoworkers.filter(id => id !== userId));
        } else {
            setSelectedCoworkers([...selectedCoworkers, userId]);
        }
    };

    const getRandomColor = (index) => {
        const colors = [
            '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
            '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col">
            {/* My Calendar Toggle */}
            <div className="p-4 border-b border-slate-200">
                <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                        type="checkbox"
                        checked={showMyCalendar}
                        onChange={(e) => setShowMyCalendar(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                        My Calendar
                    </span>
                </label>
            </div>

            {/* Event Type Legend */}
            <div className="p-4 border-b border-slate-200">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Event Types</h3>
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-sm text-slate-600">Meetings</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                        <span className="text-sm text-slate-600">Time Off</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                        <span className="text-sm text-slate-600">Deadlines</span>
                    </div>
                </div>
            </div>

            {/* Coworkers Section */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Coworkers</h3>

                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search coworkers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mb-3"
                    />

                    {/* Coworker List */}
                    <div className="space-y-2">
                        {filteredCoworkers.map((user, index) => (
                            <label key={user.id} className="flex items-center gap-3 cursor-pointer group py-1">
                                <input
                                    type="checkbox"
                                    checked={selectedCoworkers.includes(user.id)}
                                    onChange={() => toggleCoworker(user.id)}
                                    className="w-4 h-4 rounded focus:ring-blue-500"
                                    style={{ accentColor: getRandomColor(index) }}
                                />
                                <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: getRandomColor(index) }}
                                ></div>
                                <span className="text-sm text-slate-600 group-hover:text-slate-900 truncate">
                                    {user.email.split('@')[0]}
                                </span>
                            </label>
                        ))}
                        {filteredCoworkers.length === 0 && (
                            <p className="text-sm text-slate-400 text-center py-4">No coworkers found</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 border-t border-slate-200">
                <button
                    onClick={() => setSelectedCoworkers([])}
                    className="w-full px-4 py-2 text-sm text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition"
                >
                    Clear All
                </button>
            </div>
        </div>
    );
};

export default CalendarSidebar;
