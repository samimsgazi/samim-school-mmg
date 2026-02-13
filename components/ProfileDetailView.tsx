
import React, { useState, useMemo, useRef } from 'react';
import { Student, Staff, CommitteeMember, TransactionType, AcademicRecord, PerformanceReview, LeaveRecord, StudentLeaveRecord } from '../types';
import { useSchoolData } from '../hooks/useSchoolData';
import AttendanceCalendar from './AttendanceCalendar';
import { GoogleGenAI } from "@google/genai";

interface ProfileDetailViewProps {
    person: Student | Staff | CommitteeMember;
    type: 'Student' | 'Staff' | 'Committee';
}

// Reusable components from detail modals
const DetailItem: React.FC<{ label: string; value?: string | number }> = ({ label, value }) => (
    <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium">{value || '-'}</p>
    </div>
);

const TransactionHistoryTab: React.FC<{ person: Student | Staff | CommitteeMember, type: 'Student' | 'Staff' | 'Committee' }> = ({ person, type }) => {
    const { transactions } = useSchoolData();
    const personTransactions = transactions.filter(t => 
        (type === 'Student' && t.studentId === person.id) || 
        (type === 'Staff' && t.staffId === person.id) ||
        (type === 'Committee' && t.committeeMemberId === person.id)
    );

    return personTransactions.length > 0 ? (
        <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Type</th><th className="px-6 py-3">Category</th><th className="px-6 py-3">Description</th><th className="px-6 py-3 text-right">Amount</th></tr></thead><tbody>
        {personTransactions.map((t) => (<tr key={t.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"><td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td><td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${t.type === TransactionType.INCOME ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{t.type}</span></td><td className="px-6 py-4">{t.category}</td><td className="px-6 py-4">{t.description}</td><td className={`px-6 py-4 text-right font-semibold ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}</td></tr>))}
        </tbody></table></div>
    ) : <p>No transaction history found.</p>;
};

const ProfileDetailView: React.FC<ProfileDetailViewProps> = ({ person, type }) => {
    const { holidays } = useSchoolData();
    const [activeTab, setActiveTab] = useState('details');

    const renderTabs = () => {
        switch (type) {
            case 'Student':
                return (
                    <>
                        <button onClick={() => setActiveTab('academics')} className={`${activeTab === 'academics' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Academics</button>
                        <button onClick={() => setActiveTab('leave_student')} className={`${activeTab === 'leave_student' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Leave</button>
                    </>
                );
            case 'Staff':
                return (
                    <>
                        <button onClick={() => setActiveTab('performance')} className={`${activeTab === 'performance' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Performance</button>
                        <button onClick={() => setActiveTab('leave_staff')} className={`${activeTab === 'leave_staff' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Leave</button>
                        <button onClick={() => setActiveTab('payroll_history')} className={`${activeTab === 'payroll_history' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Payroll History</button>
                    </>
                );
            default:
                return null;
        }
    };
    
    const renderContent = () => {
        switch (activeTab) {
            case 'details': return <PersonalDetailsTab person={person} type={type} />;
            case 'transactions': return <TransactionHistoryTab person={person} type={type} />;
            case 'attendance': return <AttendanceCalendar records={(person as Student | Staff).attendance || []} holidays={holidays} />;
            default:
                 if (type === 'Student') {
                    const student = person as Student;
                     switch (activeTab) {
                        case 'academics': return <AcademicRecordsTab student={student} />;
                        case 'leave_student': return <LeaveTabStudent student={student} />;
                        default: return null;
                    }
                }
                if (type === 'Staff') {
                    const staff = person as Staff;
                    switch (activeTab) {
                        case 'performance': return <PerformanceReviewsTab staffMember={staff} />;
                        case 'leave_staff': return <LeaveTabStaff staffMember={staff} />;
                        case 'payroll_history': return <PayrollHistoryTab staffMember={staff} />;
                        default: return null;
                    }
                }
                return null;
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-4">
            <div className="flex items-center space-x-4">
                <img className="h-24 w-24 rounded-full object-cover" src={person.photoUrl || `https://ui-avatars.com/api/?name=${person.name.replace(' ', '+')}&background=random`} alt={`${person.name}'s photo`} />
                <div>
                    <h2 className="text-2xl font-bold">{person.name} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">({person.id})</span></h2>
                    <p className="text-lg text-indigo-500">{(person as Student).class || (person as Staff).role || (person as CommitteeMember).position}</p>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${person.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'}`}>{person.status}</span>
                </div>
            </div>
            <div className="border-b border-gray-200 dark:border-gray-700"><nav className="-mb-px flex space-x-4 overflow-x-auto">
                <button onClick={() => setActiveTab('details')} className={`${activeTab === 'details' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Personal Details</button>
                <button onClick={() => setActiveTab('transactions')} className={`${activeTab === 'transactions' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Transactions</button>
                { type !== 'Committee' && <button onClick={() => setActiveTab('attendance')} className={`${activeTab === 'attendance' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Attendance</button>}
                {renderTabs()}
            </nav></div>
             <div className="pt-4">
                {renderContent()}
            </div>
        </div>
    );
};

// --- SUB-COMPONENTS FOR TABS ---

const PersonalDetailsTab: React.FC<{ person: Student | Staff | CommitteeMember, type: 'Student' | 'Staff' | 'Committee' }> = ({ person, type }) => {
    const student = type === 'Student' ? person as Student : null;
    const staff = type === 'Staff' ? person as Staff : null;
    const committee = type === 'Committee' ? person as CommitteeMember : null;
    
    return (
    <div className="space-y-4">
        {student && <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Admission Date" value={new Date(student.admissionDate).toLocaleDateString()} /><DetailItem label="Date of Birth" value={new Date(student.dateOfBirth).toLocaleDateString()} />
            <DetailItem label="Parent" value={`${student.parent.name} (${student.parent.relation})`} /><DetailItem label="Mobile" value={student.mobileNumber} /><DetailItem label="Address" value={student.address} />
        </div>}
        {staff && <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Joining Date" value={new Date(staff.joiningDate).toLocaleDateString()} /><DetailItem label="Salary" value={staff.monthlySalary ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(staff.monthlySalary) : '-'} />
            <DetailItem label="Mobile" value={staff.mobileNumber} /><DetailItem label="Address" value={staff.address} />
        </div>}
         {committee && <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Position" value={committee.position} />
            <DetailItem label="Mobile" value={committee.mobileNumber} /><DetailItem label="Address" value={committee.address} />
        </div>}
         <div><h4 className="font-semibold mb-2">Identity & Bank Details</h4><div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Aadhaar Name" value={person.identity.aadhaarName} /><DetailItem label="Aadhaar No." value={person.identity.aadhaarNumber} />
            <DetailItem label="Voter ID" value={person.identity.voterId} /><DetailItem label="PAN Number" value={person.identity.panNumber} />
            <DetailItem label="Account No." value={person.bankDetails?.accountNumber} /><DetailItem label="IFSC Code" value={person.bankDetails?.ifscCode} />
        </div></div>
    </div>
)};

const AcademicRecordsTab: React.FC<{ student: Student }> = ({ student }) => {
    const { exams, subjects } = useSchoolData();
    return (<div className="space-y-4"><p className="text-sm text-gray-500">All academic records are managed in the main 'Academics' section.</p>{student.academicRecords.length > 0 ? (<table className="w-full text-sm text-left"><thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th className="px-6 py-3">Exam</th><th className="px-6 py-3">Subject</th><th className="px-6 py-3">Score</th><th className="px-6 py-3">Percentage</th></tr></thead><tbody>{student.academicRecords.map(r => <tr key={r.id} className="border-b dark:border-gray-700"><td className="px-6 py-4">{exams.find(e => e.id === r.examId)?.name || 'N/A'}</td><td className="px-6 py-4">{subjects.find(s => s.id === r.subjectId)?.name || 'N/A'}</td><td className="px-6 py-4">{r.obtainedScore}/{r.maxScore}</td><td className="px-6 py-4">{((r.obtainedScore / r.maxScore) * 100).toFixed(2)}%</td></tr>)}</tbody></table>) : <p>No academic records found.</p>}</div>);
};

const PerformanceReviewsTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => (
    <div>{staffMember.performanceReviews.length > 0 ? <div className="space-y-3">{staffMember.performanceReviews.map(r => <div key={r.id} className="p-3 border rounded-lg dark:border-gray-600"><div className="flex justify-between"><span className="font-semibold">{r.reviewer}</span><span className="text-sm text-gray-500">{new Date(r.date).toLocaleDateString()}</span></div><p className="text-yellow-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p><p className="text-sm">{r.comments}</p></div>)}</div> : <p>No performance reviews.</p>}</div>
);

const LeaveTabStudent: React.FC<{ student: Student }> = ({ student }) => {
    const getStatusColor = (status: StudentLeaveRecord['status']) => ({ 'Approved': 'bg-green-100 text-green-800', 'Rejected': 'bg-red-100 text-red-800', 'Pending': 'bg-yellow-100 text-yellow-800'}[status]);
    return (<div><h4 className="text-lg font-semibold mb-2">Leave History</h4>{student.leaveRecords.length > 0 ? <div className="space-y-2">{student.leaveRecords.map(rec => (<div key={rec.id} className="p-3 border rounded-lg dark:border-gray-600"><div className="flex justify-between items-center"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(rec.status)}`}>{rec.status}</span><span className="text-xs text-gray-500">{new Date(rec.startDate).toLocaleDateString()} to {new Date(rec.endDate).toLocaleDateString()}</span></div><p className="mt-1 text-sm">{rec.reason}</p></div>))}</div> : <p>No leave records found.</p>}</div>);
};

const LeaveTabStaff: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const getStatusColor = (status: LeaveRecord['status']) => ({ 'Approved': 'bg-green-100 text-green-800', 'Rejected': 'bg-red-100 text-red-800', 'Pending': 'bg-yellow-100 text-yellow-800'}[status]);
    return (<div><h4 className="text-lg font-semibold mb-2">Leave History</h4>{staffMember.leaveRecords.length > 0 ? <div className="space-y-2">{staffMember.leaveRecords.map(rec => (<div key={rec.id} className="p-3 border rounded-lg dark:border-gray-600"><div className="flex justify-between items-center"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(rec.status)}`}>{rec.status}</span><span className="text-xs text-gray-500">{rec.leaveType}: {new Date(rec.startDate).toLocaleDateString()} to {new Date(rec.endDate).toLocaleDateString()}</span></div><p className="mt-1 text-sm">{rec.reason}</p></div>))}</div> : <p>No leave records found.</p>}</div>);
};

const PayrollHistoryTab: React.FC<{ staffMember: Staff }> = ({ staffMember }) => {
    const { payrollRuns } = useSchoolData();
    const history = useMemo(() => payrollRuns.filter(run => run.status === 'Finalized').map(run => ({ run, item: run.items.find(item => item.staffId === staffMember.id) })).filter(data => data.item).sort((a, b) => new Date(b.run.finalizedAt!).getTime() - new Date(a.run.finalizedAt!).getTime()), [payrollRuns, staffMember.id]);
    if (history.length === 0) return <p>No payroll history found.</p>;
    return (<div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th className="px-6 py-3">Month</th><th className="px-6 py-3">Gross</th><th className="px-6 py-3">Deductions</th><th className="px-6 py-3">Adjustments</th><th className="px-6 py-3 text-right">Net Paid</th></tr></thead><tbody>{history.map(({ run, item }) => { if (!item) return null; const totalAdjustments = item.adjustments.reduce((sum, adj) => sum + (adj.type === 'Bonus' ? adj.amount : -adj.amount), 0); return (<tr key={run.id} className="border-b dark:border-gray-700"><td className="px-6 py-4 font-medium">{new Date(run.year, run.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</td><td className="px-6 py-4">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.grossSalary)}</td><td className="px-6 py-4 text-red-500">-{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.advanceDeduction)}</td><td className={`px-6 py-4 ${totalAdjustments >= 0 ? 'text-green-500' : 'text-red-500'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalAdjustments)}</td><td className="px-6 py-4 text-right font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.netPayable)}</td></tr>);})}</tbody></table></div>);
};


export default ProfileDetailView;