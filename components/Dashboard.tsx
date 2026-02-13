
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSchoolData } from '../hooks/useSchoolData';
import { StudentsIcon, MoneyIcon, StaffIcon, LibraryIcon } from './icons';
import { Transaction, TransactionType, IncomeCategory } from '../types';
import { ViewType } from '../App';

const Card: React.FC<{ title: string; value: string | number; icon: React.ReactElement; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 flex items-center space-x-4">
    <div className={`rounded-full p-3 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);

const RecentTransactions: React.FC<{transactions: Transaction[]}> = ({ transactions }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 col-span-1 lg:col-span-2">
            <h3 className="text-xl font-bold mb-4">Recent Transactions</h3>
            <div className="space-y-4">
                {transactions.slice(0, 5).map(t => (
                    <div key={t.id} className="flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{t.studentName || t.payerOrPayeeName}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t.category} - {t.description}</p>
                        </div>
                        <div className="text-right">
                            <p className={`font-bold ${t.type === TransactionType.INCOME ? 'text-green-500' : 'text-red-500'}`}>
                                {t.type === TransactionType.INCOME ? '+' : '-'}
                                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}
                            </p>
                            <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ActionCenter: React.FC<{setCurrentView: (view: ViewType) => void}> = ({ setCurrentView }) => {
    const { students, staff, transactions, activeStudents } = useSchoolData();

    const pendingStudentLeaves = useMemo(() => students.reduce((sum, s) => sum + s.leaveRecords.filter(lr => lr.status === 'Pending').length, 0), [students]);
    const pendingStaffLeaves = useMemo(() => staff.reduce((sum, s) => sum + s.leaveRecords.filter(lr => lr.status === 'Pending').length, 0), [staff]);
    
    const overdueFeesCount = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const paidStudentIds = new Set(transactions
            .filter(t => t.type === TransactionType.INCOME && t.category === IncomeCategory.STUDENT_FEE && new Date(t.date).getFullYear() === currentYear && new Date(t.date).getMonth() === currentMonth)
            .map(t => t.studentId)
        );
        return activeStudents.filter(s => !paidStudentIds.has(s.id)).length;
    }, [transactions, activeStudents]);
    
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 col-span-1 lg:col-span-2">
            <h3 className="text-xl font-bold mb-4">Action Center</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <button onClick={() => setCurrentView('Attendance')} className="p-4 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg text-left hover:ring-2 ring-yellow-500">
                    <p className="font-bold text-yellow-800 dark:text-yellow-200">Pending Student Leaves</p>
                    <p className="text-3xl font-bold text-yellow-700 dark:text-yellow-300">{pendingStudentLeaves}</p>
                </button>
                 <button onClick={() => setCurrentView('Staff')} className="p-4 bg-orange-100 dark:bg-orange-900/50 rounded-lg text-left hover:ring-2 ring-orange-500">
                    <p className="font-bold text-orange-800 dark:text-orange-200">Pending Staff Leaves</p>
                    <p className="text-3xl font-bold text-orange-700 dark:text-orange-300">{pendingStaffLeaves}</p>
                </button>
                 <button onClick={() => setCurrentView('Fees')} className="p-4 bg-red-100 dark:bg-red-900/50 rounded-lg text-left hover:ring-2 ring-red-500">
                    <p className="font-bold text-red-800 dark:text-red-200">Overdue Student Fees</p>
                    <p className="text-3xl font-bold text-red-700 dark:text-red-300">{overdueFeesCount}</p>
                </button>
            </div>
        </div>
    );
};


const Dashboard: React.FC<{setCurrentView: (view: ViewType) => void}> = ({ setCurrentView }) => {
  const { activeStudents, activeStaff, transactions, totalIncome, totalExpenses, netBalance, incomeByCategory, expensesByCategory, books } = useSchoolData();

  const INCOME_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#3B82F6', '#6366F1'];
  const EXPENSE_COLORS = ['#EF4444', '#F97316', '#8B5CF6', '#EC4899', '#D946EF'];

  return (
    <div className="space-y-8">
      {/* This h1 is now handled by the Header component */}
      {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Dashboard</h1> */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Total Students" value={activeStudents.length} icon={<StudentsIcon />} color="bg-indigo-100 dark:bg-indigo-900" />
        <Card title="Total Staff" value={activeStaff.length} icon={<StaffIcon />} color="bg-sky-100 dark:bg-sky-900" />
        <Card title="Total Books" value={books.length} icon={<LibraryIcon />} color="bg-purple-100 dark:bg-purple-900" />
        <Card title="Net Balance" value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(netBalance)} icon={<MoneyIcon />} color="bg-blue-100 dark:bg-blue-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActionCenter setCurrentView={setCurrentView} />
        <RecentTransactions transactions={transactions} />
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4">Income by Category</h3>
          <div style={{ width: '100%', height: 300 }}>
             <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={incomeByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {incomeByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={INCOME_COLORS[index % INCOME_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)} />
                  <Legend />
                </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4">Expenses by Category</h3>
          <div style={{ width: '100%', height: 300 }}>
             <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)} />
                  <Legend />
                </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 col-span-1 lg:col-span-2">
            <h3 className="text-xl font-bold">Financial Summary</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                    <p className="text-lg text-gray-500 dark:text-gray-400">Total Income</p>
                    <p className="text-3xl font-bold text-green-500">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalIncome)}</p>
                </div>
                 <div>
                    <p className="text-lg text-gray-500 dark:text-gray-400">Total Expenses</p>
                    <p className="text-3xl font-bold text-red-500">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalExpenses)}</p>
                </div>
                 <div>
                    <p className="text-lg text-gray-500 dark:text-gray-400">Net Balance</p>
                    <p className={`text-3xl font-bold ${netBalance >= 0 ? 'text-blue-500' : 'text-yellow-500'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(netBalance)}</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
