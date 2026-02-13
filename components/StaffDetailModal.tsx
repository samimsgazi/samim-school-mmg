
import React, { useState, useEffect, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Staff, TransactionType, ExpenseCategory, IncomeCategory, PerformanceReview, LeaveRecord } from '../types';
import Modal from './Modal';
import AttendanceCalendar from './AttendanceCalendar';

const DetailItem: React.FC<{ label: string; value?: string | number }> = ({ label, value }) => (
    <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium">{value || '-'}</p>
    </div>
);

const PersonalDetailsTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Staff ID" value={staffMember.id} />
            <DetailItem label="Full Name" value={staffMember.name} />
            <DetailItem label="Role" value={staffMember.role} />
            {staffMember.subject && <DetailItem label="Subject" value={staffMember.subject} />}
            <DetailItem label="Joining Date" value={new Date(staffMember.joiningDate).toLocaleDateString()} />
            <DetailItem label="Salary" value={staffMember.monthlySalary ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(staffMember.monthlySalary) : '-'} />
            <DetailItem label="Mobile" value={staffMember.mobileNumber} />
            <DetailItem label="Address" value={staffMember.address} />
        </div>
        <div>
            <h4 className="font-semibold mb-2">Identity Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Aadhaar Name" value={staffMember.identity.aadhaarName} />
                <DetailItem label="Aadhaar No." value={staffMember.identity.aadhaarNumber} />
                <DetailItem label="Aadhaar Mobile" value={staffMember.identity.aadhaarMobile} />
                <DetailItem label="Voter ID" value={staffMember.identity.voterId} />
                <DetailItem label="PAN Number" value={staffMember.identity.panNumber} />
            </div>
        </div>
        <div>
            <h4 className="font-semibold mb-2">Bank Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Account No." value={staffMember.bankDetails.accountNumber} />
                <DetailItem label="IFSC Code" value={staffMember.bankDetails.ifscCode} />
            </div>
        </div>
    </div>
);

const TransactionHistoryTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const { transactions } = useSchoolData();
    const staffTransactions = transactions.filter(t => t.staffId === staffMember.id);
    return staffTransactions.length > 0 ? (
        <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Type</th><th className="px-6 py-3">Category</th><th className="px-6 py-3">Description</th><th className="px-6 py-3 text-right">Amount</th></tr></thead>
            <tbody>{staffTransactions.map(t => {
                const isAdvance = t.category === ExpenseCategory.SALARY_ADVANCE;
                const isRepayment = t.category === IncomeCategory.ADVANCE_REPAYMENT;
                let rowClass = "border-b dark:border-gray-700";
                if (isAdvance) rowClass += " bg-yellow-50 dark:bg-yellow-900/50";
                if (isRepayment) rowClass += " bg-green-50 dark:bg-green-900/50";
                return (<tr key={t.id} className={rowClass}><td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td><td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${t.type === TransactionType.INCOME ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{t.type}</span></td><td className="px-6 py-4">{t.category}</td><td className="px-6 py-4">{t.description}</td><td className={`px-6 py-4 text-right font-semibold ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}</td></tr>);
            })}</tbody>
        </table>
    ) : <p>No transaction history.</p>;
};

const PerformanceReviewsTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const { addPerformanceReview } = useSchoolData();
    const [formState, setFormState] = useState({ reviewer: '', rating: '5', comments: ''});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newReview: Omit<PerformanceReview, 'id'> = { date: new Date().toISOString().split('T')[0], reviewer: formState.reviewer, rating: parseInt(formState.rating), comments: formState.comments };
        addPerformanceReview(staffMember.id, newReview);
        setFormState({ reviewer: '', rating: '5', comments: ''});
    };
    
    return (<div className="space-y-4"><form onSubmit={handleSubmit} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-3"><input name="reviewer" value={formState.reviewer} onChange={e => setFormState(p=>({...p, reviewer: e.target.value}))} placeholder="Reviewer Name" required className="w-full p-2 border rounded"/><div><label className="text-sm">Rating: {formState.rating}</label><input name="rating" type="range" min="1" max="5" value={formState.rating} onChange={e => setFormState(p=>({...p, rating: e.target.value}))} className="w-full"/></div><textarea name="comments" value={formState.comments} onChange={e => setFormState(p=>({...p, comments: e.target.value}))} placeholder="Comments" required className="w-full p-2 border rounded"></textarea><button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md w-full">Add Review</button></form>{staffMember.performanceReviews.length > 0 ? <div className="space-y-3">{staffMember.performanceReviews.map(r => <div key={r.id} className="p-3 border rounded-lg dark:border-gray-600"><div className="flex justify-between"><span className="font-semibold">{r.reviewer}</span><span className="text-sm text-gray-500">{new Date(r.date).toLocaleDateString()}</span></div><p className="text-yellow-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p><p className="text-sm">{r.comments}</p></div>)}</div> : <p>No performance reviews.</p>}</div>);
};

const LeaveTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const { addStaffLeaveRecord } = useSchoolData();
    const [formState, setFormState] = useState({
        leaveType: 'Casual' as LeaveRecord['leaveType'],
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        reason: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormState(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (new Date(formState.endDate) < new Date(formState.startDate)) {
            alert("End date cannot be before start date.");
            return;
        }
        addStaffLeaveRecord(staffMember.id, { ...formState, status: 'Pending' });
        setFormState({
            leaveType: 'Casual',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            reason: ''
        });
    };
    
    const getStatusColor = (status: LeaveRecord['status']) => ({
        'Approved': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        'Rejected': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    }[status]);

    return (
        <div className="space-y-6">
            <div>
                <h4 className="text-lg font-semibold mb-2">Apply for Leave</h4>
                <form onSubmit={handleSubmit} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div><label className="text-xs">Leave Type</label><select name="leaveType" value={formState.leaveType} onChange={handleInputChange} className="w-full p-2 border rounded"><option>Casual</option><option>Sick</option><option>Earned</option><option>Unpaid</option></select></div>
                        <div><label className="text-xs">Start Date</label><input type="date" name="startDate" value={formState.startDate} onChange={handleInputChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="text-xs">End Date</label><input type="date" name="endDate" value={formState.endDate} onChange={handleInputChange} className="w-full p-2 border rounded" /></div>
                    </div>
                    <div><label className="text-xs">Reason</label><textarea name="reason" value={formState.reason} onChange={handleInputChange} placeholder="Reason for leave" required className="w-full p-2 border rounded"></textarea></div>
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md w-full">Submit Application</button>
                </form>
            </div>
             <div>
                <h4 className="text-lg font-semibold mb-2">Leave History</h4>
                {staffMember.leaveRecords.length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {staffMember.leaveRecords.map(rec => (
                            <div key={rec.id} className="p-3 border rounded-lg dark:border-gray-600">
                                <div className="flex justify-between items-center">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(rec.status)}`}>{rec.status}</span>
                                    <span className="text-xs text-gray-500">{rec.leaveType} Leave: {new Date(rec.startDate).toLocaleDateString()} to {new Date(rec.endDate).toLocaleDateString()}</span>
                                </div>
                                <p className="mt-1 text-sm">{rec.reason}</p>
                            </div>
                        ))}
                    </div>
                ) : <p>No leave records found.</p>}
            </div>
        </div>
    );
};

const PayrollHistoryTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const { payrollRuns } = useSchoolData();

    const history = useMemo(() => {
        return payrollRuns
            .filter(run => run.status === 'Finalized')
            .map(run => ({
                run,
                item: run.items.find(item => item.staffId === staffMember.id)
            }))
            .filter(data => data.item) // Keep only runs where this staff member was paid
            .sort((a, b) => new Date(b.run.finalizedAt!).getTime() - new Date(a.run.finalizedAt!).getTime());
    }, [payrollRuns, staffMember.id]);

    if (history.length === 0) {
        return <p>No payroll history found for this staff member.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Payroll Month</th>
                        <th scope="col" className="px-6 py-3">Gross Salary</th>
                        <th scope="col" className="px-6 py-3">Deductions</th>
                        <th scope="col" className="px-6 py-3">Adjustments</th>
                        <th scope="col" className="px-6 py-3 text-right">Net Paid</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map(({ run, item }) => {
                        if (!item) return null; // Should not happen due to filter
                        const totalAdjustments = item.adjustments.reduce((sum, adj) => sum + (adj.type === 'Bonus' ? adj.amount : -adj.amount), 0);
                        return (
                            <tr key={run.id} className="border-b dark:border-gray-700">
                                <td className="px-6 py-4 font-medium">{new Date(run.year, run.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</td>
                                <td className="px-6 py-4">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.grossSalary)}</td>
                                <td className="px-6 py-4 text-red-500">-{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.advanceDeduction)}</td>
                                <td className={`px-6 py-4 ${totalAdjustments >= 0 ? 'text-green-500' : 'text-red-500'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalAdjustments)}</td>
                                <td className="px-6 py-4 text-right font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.netPayable)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

const StaffDetailModal: React.FC<{ isOpen: boolean; onClose: () => void; staffMember: Staff | null }> = ({ isOpen, onClose, staffMember }) => {
  const { holidays } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'details' | 'transactions' | 'performance' | 'attendance' | 'leave' | 'payroll_history'>('details');
  
  useEffect(() => {
      if(isOpen) {
          setActiveTab('details');
      }
  }, [isOpen]);

  if (!staffMember) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Details for ${staffMember.name}`}>
        <div className="border-b border-gray-200 dark:border-gray-700"><nav className="-mb-px flex space-x-4 overflow-x-auto">
            <button onClick={()=>setActiveTab('details')} className={`${activeTab === 'details' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Personal Details</button>
            <button onClick={()=>setActiveTab('transactions')} className={`${activeTab === 'transactions' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Transactions</button>
            <button onClick={()=>setActiveTab('payroll_history')} className={`${activeTab === 'payroll_history' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Payroll History</button>
            <button onClick={()=>setActiveTab('performance')} className={`${activeTab === 'performance' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Performance</button>
            <button onClick={()=>setActiveTab('attendance')} className={`${activeTab === 'attendance' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Attendance</button>
            <button onClick={()=>setActiveTab('leave')} className={`${activeTab === 'leave' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Leave</button>
        </nav></div>
        <div className="pt-4">
            {activeTab === 'details' && <PersonalDetailsTab staffMember={staffMember} />}
            {activeTab === 'transactions' && <TransactionHistoryTab staffMember={staffMember} />}
            {activeTab === 'payroll_history' && <PayrollHistoryTab staffMember={staffMember} />}
            {activeTab === 'performance' && <PerformanceReviewsTab staffMember={staffMember} />}
            {activeTab === 'attendance' && <AttendanceCalendar records={staffMember.attendance} holidays={holidays} />}
            {activeTab === 'leave' && <LeaveTab staffMember={staffMember} />}
        </div>
    </Modal>
  );
};

export default StaffDetailModal;
