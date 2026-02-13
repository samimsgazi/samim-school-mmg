
import React, { useState, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Meeting, ActionItem } from '../types';
import Modal from './Modal';

interface MeetingDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    meeting: Meeting | null;
    onSaveMeeting: (meeting: any) => void;
    onAddActionItem: (meetingId: string, actionItem: Omit<ActionItem, 'id' | 'status'>) => void;
    onUpdateActionItem: (meetingId: string, actionItemId: string, status: ActionItem['status']) => void;
}

const MeetingDetailsModal: React.FC<MeetingDetailsModalProps> = ({ isOpen, onClose, meeting, onSaveMeeting, onAddActionItem, onUpdateActionItem }) => {
    const { activeCommittee } = useSchoolData();
    const [formState, setFormState] = useState({ title: '', date: '', agenda: '', attendees: new Set<string>(), minutes: '' });
    const [newActionItem, setNewActionItem] = useState('');

    useEffect(() => {
        if (meeting) {
            setFormState({
                title: meeting.title,
                date: meeting.date,
                agenda: meeting.agenda,
                attendees: new Set(meeting.attendees),
                minutes: meeting.minutes || ''
            });
        } else {
            setFormState({ title: '', date: new Date().toISOString().split('T')[0], agenda: '', attendees: new Set(), minutes: '' });
        }
    }, [meeting, isOpen]);

    const handleAttendeeChange = (memberId: string) => {
        const newAttendees = new Set(formState.attendees);
        if (newAttendees.has(memberId)) newAttendees.delete(memberId);
        else newAttendees.add(memberId);
        setFormState(prev => ({ ...prev, attendees: newAttendees }));
    };

    const handleSave = () => {
        if (meeting) { // Editing existing meeting
            const updatedMeeting: Meeting = { ...meeting, ...formState, attendees: Array.from(formState.attendees) };
            onSaveMeeting(updatedMeeting);
        } else { // Creating new meeting
            const newMeeting = { ...formState, attendees: Array.from(formState.attendees) };
            onSaveMeeting(newMeeting);
        }
        onClose();
    };

    const handleAddActionItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (meeting && newActionItem) {
            onAddActionItem(meeting.id, { description: newActionItem });
            setNewActionItem('');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={meeting ? "Meeting Details" : "Schedule New Meeting"}>
            <div className="space-y-4">
                <input value={formState.title} onChange={e => setFormState(p => ({...p, title: e.target.value}))} placeholder="Meeting Title" className="w-full p-2 border rounded"/>
                <input type="date" value={formState.date} onChange={e => setFormState(p => ({...p, date: e.target.value}))} className="w-full p-2 border rounded"/>
                <textarea value={formState.agenda} onChange={e => setFormState(p => ({...p, agenda: e.target.value}))} placeholder="Agenda" className="w-full p-2 border rounded h-24"/>
                
                <div>
                    <label className="font-semibold">Attendees ({formState.attendees.size})</label>
                    <div className="border rounded-md max-h-32 overflow-y-auto p-2 mt-1">{activeCommittee.map(m => <label key={m.id} className="flex items-center space-x-2"><input type="checkbox" checked={formState.attendees.has(m.id)} onChange={() => handleAttendeeChange(m.id)} /><span>{m.name}</span></label>)}</div>
                </div>

                {meeting && <>
                    <textarea value={formState.minutes} onChange={e => setFormState(p => ({...p, minutes: e.target.value}))} placeholder="Minutes of the Meeting" className="w-full p-2 border rounded h-24"/>
                    <div>
                        <h4 className="font-semibold">Action Items</h4>
                        <div className="space-y-2 mt-1">{meeting.actionItems.map(item => <div key={item.id} className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-700 rounded"><p>{item.description}</p><select value={item.status} onChange={e => onUpdateActionItem(meeting.id, item.id, e.target.value as any)} className="p-1 border rounded text-xs"><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>)}</div>
                        <form onSubmit={handleAddActionItem} className="flex gap-2 mt-2"><input value={newActionItem} onChange={e => setNewActionItem(e.target.value)} placeholder="New Action Item" className="w-full p-2 border rounded"/><button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">Add</button></form>
                    </div>
                </>}

                <div className="flex justify-end gap-2 pt-4"><button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded">Cancel</button><button onClick={handleSave} className="px-4 py-2 bg-indigo-500 text-white rounded">Save</button></div>
            </div>
        </Modal>
    );
};

export default MeetingDetailsModal;