import React, { useState, useMemo } from 'react';
import { AttendanceRecord, Holiday } from '../types';

interface AttendanceCalendarProps {
    records: AttendanceRecord[];
    holidays: Holiday[];
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ records, holidays }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const recordsByDate = useMemo(() => {
        const map = new Map<string, AttendanceRecord['status']>();
        records.forEach(r => {
            map.set(r.date, r.status);
        });
        return map;
    }, [records]);

    const holidaysByDate = useMemo(() => {
        const map = new Map<string, string>();
        holidays.forEach(h => {
            map.set(h.date, h.name);
        });
        return map;
    }, [holidays]);

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(1); // Avoid issues with different month lengths
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const calendarDays = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
        calendarDays.push(<div key={`empty-start-${i}`} className="p-1 sm:p-2 border bg-gray-50 dark:bg-gray-800/50"></div>);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = new Date(year, month, day).toISOString().split('T')[0];
        const status = recordsByDate.get(dateStr);
        const holidayName = holidaysByDate.get(dateStr);
        
        let statusClass = 'bg-white dark:bg-gray-700';
        let tooltip = '';

        if (holidayName) {
            statusClass = 'bg-sky-200 dark:bg-sky-800 text-sky-900 dark:text-sky-100 font-bold';
            tooltip = holidayName;
        } else if (status === 'Present') {
            statusClass = 'bg-green-200 dark:bg-green-800 text-green-900 dark:text-green-100 font-bold';
        } else if (status === 'Absent') {
            statusClass = 'bg-red-200 dark:bg-red-800 text-red-900 dark:text-red-100 font-bold';
        } else if (status === 'Leave') {
            statusClass = 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 font-bold';
        }
        
        calendarDays.push(<div key={day} title={tooltip} className={`p-1 sm:p-2 border text-center text-xs sm:text-sm ${statusClass}`}>{day}</div>);
    }

    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-600 rounded">&lt;</button>
                <h3 className="font-bold text-center">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={() => changeMonth(1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-600 rounded">&gt;</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-sm">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="font-semibold text-center text-xs sm:text-sm">{d}</div>)}
                {calendarDays}
            </div>
            <div className="flex justify-center flex-wrap gap-2 sm:gap-4 mt-4 text-xs">
                <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-200 dark:bg-green-800 rounded-full"></div> Present</span>
                <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-200 dark:bg-red-800 rounded-full"></div> Absent</span>
                <span className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-200 dark:bg-yellow-800 rounded-full"></div> Leave</span>
                 <span className="flex items-center gap-1"><div className="w-3 h-3 bg-sky-200 dark:bg-sky-800 rounded-full"></div> Holiday</span>
            </div>
        </div>
    );
};

export default AttendanceCalendar;