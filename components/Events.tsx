import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import Modal from './Modal';
import { Event } from '../types';

const AddEventForm: React.FC<{ onClose: () => void; selectedDate: string }> = ({ onClose, selectedDate }) => {
    const { addEvent } = useSchoolData();
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState(selectedDate);
    const [endDate, setEndDate] = useState(selectedDate);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addEvent({ title, start: startDate, end: endDate === startDate ? undefined : endDate });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Event Title" required className="w-full p-2 border rounded" />
            <div className="flex gap-4">
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border rounded" />
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} className="w-full p-2 border rounded" />
            </div>
            <div className="flex justify-end gap-2"><button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded">Add Event</button></div>
        </form>
    );
};

const Events: React.FC = () => {
    const { events } = useSchoolData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');

    const eventsByDate = useMemo(() => {
        const map = new Map<string, Event[]>();
        events.forEach(event => {
            const start = new Date(event.start + 'T00:00:00');
            const end = event.end ? new Date(event.end + 'T00:00:00') : new Date(start);
            
            // Create a new date object for the loop to avoid mutating the original 'start' date
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                const dateStr = d.toISOString().split('T')[0];
                if (!map.has(dateStr)) map.set(dateStr, []);
                map.get(dateStr)!.push(event);
            }
        });
        return map;
    }, [events]);

    const openAddEventModal = (dateStr: string) => {
        setSelectedDate(dateStr);
        setIsModalOpen(true);
    };

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(1);
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = [];

        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-start-${i}`} className="border bg-gray-50 dark:bg-gray-800/50"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = new Date(year, month, day).toISOString().split('T')[0];
            const dayEvents = eventsByDate.get(dateStr) || [];
            days.push(
                <div key={day} className="border p-2 min-h-[120px] bg-white dark:bg-gray-800 relative">
                    <span className="font-bold">{day}</span>
                    <button onClick={() => openAddEventModal(dateStr)} className="absolute top-1 right-1 text-indigo-500 text-lg font-bold hover:bg-indigo-100 rounded-full w-6 h-6 leading-6 text-center">+</button>
                    <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 3).map(event => (
                            <div key={event.id} style={{ backgroundColor: event.color }} className="text-white text-xs p-1 rounded-md truncate" title={event.title}>
                                {event.title}
                            </div>
                        ))}
                        {dayEvents.length > 3 && <div className="text-xs text-gray-500">+{dayEvents.length - 3} more</div>}
                    </div>
                </div>
            );
        }
        return days;
    };

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => changeMonth(-1)} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded">&lt; Prev</button>
                    <h2 className="text-2xl font-bold">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
                    <button onClick={() => changeMonth(1)} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded">Next &gt;</button>
                </div>
                <div className="grid grid-cols-7 text-center font-semibold mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
                </div>
                <div className="grid grid-cols-7 grid-rows-5 gap-1">
                    {renderCalendar()}
                </div>
                 <div className="flex justify-center flex-wrap gap-4 mt-4 text-xs">
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#10B981'}}></div> Holiday</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#F59E0B'}}></div> Exam</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#3B82F6'}}></div> Meeting</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#6366F1'}}></div> Custom</span>
                </div>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Custom Event">
                <AddEventForm onClose={() => setIsModalOpen(false)} selectedDate={selectedDate} />
            </Modal>
        </div>
    );
};

export default Events;