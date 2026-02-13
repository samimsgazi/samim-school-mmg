
import React, { useState, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Staff, Transaction, TransactionType, IncomeCategory, ExpenseCategory } from '../types';
import Modal from './Modal';

interface StaffTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffMember: Staff | null;
}

const staffIncomeCategories = [IncomeCategory.STAFF, IncomeCategory.ADVANCE_REPAYMENT, IncomeCategory.OTHER];
const staffExpenseCategories = [
    ExpenseCategory.TEACHER_SALARY, 
    ExpenseCategory.SALARY_ADVANCE,
    ExpenseCategory.BONUS,
    ExpenseCategory.REIMBURSEMENT,
    ExpenseCategory.DEDUCTION,
    ExpenseCategory.OTHER
];

const StaffTransactionModal: React.FC<StaffTransactionModalProps> = ({ isOpen, onClose, staffMember }) => {
  const { addTransaction } = useSchoolData();
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState<IncomeCategory | ExpenseCategory>(ExpenseCategory.BONUS);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (isOpen) {
        // Reset form on open
        setType(TransactionType.EXPENSE);
        setCategory(ExpenseCategory.BONUS);
        setAmount('');
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
    }
  }, [isOpen]);

  if (!staffMember) return null;

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as TransactionType;
    setType(newType);
    setCategory(newType === TransactionType.INCOME ? staffIncomeCategories[0] : staffExpenseCategories[0]);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) {
        alert("Please fill all fields");
        return;
    }

    const newTransaction: Omit<Transaction, 'id'> = {
        type,
        category,
        amount: parseFloat(amount),
        date,
        description,
        staffId: staffMember.id,
        staffName: staffMember.name,
        payerOrPayeeName: staffMember.name,
    };

    addTransaction(newTransaction);
    onClose();
  };

  const categoryOptions = type === TransactionType.INCOME ? staffIncomeCategories : staffExpenseCategories;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`New Transaction for ${staffMember.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium mb-1">Transaction Type</label>
                <select value={type} onChange={handleTypeChange} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <option value={TransactionType.EXPENSE}>Expense</option>
                    <option value={TransactionType.INCOME}>Income</option>
                </select>
            </div>
             <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value as any)} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    {categoryOptions.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>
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
                placeholder="e.g., Performance Bonus, Travel Reimbursement"
                required
                className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            />
        </div>
        <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md">Add Transaction</button>
        </div>
      </form>
    </Modal>
  );
};

export default StaffTransactionModal;