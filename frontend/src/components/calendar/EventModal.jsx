import React, { useState, useEffect } from 'react';

const EventModal = ({ event, defaultStart, onSave, onDelete, onClose, token }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        start: '',
        stop: '',
        allday: false,
        location: '',
        videocall_location: '',
        privacy: 'public',
        alarm_minutes: [15],
        color: '#3B82F6'
    });

    const [isQuickCreate, setIsQuickCreate] = useState(!event);

    useEffect(() => {
        if (event) {
            // Editing existing event
            setFormData({
                name: event.title || '',
                description: event.description || '',
                start: formatDateTimeLocal(new Date(event.start)),
                stop: formatDateTimeLocal(new Date(event.end)),
                allday: event.allday || false,
                location: event.location || '',
                videocall_location: event.videocall_location || '',
                privacy: event.privacy || 'public',
                alarm_minutes: [15],
                color: event.color || '#3B82F6'
            });
            setIsQuickCreate(false);
        } else if (defaultStart) {
            // Quick create from time slot
            const endTime = new Date(defaultStart);
            endTime.setHours(endTime.getHours() + 1);
            setFormData({
                ...formData,
                start: formatDateTimeLocal(defaultStart),
                stop: formatDateTimeLocal(endTime)
            });
        }
    }, [event, defaultStart]);

    const formatDateTimeLocal = (date) => {
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 16);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            alert('Please enter a title');
            return;
        }

        onSave({
            ...formData,
            start: new Date(formData.start).toISOString(),
            stop: new Date(formData.stop).toISOString()
        });
    };

    const handleQuickCreate = () => {
        if (!formData.name.trim()) {
            alert('Please enter a title');
            return;
        }
        onSave({
            name: formData.name,
            start: new Date(formData.start).toISOString(),
            stop: new Date(formData.stop).toISOString(),
            alarm_minutes: [15]
        });
    };

    const colors = [
        { value: '#3B82F6', label: 'Blue' },
        { value: '#10B981', label: 'Green' },
        { value: '#F59E0B', label: 'Amber' },
        { value: '#EF4444', label: 'Red' },
        { value: '#8B5CF6', label: 'Purple' },
        { value: '#EC4899', label: 'Pink' },
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                    <h2 className="text-xl font-semibold text-slate-800">
                        {event ? 'Edit Event' : 'New Event'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Quick Create Mode */}
                {isQuickCreate && !event && (
                    <div className="p-6 border-b border-slate-200">
                        <input
                            type="text"
                            placeholder="Event title"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-3 text-lg border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            autoFocus
                        />
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={handleQuickCreate}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                            >
                                Create
                            </button>
                            <button
                                onClick={() => setIsQuickCreate(false)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            >
                                More Options
                            </button>
                        </div>
                    </div>
                )}

                {/* Full Form */}
                {(!isQuickCreate || event) && (
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>

                        {/* Date/Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Start</label>
                                <input
                                    type="datetime-local"
                                    value={formData.start}
                                    onChange={(e) => setFormData({ ...formData, start: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">End</label>
                                <input
                                    type="datetime-local"
                                    value={formData.stop}
                                    onChange={(e) => setFormData({ ...formData, stop: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* All Day */}
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.allday}
                                onChange={(e) => setFormData({ ...formData, allday: e.target.checked })}
                                className="w-4 h-4 text-blue-600 rounded"
                            />
                            <span className="text-sm text-slate-600">All day event</span>
                        </label>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="Conference Room A"
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        {/* Video Call URL */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Video Call URL</label>
                            <input
                                type="url"
                                value={formData.videocall_location}
                                onChange={(e) => setFormData({ ...formData, videocall_location: e.target.value })}
                                placeholder="https://meet.google.com/..."
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                placeholder="Meeting notes, agenda..."
                            />
                        </div>

                        {/* Color */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Color</label>
                            <div className="flex gap-2">
                                {colors.map((color) => (
                                    <button
                                        key={color.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, color: color.value })}
                                        className={`w-8 h-8 rounded-full transition ${formData.color === color.value ? 'ring-2 ring-offset-2 ring-slate-400' : ''
                                            }`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.label}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Privacy */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Privacy</label>
                            <select
                                value={formData.privacy}
                                onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="public">Public</option>
                                <option value="private">Private</option>
                                <option value="confidential">Confidential</option>
                            </select>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                            >
                                {event ? 'Update' : 'Create Event'}
                            </button>
                            {event && onDelete && (
                                <button
                                    type="button"
                                    onClick={onDelete}
                                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default EventModal;
