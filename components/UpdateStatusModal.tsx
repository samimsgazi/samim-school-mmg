
import React, { useState } from 'react';
import Modal from './Modal';

interface UpdateStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
    personName: string;
    onConfirm: (exitDate: string, reasonForLeaving: string) => void;
}

const UpdateStatusModal: React.FC<UpdateStatusModalProps> = ({ isOpen, onClose, personName, onConfirm }) => {
    const [exitDate, setExitDate] = useState(new Date().toISOString().split('T')[0]);
    const [reason, setReason] = useState('');

    const handleConfirm = () => {
        if (!exitDate || !reason) {
            alert('Please provide both an exit date and a reason.');
            return;
        }
        onConfirm(exitDate, reason);
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Archive ${personName}`}>
            <div className="space-y-4">
                <p>You are about to mark <span className="font-bold">{personName}</span> as inactive. This will remove them from active lists and operations like payroll. Their historical data will be preserved.</p>
                <div>
                    <label htmlFor="exitDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Exit Date</label>
                    <input
                        type="date"
                        id="exitDate"
                        value={exitDate}
                        onChange={(e) => setExitDate(e.target.value)}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
                    />
                </div>
                <div>
                    <label htmlFor="reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reason for Leaving</label>
                    <input
                        type="text"
                        id="reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g., Graduated, Resigned, Transferred"
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
                    />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                    <button onClick={handleConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md">Confirm Archive</button>
                </div>
            </div>
        </Modal>
    );
};

export default UpdateStatusModal;