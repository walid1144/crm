import React from 'react';

const CalendarWeekView = ({ currentDate, events, onSlotClick, onEventClick, onEventDrop }) => {
    // Get week days starting from Sunday
    const getWeekDays = () => {
        const days = [];
        const start = new Date(currentDate);
        const day = start.getDay();
        start.setDate(start.getDate() - day);

        for (let i = 0; i < 7; i++) {
            const date = new Date(start);
            date.setDate(start.getDate() + i);
            days.push(date);
        }
        return days;
    };

    const weekDays = getWeekDays();
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get events for a specific day and hour (with positioning)
    const getEventsForSlot = (date, hour) => {
        return events.filter(event => {
            const eventStart = new Date(event.start);
            const eventDate = new Date(eventStart);
            eventDate.setHours(0, 0, 0, 0);

            const slotDate = new Date(date);
            slotDate.setHours(0, 0, 0, 0);

            return eventDate.getTime() === slotDate.getTime() &&
                eventStart.getHours() === hour &&
                !event.allday;
        });
    };

    // Get all-day events for a day
    const getAllDayEvents = (date) => {
        const slotDate = new Date(date);
        slotDate.setHours(0, 0, 0, 0);

        return events.filter(event => {
            if (!event.allday) return false;
            const eventStart = new Date(event.start);
            eventStart.setHours(0, 0, 0, 0);
            const eventEnd = new Date(event.end);
            eventEnd.setHours(23, 59, 59, 999);
            return slotDate >= eventStart && slotDate <= eventEnd;
        });
    };

    const formatHour = (hour) => {
        if (hour === 0) return '12 AM';
        if (hour < 12) return `${hour} AM`;
        if (hour === 12) return '12 PM';
        return `${hour - 12} PM`;
    };

    const isToday = (date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
    };

    const getEventStyle = (event) => {
        const baseColors = {
            meeting: 'bg-blue-500',
            leave: 'bg-gray-400',
            deadline: 'bg-amber-500',
        };

        // If event has custom color, use it
        if (event.color) {
            return { backgroundColor: event.color };
        }

        return {};
    };

    return (
        <div className="flex flex-col h-full">
            {/* All-day events row */}
            <div className="flex border-b border-slate-200 bg-slate-50">
                <div className="w-16 flex-shrink-0 border-r border-slate-200 px-2 py-1 text-xs text-slate-500">
                    All day
                </div>
                <div className="flex-1 grid grid-cols-7">
                    {weekDays.map((day, dayIndex) => {
                        const allDayEvents = getAllDayEvents(day);
                        return (
                            <div key={dayIndex} className="border-r border-slate-200 min-h-[40px] p-1">
                                {allDayEvents.slice(0, 2).map((event, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => onEventClick(event)}
                                        className="text-xs px-2 py-1 rounded mb-1 text-white truncate cursor-pointer hover:opacity-80"
                                        style={getEventStyle(event)}
                                    >
                                        {event.title}
                                    </div>
                                ))}
                                {allDayEvents.length > 2 && (
                                    <div className="text-xs text-slate-500 px-2">
                                        +{allDayEvents.length - 2} more
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Header row with day names */}
            <div className="flex border-b border-slate-200 bg-white sticky top-0 z-10">
                <div className="w-16 flex-shrink-0 border-r border-slate-200" />
                {weekDays.map((day, index) => (
                    <div
                        key={index}
                        className={`flex-1 text-center py-2 border-r border-slate-200 ${isToday(day) ? 'bg-blue-50' : ''
                            }`}
                    >
                        <div className="text-xs text-slate-500 uppercase">
                            {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className={`text-lg font-semibold ${isToday(day) ? 'text-blue-600' : 'text-slate-800'
                            }`}>
                            {day.getDate()}
                        </div>
                    </div>
                ))}
            </div>

            {/* Time grid */}
            <div className="flex-1 overflow-y-auto">
                {hours.map((hour) => (
                    <div key={hour} className="flex border-b border-slate-100 min-h-[48px]">
                        {/* Time label */}
                        <div className="w-16 flex-shrink-0 border-r border-slate-200 text-right pr-2 text-xs text-slate-500 pt-1">
                            {formatHour(hour)}
                        </div>

                        {/* Day columns */}
                        {weekDays.map((day, dayIndex) => {
                            const slotEvents = getEventsForSlot(day, hour);
                            return (
                                <div
                                    key={dayIndex}
                                    className={`flex-1 border-r border-slate-100 relative cursor-pointer hover:bg-slate-50 transition ${isToday(day) ? 'bg-blue-50/30' : ''
                                        }`}
                                    onClick={() => onSlotClick(day, hour)}
                                >
                                    {slotEvents.map((event, idx) => (
                                        <div
                                            key={idx}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onEventClick(event);
                                            }}
                                            className="absolute left-1 right-1 px-2 py-1 rounded text-xs text-white truncate cursor-pointer hover:opacity-80 z-10"
                                            style={{
                                                ...getEventStyle(event),
                                                top: '2px',
                                                minHeight: '20px',
                                            }}
                                            title={event.title}
                                        >
                                            {event.title}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CalendarWeekView;
