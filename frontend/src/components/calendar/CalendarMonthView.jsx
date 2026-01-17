import React from 'react';

const CalendarMonthView = ({ currentDate, events, onSlotClick, onEventClick }) => {
    const getDaysInMonth = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // First day of month
        const firstDay = new Date(year, month, 1);
        const startingDay = firstDay.getDay();

        // Last day of month
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        // Build calendar grid (6 weeks x 7 days)
        const days = [];
        let dayCounter = 1;
        let nextMonthDay = 1;

        for (let week = 0; week < 6; week++) {
            const weekDays = [];
            for (let day = 0; day < 7; day++) {
                if (week === 0 && day < startingDay) {
                    // Previous month days
                    const prevMonthLastDay = new Date(year, month, 0).getDate();
                    weekDays.push({
                        date: new Date(year, month - 1, prevMonthLastDay - startingDay + day + 1),
                        isCurrentMonth: false
                    });
                } else if (dayCounter > daysInMonth) {
                    // Next month days
                    weekDays.push({
                        date: new Date(year, month + 1, nextMonthDay++),
                        isCurrentMonth: false
                    });
                } else {
                    weekDays.push({
                        date: new Date(year, month, dayCounter++),
                        isCurrentMonth: true
                    });
                }
            }
            days.push(weekDays);
            if (dayCounter > daysInMonth && week > 3) break;
        }

        return days;
    };

    const weeks = getDaysInMonth();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekDayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const getEventsForDay = (date) => {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        return events.filter(event => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            return eventStart <= dayEnd && eventEnd >= dayStart;
        });
    };

    const isToday = (date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
    };

    const getEventColor = (event) => {
        if (event.color) return event.color;
        const colors = {
            meeting: '#3B82F6',
            leave: '#9CA3AF',
            deadline: '#F59E0B'
        };
        return colors[event.type] || '#3B82F6';
    };

    return (
        <div className="h-full flex flex-col">
            {/* Week day headers */}
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                {weekDayNames.map((day, idx) => (
                    <div key={idx} className="text-center py-2 text-sm font-medium text-slate-500 border-r border-slate-200">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="flex-1 grid" style={{ gridTemplateRows: `repeat(${weeks.length}, 1fr)` }}>
                {weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="grid grid-cols-7 border-b border-slate-200">
                        {week.map((day, dayIdx) => {
                            const dayEvents = getEventsForDay(day.date);
                            return (
                                <div
                                    key={dayIdx}
                                    onClick={() => onSlotClick(day.date, 9)} // Default to 9 AM
                                    className={`min-h-[100px] border-r border-slate-200 p-1 cursor-pointer hover:bg-slate-50 transition ${!day.isCurrentMonth ? 'bg-slate-50/50' : ''
                                        } ${isToday(day.date) ? 'bg-blue-50' : ''}`}
                                >
                                    <div className={`text-sm font-medium mb-1 ${isToday(day.date)
                                            ? 'text-blue-600 bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center'
                                            : day.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                                        }`}>
                                        {day.date.getDate()}
                                    </div>
                                    <div className="space-y-1">
                                        {dayEvents.slice(0, 3).map((event, idx) => (
                                            <div
                                                key={idx}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onEventClick(event);
                                                }}
                                                className="text-xs px-1 py-0.5 rounded text-white truncate cursor-pointer hover:opacity-80"
                                                style={{ backgroundColor: getEventColor(event) }}
                                                title={event.title}
                                            >
                                                {event.allday ? '' : new Date(event.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' '}
                                                {event.title}
                                            </div>
                                        ))}
                                        {dayEvents.length > 3 && (
                                            <div className="text-xs text-slate-500 px-1">
                                                +{dayEvents.length - 3} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CalendarMonthView;
