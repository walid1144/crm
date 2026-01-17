import React, { useState, useEffect } from 'react';
import CalendarWeekView from './CalendarWeekView';
import CalendarMonthView from './CalendarMonthView';
import CalendarSidebar from './CalendarSidebar';
import EventModal from './EventModal';
import { fetchCalendarEvents, createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } from '../../api';

const CalendarModule = ({ token, currentUser }) => {
    const [view, setView] = useState('week'); // week, month, day, list
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [showEventModal, setShowEventModal] = useState(false);
    const [quickCreateSlot, setQuickCreateSlot] = useState(null);

    // Sidebar filters
    const [showMyCalendar, setShowMyCalendar] = useState(true);
    const [selectedCoworkers, setSelectedCoworkers] = useState([]);

    useEffect(() => {
        loadEvents();
    }, [currentDate, view, showMyCalendar]);

    const getDateRange = () => {
        const start = new Date(currentDate);
        const end = new Date(currentDate);

        if (view === 'week') {
            // Get start of week (Sunday)
            const day = start.getDay();
            start.setDate(start.getDate() - day);
            start.setHours(0, 0, 0, 0);
            end.setDate(start.getDate() + 7);
            end.setHours(23, 59, 59, 999);
        } else if (view === 'month') {
            start.setDate(1);
            start.setHours(0, 0, 0, 0);
            end.setMonth(end.getMonth() + 1);
            end.setDate(0);
            end.setHours(23, 59, 59, 999);
        } else if (view === 'day') {
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
        }

        return { start, end };
    };

    const loadEvents = async () => {
        setLoading(true);
        try {
            const { start, end } = getDateRange();
            const data = await fetchCalendarEvents(token, start.toISOString(), end.toISOString(), showMyCalendar);
            setEvents(data);
        } catch (err) {
            console.error('Failed to load events:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (eventData) => {
        try {
            await createCalendarEvent(token, eventData);
            await loadEvents();
            setShowEventModal(false);
            setQuickCreateSlot(null);
        } catch (err) {
            alert('Failed to create event: ' + err.message);
        }
    };

    const handleUpdateEvent = async (eventId, eventData) => {
        try {
            await updateCalendarEvent(token, eventId, eventData);
            await loadEvents();
            setSelectedEvent(null);
        } catch (err) {
            alert('Failed to update event: ' + err.message);
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!confirm('Delete this event?')) return;
        try {
            await deleteCalendarEvent(token, eventId);
            await loadEvents();
            setSelectedEvent(null);
        } catch (err) {
            alert('Failed to delete event: ' + err.message);
        }
    };

    const handleSlotClick = (date, hour) => {
        const slotTime = new Date(date);
        slotTime.setHours(hour, 0, 0, 0);
        setQuickCreateSlot(slotTime);
        setShowEventModal(true);
    };

    const handleEventClick = (event) => {
        if (event.editable !== false) {
            setSelectedEvent(event);
            setShowEventModal(true);
        }
    };

    const handleEventDrop = async (event, newStart, newEnd) => {
        if (event.source !== 'calendar') return; // Only calendar events are draggable

        const sourceId = event.source_id;
        await handleUpdateEvent(sourceId, {
            start: newStart.toISOString(),
            stop: newEnd.toISOString()
        });
    };

    const navigatePrev = () => {
        const newDate = new Date(currentDate);
        if (view === 'week') newDate.setDate(newDate.getDate() - 7);
        else if (view === 'month') newDate.setMonth(newDate.getMonth() - 1);
        else newDate.setDate(newDate.getDate() - 1);
        setCurrentDate(newDate);
    };

    const navigateNext = () => {
        const newDate = new Date(currentDate);
        if (view === 'week') newDate.setDate(newDate.getDate() + 7);
        else if (view === 'month') newDate.setMonth(newDate.getMonth() + 1);
        else newDate.setDate(newDate.getDate() + 1);
        setCurrentDate(newDate);
    };

    const navigateToday = () => {
        setCurrentDate(new Date());
    };

    const getHeaderTitle = () => {
        const options = { year: 'numeric', month: 'long' };
        if (view === 'week') {
            const { start, end } = getDateRange();
            if (start.getMonth() === end.getMonth()) {
                return start.toLocaleDateString('en-US', options);
            }
            return `${start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
        }
        return currentDate.toLocaleDateString('en-US', options);
    };

    return (
        <div className="flex h-[calc(100vh-12rem)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Sidebar */}
            <CalendarSidebar
                showMyCalendar={showMyCalendar}
                setShowMyCalendar={setShowMyCalendar}
                selectedCoworkers={selectedCoworkers}
                setSelectedCoworkers={setSelectedCoworkers}
                token={token}
            />

            {/* Main Calendar Area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={navigateToday}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                        >
                            Today
                        </button>
                        <div className="flex items-center gap-2">
                            <button onClick={navigatePrev} className="p-2 hover:bg-slate-100 rounded-lg transition">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <button onClick={navigateNext} className="p-2 hover:bg-slate-100 rounded-lg transition">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                        <h2 className="text-xl font-semibold text-slate-800">{getHeaderTitle()}</h2>
                    </div>

                    <div className="flex items-center gap-2">
                        {['day', 'week', 'month'].map((v) => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === v
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {v.charAt(0).toUpperCase() + v.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Calendar Body */}
                <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-slate-500">Loading calendar...</div>
                        </div>
                    ) : view === 'week' ? (
                        <CalendarWeekView
                            currentDate={currentDate}
                            events={events}
                            onSlotClick={handleSlotClick}
                            onEventClick={handleEventClick}
                            onEventDrop={handleEventDrop}
                        />
                    ) : view === 'month' ? (
                        <CalendarMonthView
                            currentDate={currentDate}
                            events={events}
                            onSlotClick={handleSlotClick}
                            onEventClick={handleEventClick}
                        />
                    ) : (
                        <div className="p-6 text-slate-500">Day view coming soon...</div>
                    )}
                </div>
            </div>

            {/* Event Modal */}
            {showEventModal && (
                <EventModal
                    event={selectedEvent}
                    defaultStart={quickCreateSlot}
                    onSave={selectedEvent ?
                        (data) => handleUpdateEvent(selectedEvent.source_id, data) :
                        handleCreateEvent
                    }
                    onDelete={selectedEvent ? () => handleDeleteEvent(selectedEvent.source_id) : null}
                    onClose={() => {
                        setShowEventModal(false);
                        setSelectedEvent(null);
                        setQuickCreateSlot(null);
                    }}
                    token={token}
                />
            )}
        </div>
    );
};

export default CalendarModule;
