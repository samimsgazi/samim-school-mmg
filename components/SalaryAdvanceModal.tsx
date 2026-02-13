
import React, { useState, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Staff, TransactionType, ExpenseCategory } from '../types';
import Modal from './Modal';

interface SalaryAdvanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SalaryAdvanceModal: React.FC<SalaryAdvanceModalProps> = ({ isOpen, onClose }) => {
    const { activeStaff, addTransaction } = useSchoolData();
    
    const [staffId, setStaffId] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (isOpen) {
            // Reset form on open
            setStaffId(activeStaff.length > 0 ? activeStaff[0].id : '');
            setAmount('');
            setDescription('');
            setDate(new Date().toISOString().split('T')[0]);
        }
    }, [isOpen, activeStaff]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const staffMember = activeStaff.find(s => s.id === staffId);
        if (!staffMember || !amount || !description) {
            alert("Please fill all fields.");
            return;
        }

        addTransaction({
            type: TransactionType.EXPENSE,
            category: ExpenseCategory.SALARY_ADVANCE,
            amount: parseFloat(amount),
            date,
            description,
            staffId: staffMember.id,
            payerOrPayeeName: staffMember.name,
        });

        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Give Salary Advance">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Select Staff</label>
                    <select value={staffId} onChange={e => setStaffId(e.target.value)} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                        {activeStaff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Amount (INR)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            placeholder="e.g., 5000"
                            required
                            className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium mb-1">Date</label>
                        <input 
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            required
                            className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <input
                        type="text"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="e.g., Advance for personal reasons"
                        required
                        className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                    />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md">Record Advance</button>
                </div>
            </form>
        </Modal>
    );
};

export default SalaryAdvanceModal;
