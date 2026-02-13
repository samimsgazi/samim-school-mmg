
import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { TransactionType, IncomeCategory, ExpenseCategory, Transaction, Student, FeeStructure } from '../types';
import PaymentGatewayModal from './PaymentGatewayModal';
import FeeStructureModal from './FeeStructureModal';

const AddTransactionForm: React.FC<{onAdd: () => void}> = ({ onAdd }) => {
    const { activeStudents, activeStaff, activeCommittee, addTransaction } = useSchoolData();
    const [type, setType] = useState<TransactionType>(TransactionType.INCOME);
    const [category, setCategory] = useState<IncomeCategory | ExpenseCategory>(IncomeCategory.STUDENT_FEE);
    
    const [formData, setFormData] = useState({
        studentId: '', staffId: '', committeeMemberId: '', amount: '',
        date: new Date().toISOString().split('T')[0], description: '', payerOrPayeeName: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };
    
    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newType = e.target.value as TransactionType;
        setType(newType);
        const newCategory = newType === TransactionType.INCOME ? IncomeCategory.STUDENT_FEE : ExpenseCategory.TEACHER_SALARY;
        setCategory(newCategory);
        setFormData(prev => ({ ...prev, studentId: '', staffId: '', committeeMemberId: '', payerOrPayeeName: '' }));
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCategory = e.target.value as IncomeCategory | ExpenseCategory;
        setCategory(newCategory);
        setFormData(prev => ({ ...prev, studentId: '', staffId: '', committeeMemberId: '', payerOrPayeeName: '' }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let finalPayerOrPayeeName = formData.payerOrPayeeName;
        let studentId, staffId, committeeMemberId;

        if (category === IncomeCategory.STUDENT_FEE) {
            const student = activeStudents.find(s => s.id === formData.studentId);
            finalPayerOrPayeeName = student?.parent.name || 'N/A';
            studentId = formData.studentId;
        } else if (category === IncomeCategory.STAFF || Object.values(ExpenseCategory).includes(category as ExpenseCategory)) {
            const staffMember = activeStaff.find(s => s.id === formData.staffId);
            finalPayerOrPayeeName = staffMember?.name || 'N/A';
            staffId = formData.staffId;
        } else if (category === IncomeCategory.COMMITTEE) {
            const member = activeCommittee.find(c => c.id === formData.committeeMemberId);
            finalPayerOrPayeeName = member?.name || 'N/A';
            committeeMemberId = formData.committeeMemberId;
        }

        const newTransaction: Omit<Transaction, 'id' | 'studentName' | 'staffName' | 'committeeMemberName'> = {
            type, category, amount: parseFloat(formData.amount), date: formData.date, description: formData.description,
            studentId, staffId, committeeMemberId, payerOrPayeeName: finalPayerOrPayeeName,
        };
        addTransaction(newTransaction);
        onAdd();
    };

    const categories = type === TransactionType.INCOME ? Object.values(IncomeCategory) : Object.values(ExpenseCategory);

    const renderEntitySelector = () => {
        if (category === IncomeCategory.STUDENT_FEE) return <select name="studentId" value={formData.studentId} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">Select Student</option>{activeStudents.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}</select>
        if (category === IncomeCategory.STAFF || Object.values(ExpenseCategory).includes(category as ExpenseCategory)) return <select name="staffId" value={formData.staffId} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">Select Staff</option>{activeStaff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        if (category === IncomeCategory.COMMITTEE) return <select name="committeeMemberId" value={formData.committeeMemberId} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">Select Member</option>{activeCommittee.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        return <input type="text" name="payerOrPayeeName" value={formData.payerOrPayeeName} onChange={handleInputChange} required placeholder={type === TransactionType.INCOME ? "Payer Name" : "Payee Name"} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
    }

    return (
        <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
            <h3 className="text-xl font-bold">Record a Manual Transaction</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium mb-1">Type</label><select name="type" value={type} onChange={handleTypeChange} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">{Object.values(TransactionType).map(tt => <option key={tt} value={tt}>{tt}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Category</label><select name="category" value={category} onChange={handleCategoryChange} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Associated Person/Entity</label>{renderEntitySelector()}</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium mb-1">Amount (INR)</label><input type="number" name="amount" value={formData.amount} onChange={handleInputChange} required placeholder="Amount" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                <div><label className="block text-sm font-medium mb-1">Date</label><input type="date" name="date" value={formData.date} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                <div><label className="block text-sm font-medium mb-1">Description</label><input type="text" name="description" value={formData.description} onChange={handleInputChange} required placeholder="e.g., July Tuition Fee" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
            </div>
            <div className="flex justify-end"><button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">Add Transaction</button></div>
        </form>
    );
}

const Fees: React.FC = () => {
    const { transactions, activeStudents, activeStaff, activeCommittee, feeStructures, students } = useSchoolData();
    const [paymentModalStudent, setPaymentModalStudent] = useState<Student | null>(null);
    const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
    const [structureToEdit, setStructureToEdit] = useState<FeeStructure | null>(null);

    const [filters, setFilters] = useState({
        startDate: '', endDate: '', type: '', category: '', person: '', searchTerm: ''
    });
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const studentFeeStatus = useMemo(() => {
        const statusMap = new Map<string, { paid: boolean; lastPaymentDate?: string }>();
        transactions
            .filter(t => t.studentId && t.type === TransactionType.INCOME && t.category === IncomeCategory.STUDENT_FEE)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .forEach(t => {
                const isCurrentMonth = new Date(t.date).getFullYear() === currentYear && new Date(t.date).getMonth() === currentMonth;
                if (t.studentId && !statusMap.has(t.studentId) && isCurrentMonth) {
                    statusMap.set(t.studentId, { paid: true, lastPaymentDate: t.date });
                }
            });
        return statusMap;
    }, [transactions, currentYear, currentMonth]);

    const openStructureModal = (structure: FeeStructure | null) => {
        setStructureToEdit(structure);
        setIsStructureModalOpen(true);
    };

    const studentsPerStructure = useMemo(() => {
        const count = new Map<string, number>();
        students.forEach(s => {
            if (s.feeStructureId) {
                count.set(s.feeStructureId, (count.get(s.feeStructureId) || 0) + 1);
            }
        });
        return count;
    }, [students]);


    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const resetFilters = () => setFilters({ startDate: '', endDate: '', type: '', category: '', person: '', searchTerm: '' });

    const filteredTransactions = useMemo(() =>
        transactions.filter(t => {
            const transactionDate = new Date(t.date);
            const startDate = filters.startDate ? new Date(filters.startDate) : null;
            const endDate = filters.endDate ? new Date(filters.endDate) : null;

            if (startDate && transactionDate < startDate) return false;
            if (endDate && transactionDate > endDate) return false;
            if (filters.type && t.type !== filters.type) return false;
            if (filters.category && t.category !== filters.category) return false;
            
            if (filters.person) {
                const [personType, personId] = filters.person.split('-');
                if (personType === 'student' && t.studentId !== personId) return false;
                if (personType === 'staff' && t.staffId !== personId) return false;
                if (personType === 'committee' && t.committeeMemberId !== personId) return false;
            }

            const searchTerm = filters.searchTerm.toLowerCase();
            if (searchTerm && !(
                (t.payerOrPayeeName && t.payerOrPayeeName.toLowerCase().includes(searchTerm)) ||
                (t.studentName && t.studentName.toLowerCase().includes(searchTerm)) ||
                (t.staffName && t.staffName.toLowerCase().includes(searchTerm)) ||
                (t.committeeMemberName && t.committeeMemberName.toLowerCase().includes(searchTerm)) ||
                (t.description && t.description.toLowerCase().includes(searchTerm))
            )) return false;

            return true;
        }), [transactions, filters]
    );

    const getPayerPayeeName = (t: Transaction) => t.studentName || t.staffName || t.committeeMemberName || t.payerOrPayeeName;

    return (
        <div className="space-y-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Financial Management</h1>
            
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Student Fee Status ({new Date().toLocaleString('default', { month: 'long', year: 'numeric' })})</h3>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-3">Student Name</th>
                                <th scope="col" className="px-6 py-3">Class</th>
                                <th scope="col" className="px-6 py-3">Fee Status</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeStudents.map(student => {
                                const feeStatus = studentFeeStatus.get(student.id) || { paid: false };
                                return (
                                    <tr key={student.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 font-medium">{student.name}</td>
                                        <td className="px-6 py-4">{student.class}</td>
                                        <td className="px-6 py-4">
                                            <span 
                                                className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                    feeStatus.paid
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                }`}
                                                title={feeStatus.paid ? `Last paid on: ${new Date(feeStatus.lastPaymentDate!).toLocaleDateString()}` : 'No payment recorded this month'}
                                            >
                                                {feeStatus.paid ? 'Paid' : 'Due'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {!feeStatus.paid ? (
                                                <button 
                                                    onClick={() => setPaymentModalStudent(student)} 
                                                    className="px-3 py-1 text-xs font-semibold text-white bg-green-500 rounded-md shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                                >
                                                    Pay Now
                                                </button>
                                            ) : (
                                                <span className="text-sm text-gray-400">-</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Fee Structures</h3>
                    <button onClick={() => openStructureModal(null)} className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">
                        Add New Structure
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">Total Amount</th>
                                <th scope="col" className="px-6 py-3">Students Assigned</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {feeStructures.map(fs => (
                                <tr key={fs.id} className="border-b dark:border-gray-700">
                                    <td className="px-6 py-4 font-medium">{fs.name}</td>
                                    <td className="px-6 py-4">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(fs.totalAmount)}</td>
                                    <td className="px-6 py-4">{studentsPerStructure.get(fs.id) || 0}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => openStructureModal(fs)} className="text-indigo-600 hover:underline">Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <AddTransactionForm onAdd={() => {}}/>
            
            <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                    <h3 className="text-xl font-bold">Filter Transactions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
                        <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
                        <select name="type" value={filters.type} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">All Types</option>{Object.values(TransactionType).map(t => <option key={t} value={t}>{t}</option>)}</select>
                        <select name="category" value={filters.category} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">All Categories</option>{filters.type === TransactionType.INCOME ? Object.values(IncomeCategory).map(c=><option key={c} value={c}>{c}</option>) : filters.type === TransactionType.EXPENSE ? Object.values(ExpenseCategory).map(c=><option key={c} value={c}>{c}</option>) : [...Object.values(IncomeCategory), ...Object.values(ExpenseCategory)].map(c=><option key={c} value={c}>{c}</option>)}</select>
                        <select name="person" value={filters.person} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600 col-span-1 lg:col-span-2"><option value="">All People</option><optgroup label="Students">{activeStudents.map(s => <option key={`student-${s.id}`} value={`student-${s.id}`}>{s.name}</option>)}</optgroup><optgroup label="Staff">{activeStaff.map(s => <option key={`staff-${s.id}`} value={`staff-${s.id}`}>{s.name}</option>)}</optgroup><optgroup label="Committee">{activeCommittee.map(c => <option key={`committee-${c.id}`} value={`committee-${c.id}`}>{c.name}</option>)}</optgroup></select>
                        <input type="text" name="searchTerm" placeholder="Search description/payer..." value={filters.searchTerm} onChange={handleFilterChange} className="p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
                        <button onClick={resetFilters} className="px-4 py-2 bg-gray-500 text-white rounded-lg shadow hover:bg-gray-600 transition">Reset</button>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                     <h2 className="text-2xl font-bold p-6">Transaction History ({filteredTransactions.length})</h2>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Date</th><th scope="col" className="px-6 py-3">Type</th><th scope="col" className="px-6 py-3">Category</th>
                                    <th scope="col" className="px-6 py-3">Name</th><th scope="col" className="px-6 py-3">Description</th><th scope="col" className="px-6 py-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.map(t => (
                                    <tr key={t.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${t.type === TransactionType.INCOME ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}`}>{t.type}</span></td>
                                        <td className="px-6 py-4">{t.category}</td><td className="px-6 py-4 font-medium">{getPayerPayeeName(t)}</td><td className="px-6 py-4">{t.description}</td>
                                        <td className={`px-6 py-4 text-right font-semibold ${t.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <PaymentGatewayModal 
                isOpen={!!paymentModalStudent}
                onClose={() => setPaymentModalStudent(null)}
                student={paymentModalStudent}
            />
            <FeeStructureModal
                isOpen={isStructureModalOpen}
                onClose={() => setIsStructureModalOpen(false)}
                structureToEdit={structureToEdit}
            />
        </div>
    );
};

export default Fees;
