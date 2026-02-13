
import React, { useState, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Staff, ExpenseCategory } from '../types';
import Modal from './Modal';

interface BulkStaffExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const bulkExpenseCategories = Object.values(ExpenseCategory).filter(
    cat => cat !== ExpenseCategory.TEACHER_SALARY && cat !== ExpenseCategory.DEDUCTION
);

const BulkStaffExpenseModal: React.FC<BulkStaffExpenseModalProps> = ({ isOpen, onClose }) => {
    const { staff, generateBulkStaffExpense } = useSchoolData();
    const [category, setCategory] = useState<ExpenseCategory>(bulkExpenseCategories[0]);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedStaffIds, setSelectedStaffIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (isOpen) {
            // Reset form on open
            setCategory(bulkExpenseCategories[0]);
            setAmount('');
            setDescription('');
            setDate(new Date().toISOString().split('T')[0]);
            // Select all staff by default
            setSelectedStaffIds(new Set(staff.map(s => s.id)));
        }
    }, [isOpen, staff]);

    const handleStaffSelection = (staffId: string) => {
        const newSelection = new Set(selectedStaffIds);
        if (newSelection.has(staffId)) {
            newSelection.delete(staffId);
        } else {
            newSelection.add(staffId);
        }
        setSelectedStaffIds(newSelection);
    };
    
    const handleSelectAll = (isChecked: boolean) => {
        if (isChecked) {
            setSelectedStaffIds(new Set(staff.map(s => s.id)));
        } else {
            setSelectedStaffIds(new Set());
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !description || selectedStaffIds.size === 0) {
            alert("Please fill all fields and select at least one staff member.");
            return;
        }

        generateBulkStaffExpense({
            staffIds: Array.from(selectedStaffIds),
            category,
            amount: parseFloat(amount),
            description,
            date,
        });

        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Record Bulk Staff Expense">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                            {bulkExpenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Amount per Staff (INR)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            placeholder="e.g., 1000"
                            required
                            className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <input
                            type="text"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="e.g., Diwali Bonus"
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
                    <label className="block text-sm font-medium mb-1">Select Staff ({selectedStaffIds.size}/{staff.length})</label>
                    <div className="border rounded-md max-h-48 overflow-y-auto bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                        <div className="p-2 border-b dark:border-gray-600 sticky top-0 bg-gray-50 dark:bg-gray-700">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={selectedStaffIds.size === staff.length && staff.length > 0}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                />
                                <span>Select All</span>
                            </label>
                        </div>
                        {staff.map(member => (
                            <label key={member.id} className="flex items-center space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedStaffIds.has(member.id)}
                                    onChange={() => handleStaffSelection(member.id)}
                                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                />
                                <span>{member.name} <span className="text-xs text-gray-500">({member.role})</span></span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md">Generate Transactions</button>
                </div>
            </form>
        </Modal>
    );
};

export default BulkStaffExpenseModal;