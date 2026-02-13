
import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { type Staff, BankDetails, Identity, LeaveRecord, PayrollRun, PayrollItem } from '../types';
import Modal from './Modal';
import StaffDetailModal from './StaffDetailModal';
import StaffTransactionModal from './StaffTransactionModal';
import IdCardModal from './IdCardModal';
import UpdateStatusModal from './UpdateStatusModal';
import { ArchiveIcon } from './icons';
import SalaryAdvanceModal from './SalaryAdvanceModal';
import PayrollAdjustmentModal from './PayrollAdjustmentModal';

const staffRoles = ['Principal', 'Teacher', 'Accountant', 'Librarian', 'Administrative Staff', 'Support Staff', 'IT Technician'];
const subjects = [ 'Math', 'Science', 'English', 'History', 'Geography', 'Art', 'Music', 'Physical Education' ];
type Tab = 'list' | 'payroll' | 'leave';

const AddStaffForm: React.FC<{onClose: () => void}> = ({ onClose }) => {
    const { addStaff, addToast } = useSchoolData();
    const [formState, setFormState] = useState({ 
        name: '', role: '', subject: '', joiningDate: '', monthlySalary: '', mobileNumber: '', address: '',
        aadhaarName: '', aadhaarNumber: '', aadhaarMobile: '', voterId: '', panNumber: '',
        accountNumber: '', ifscCode: '', photoUrl: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(formState.joiningDate) > today) {
            addToast("error", "Joining date cannot be in the future.");
            return;
        }
        
        const identity: Identity = {
            aadhaarName: formState.aadhaarName, aadhaarNumber: formState.aadhaarNumber, aadhaarMobile: formState.aadhaarMobile,
            voterId: formState.voterId, panNumber: formState.panNumber
        };
        const bankDetails: BankDetails = { accountNumber: formState.accountNumber, ifscCode: formState.ifscCode };

        const newStaffData: Omit<Staff, 'id' | 'leaveRecords'> = {
            name: formState.name, role: formState.role, joiningDate: formState.joiningDate,
            monthlySalary: formState.monthlySalary ? parseFloat(formState.monthlySalary) : undefined,
            mobileNumber: formState.mobileNumber, address: formState.address,
            identity, bankDetails,
            ...(formState.role === 'Teacher' && { subject: formState.subject }),
            performanceReviews: [], attendance: [], photoUrl: formState.photoUrl,
            status: 'Active',
        };

        addStaff({ ...newStaffData, leaveRecords: [] });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xl font-bold">Add New Staff Member</h3>
            <div className="space-y-2 border-b dark:border-gray-700 pb-4">
                <h4 className="font-semibold">Personal & Role Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div><label className="text-xs">Staff Name <span className="text-red-500">*</span></label><input type="text" name="name" value={formState.name} onChange={handleInputChange} placeholder="Staff Name" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Role <span className="text-red-500">*</span></label><select name="role" value={formState.role} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="" disabled>Select Role</option>{staffRoles.map(role => <option key={role} value={role}>{role}</option>)}</select></div>
                        {formState.role === 'Teacher' && <div><label className="text-xs">Subject <span className="text-red-500">*</span></label><select name="subject" value={formState.subject} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="" disabled>Select Subject</option>{subjects.map(sub => <option key={sub} value={sub}>{sub}</option>)}</select></div>}
                        <div><label className="text-xs">Joining Date <span className="text-red-500">*</span></label><input type="date" name="joiningDate" value={formState.joiningDate} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Monthly Salary (INR)</label><input type="number" name="monthlySalary" value={formState.monthlySalary} onChange={handleInputChange} placeholder="Monthly Salary (INR)" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Mobile Number <span className="text-red-500">*</span></label><input type="text" name="mobileNumber" value={formState.mobileNumber} onChange={handleInputChange} placeholder="Mobile Number" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Address <span className="text-red-500">*</span></label><input type="text" name="address" value={formState.address} onChange={handleInputChange} placeholder="Address" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Photo URL</label><input type="text" name="photoUrl" value={formState.photoUrl} onChange={handleInputChange} placeholder="Photo URL" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                </div>
            </div>
                <div className="space-y-2 border-b dark:border-gray-700 pb-4">
                <h4 className="font-semibold">Identity Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div><label className="text-xs">Name as per Aadhaar <span className="text-red-500">*</span></label><input type="text" name="aadhaarName" placeholder="Name as per Aadhaar" value={formState.aadhaarName} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                    <div><label className="text-xs">Aadhaar Number <span className="text-red-500">*</span></label><input type="text" name="aadhaarNumber" placeholder="Aadhaar Number" value={formState.aadhaarNumber} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                    <div><label className="text-xs">Aadhaar Registered Mobile <span className="text-red-500">*</span></label><input type="text" name="aadhaarMobile" placeholder="Aadhaar Registered Mobile" value={formState.aadhaarMobile} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                    <div><label className="text-xs">Voter ID <span className="text-red-500">*</span></label><input type="text" name="voterId" placeholder="Voter ID" value={formState.voterId} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                    <div><label className="text-xs">PAN Number <span className="text-red-500">*</span></label><input type="text" name="panNumber" placeholder="PAN Number" value={formState.panNumber} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                </div>
            </div>
                <div className="space-y-2">
                <h4 className="font-semibold">Bank Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs">Bank Account Number <span className="text-red-500">*</span></label><input type="text" name="accountNumber" placeholder="Bank Account Number" value={formState.accountNumber} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                        <div><label className="text-xs">IFSC Code <span className="text-red-500">*</span></label><input type="text" name="ifscCode" placeholder="IFSC Code" value={formState.ifscCode} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded">Add Staff</button>
            </div>
        </form>
    );
};

const StaffListTab: React.FC<{
    onAddStaffClick: () => void;
    onViewHistoryClick: (staff: Staff) => void;
    onRecordTransactionClick: (staff: Staff) => void;
    onViewIdCardClick: (staff: Staff) => void;
    onArchiveClick: (staff: Staff) => void;
}> = ({ onAddStaffClick, onViewHistoryClick, onRecordTransactionClick, onViewIdCardClick, onArchiveClick }) => {
    const { staff } = useSchoolData();
    const [showInactive, setShowInactive] = useState(false);
    const filteredStaff = useMemo(() => staff.filter(s => showInactive || s.status === 'Active'), [staff, showInactive]);

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">All Staff Members ({filteredStaff.length})</h3>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center">
                            <input type="checkbox" checked={showInactive} onChange={() => setShowInactive(!showInactive)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                            <span className="ml-2 text-sm whitespace-nowrap">Show Inactive</span>
                        </label>
                        <button onClick={onAddStaffClick} className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">
                            Add Staff
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto mt-4"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th scope="col" className="px-6 py-3">Staff ID</th><th scope="col" className="px-6 py-3">Name</th><th scope="col" className="px-6 py-3">Role</th><th scope="col" className="px-6 py-3">Status</th><th scope="col" className="px-6 py-3">Joining Date</th><th scope="col" className="px-6 py-3">Actions</th></tr></thead><tbody>{filteredStaff.map(member => (<tr key={member.id} className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${member.status === 'Inactive' ? 'opacity-50' : ''}`}><td className="px-6 py-4 font-medium">{member.id}</td><td className="px-6 py-4 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline" onClick={() => onViewHistoryClick(member)}>{member.name}</td><td className="px-6 py-4">{member.role}{member.subject && ` (${member.subject})`}</td><td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${member.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'}`}>{member.status}</span></td><td className="px-6 py-4">{new Date(member.joiningDate).toLocaleDateString()}</td><td className="px-6 py-4 flex items-center gap-4"><button onClick={() => onRecordTransactionClick(member)} className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-md hover:bg-blue-600 transition">Record Transaction</button><button onClick={() => onViewIdCardClick(member)} title="View ID Card" className="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v10a1 1 0 00.883.993L5 19h10a1 1 0 00.993-.883L16 18V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4z" /></svg></button>{member.status === 'Active' && <button onClick={() => onArchiveClick(member)} title="Archive Staff"><ArchiveIcon /></button>}</td></tr>))}</tbody></table></div>
            </div>
        </div>
    )
}

const PayrollTab: React.FC<{ onSalaryAdvanceClick: () => void; }> = ({ onSalaryAdvanceClick }) => {
    const { payrollRuns, startPayrollRun, finalizePayrollRun, activeStaff } = useSchoolData();
    const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{ runId: string; item: PayrollItem } | null>(null);
    const [viewHistoryRun, setViewHistoryRun] = useState<PayrollRun | null>(null);
    const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const currentMonthName = today.toLocaleString('default', { month: 'long', year: 'numeric' });
    const currentRun = payrollRuns.find(r => r.year === currentYear && r.month === currentMonth);
    const history = payrollRuns.filter(r => r.status === 'Finalized').sort((a, b) => new Date(b.finalizedAt!).getTime() - new Date(a.finalizedAt!).getTime());
    const staffWithoutSalary = useMemo(() => activeStaff.filter(s => !s.monthlySalary || s.monthlySalary <= 0), [activeStaff]);

    const handleConfirmFinalize = () => {
        if (currentRun) {
            finalizePayrollRun(currentRun.id);
        }
        setShowFinalizeConfirm(false);
    };


    if (viewHistoryRun) {
        return (
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Payroll Details - {new Date(viewHistoryRun.year, viewHistoryRun.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                    <button onClick={() => setViewHistoryRun(null)} className="text-sm text-indigo-600 hover:underline">← Back to Payroll</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                    <div><span className="text-xs">Gross Pay</span><p className="font-bold">{new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR'}).format(viewHistoryRun.totalGross)}</p></div>
                    <div><span className="text-xs">Deductions</span><p className="font-bold">{new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR'}).format(viewHistoryRun.totalAdvanceDeductions)}</p></div>
                    <div><span className="text-xs">Adjustments</span><p className="font-bold">{new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR'}).format(viewHistoryRun.totalAdjustments)}</p></div>
                    <div><span className="text-xs">Net Pay</span><p className="font-bold">{new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR'}).format(viewHistoryRun.totalNetPayable)}</p></div>
                </div>
                <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">Staff</th><th className="px-6 py-3">Gross</th><th className="px-6 py-3">Adv. Ded.</th><th className="px-6 py-3">Adjust.</th><th className="px-6 py-3">Net</th></tr></thead><tbody>{viewHistoryRun.items.map(item => <tr key={item.staffId} className="border-b dark:border-gray-700"><td className="px-6 py-4">{item.staffName}</td><td className="px-6 py-4">{item.grossSalary}</td><td className="px-6 py-4">{item.advanceDeduction}</td><td className="px-6 py-4">{item.adjustments.reduce((s,a) => s + (a.type==='Bonus' ? a.amount : -a.amount), 0)}</td><td className="px-6 py-4 font-bold">{item.netPayable}</td></tr>)}</tbody></table></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="text-xl font-bold">Payroll Dashboard</h3>
                    <button onClick={onSalaryAdvanceClick} className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition text-sm">Give Salary Advance</button>
                </div>
                
                <div className="p-4 border dark:border-gray-700 rounded-lg">
                    <h4 className="font-semibold text-lg">Payroll for {currentMonthName}</h4>
                    {!currentRun && (
                        <div className="text-center p-4">
                            <p className="mb-4 text-gray-600 dark:text-gray-300">Payroll for the current month has not been started.</p>
                            {staffWithoutSalary.length > 0 && (
                                <div className="mb-4 text-left p-3 bg-yellow-50 dark:bg-yellow-900/50 border border-yellow-200 dark:border-yellow-700 rounded-md text-sm">
                                    <p className="font-bold text-yellow-800 dark:text-yellow-200">Pre-run Check:</p>
                                    <ul className="list-disc list-inside text-yellow-700 dark:text-yellow-300">
                                        {staffWithoutSalary.map(s => <li key={s.id}>{s.name} has no salary set.</li>)}
                                    </ul>
                                </div>
                            )}
                            <button onClick={startPayrollRun} className="px-6 py-3 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 transition font-semibold">Start Payroll Run</button>
                        </div>
                    )}
                     {currentRun?.status === 'Draft' && (
                        <div className="space-y-4 mt-2">
                            <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">Staff</th><th className="px-6 py-3">Gross</th><th className="px-6 py-3">Adv. Ded.</th><th className="px-6 py-3">Adjustments</th><th className="px-6 py-3">Net Payable</th><th className="px-6 py-3">Actions</th></tr></thead><tbody>{currentRun.items.map(item => <tr key={item.staffId} className="border-b dark:border-gray-700">
                                <td className="px-6 py-4">{item.staffName}{item.prorated && <span className="text-xs text-blue-500 ml-1">(Prorated)</span>}</td>
                                <td className="px-6 py-4">{new Intl.NumberFormat('en-IN').format(item.grossSalary)}</td>
                                <td className="px-6 py-4 text-red-500">-{new Intl.NumberFormat('en-IN').format(item.advanceDeduction)}</td>
                                <td className="px-6 py-4">{new Intl.NumberFormat('en-IN').format(item.adjustments.reduce((s,a) => s + (a.type==='Bonus' ? a.amount : -a.amount), 0))}</td>
                                <td className="px-6 py-4 font-bold">{new Intl.NumberFormat('en-IN').format(item.netPayable)}</td>
                                <td className="px-6 py-4"><button onClick={() => { setSelectedItem({ runId: currentRun.id, item }); setIsAdjustmentModalOpen(true); }} className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-600 rounded">Adjust</button></td>
                            </tr>)}</tbody></table></div>
                            <div className="p-4 mt-4 bg-indigo-50 dark:bg-indigo-900/50 rounded-lg flex justify-between items-center">
                                <span className="text-lg font-bold">Total Payout: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(currentRun.items.reduce((sum, item) => sum + item.netPayable, 0))}</span>
                                <button onClick={() => setShowFinalizeConfirm(true)} className="px-6 py-3 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 font-semibold">Finalize & Pay</button>
                            </div>
                        </div>
                    )}
                     {currentRun?.status === 'Finalized' && <div className="text-center p-4 bg-green-50 dark:bg-green-900/50 rounded-lg"><h4 className="font-bold text-green-700 dark:text-green-300">Payroll Complete</h4><p className="text-sm">Finalized on {new Date(currentRun.finalizedAt!).toLocaleString()}.</p></div>}
                </div>
            </div>

            {history.length > 0 && <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4"><h3 className="text-xl font-bold">Payroll History</h3><ul className="space-y-2">{history.map(run => <li key={run.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded flex justify-between items-center"><div><p className="font-semibold">{new Date(run.year, run.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</p><p className="text-xs text-gray-500">Finalized on {new Date(run.finalizedAt!).toLocaleDateString()}</p></div><button onClick={() => setViewHistoryRun(run)} className="text-sm text-indigo-600 hover:underline">View Details</button></li>)}</ul></div>}
            
             <PayrollAdjustmentModal isOpen={isAdjustmentModalOpen} onClose={() => setIsAdjustmentModalOpen(false)} payrollItemData={selectedItem} />
             {showFinalizeConfirm && currentRun && (
                <Modal isOpen={true} onClose={() => setShowFinalizeConfirm(false)} title="Confirm Payroll Finalization">
                    <div className="space-y-4">
                        <p>Are you sure you want to finalize the payroll for <span className="font-bold">{currentMonthName}</span>?</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">This will generate all financial transactions and lock the payroll run. This action cannot be undone.</p>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                            <span className="text-lg font-bold">Total Payout: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(currentRun.items.reduce((sum, item) => sum + item.netPayable, 0))}</span>
                        </div>
                        <div className="flex justify-end gap-2 pt-4">
                            <button onClick={() => setShowFinalizeConfirm(false)} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                            <button onClick={handleConfirmFinalize} className="px-4 py-2 bg-green-600 text-white rounded-md">Confirm & Finalize</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

const LeaveManagementTab: React.FC = () => {
    const { staff, updateStaffLeaveRecordStatus } = useSchoolData();

    const pendingLeaves = useMemo(() => {
        return staff.flatMap(s => s.leaveRecords.filter(lr => lr.status === 'Pending').map(lr => ({ ...lr, staffName: s.name, staffId: s.id })));
    }, [staff]);

    const processedLeaves = useMemo(() => {
        return staff.flatMap(s => s.leaveRecords.filter(lr => lr.status !== 'Pending').map(lr => ({ ...lr, staffName: s.name }))).sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    }, [staff]);

    const getStatusColor = (status: LeaveRecord['status']) => ({
        'Approved': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        'Rejected': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    }[status]);

    return (
        <div className="space-y-6">
             <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Pending Leave Requests ({pendingLeaves.length})</h3>
                {pendingLeaves.length > 0 ? (
                    <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">Staff</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Type</th><th className="px-6 py-3">Reason</th><th className="px-6 py-3">Actions</th></tr></thead><tbody>{pendingLeaves.map(lr => <tr key={lr.id} className="border-b dark:border-gray-700"><td className="px-6 py-4">{lr.staffName}</td><td className="px-6 py-4">{lr.startDate} to {lr.endDate}</td><td className="px-6 py-4">{lr.leaveType}</td><td className="px-6 py-4">{lr.reason}</td><td className="px-6 py-4 flex gap-2"><button onClick={() => updateStaffLeaveRecordStatus(lr.staffId, lr.id, 'Approved')} className="px-2 py-1 text-xs bg-green-500 text-white rounded">Approve</button><button onClick={() => updateStaffLeaveRecordStatus(lr.staffId, lr.id, 'Rejected')} className="px-2 py-1 text-xs bg-red-500 text-white rounded">Reject</button></td></tr>)}</tbody></table></div>
                ) : <p className="text-gray-500 dark:text-gray-300">No pending leave requests.</p>}
            </div>
             <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Leave History</h3>
                 <div className="overflow-x-auto max-h-96"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr><th className="px-6 py-3">Staff</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Type</th><th className="px-6 py-3">Status</th></tr></thead><tbody>{processedLeaves.map(lr => <tr key={lr.id} className="border-b dark:border-gray-700"><td className="px-6 py-4">{lr.staffName}</td><td className="px-6 py-4">{lr.startDate} to {lr.endDate}</td><td className="px-6 py-4">{lr.leaveType}</td><td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lr.status)}`}>{lr.status}</span></td></tr>)}</tbody></table></div>
            </div>
        </div>
    )
}

const Staff: React.FC = () => {
    const { updateStaffStatus } = useSchoolData();
    const [activeTab, setActiveTab] = useState<Tab>('list');
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedStaffHistory, setSelectedStaffHistory] = useState<Staff | null>(null);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [selectedStaffForTransaction, setSelectedStaffForTransaction] = useState<Staff | null>(null);
    const [isSalaryAdvanceModalOpen, setIsSalaryAdvanceModalOpen] = useState(false);
    const [idCardPerson, setIdCardPerson] = useState<Staff | null>(null);
    const [statusUpdatePerson, setStatusUpdatePerson] = useState<Staff | null>(null);
    
    const handleOpenTransactionModal = (staffMember: Staff) => {
        setSelectedStaffForTransaction(staffMember);
        setIsTransactionModalOpen(true);
    };

    const handleCloseTransactionModal = () => {
        setIsTransactionModalOpen(false);
        setSelectedStaffForTransaction(null);
    };

    const handleUpdateStatus = (exitDate: string, reasonForLeaving: string) => {
        if (statusUpdatePerson) {
            updateStaffStatus(statusUpdatePerson.id, 'Inactive', exitDate, reasonForLeaving);
            setStatusUpdatePerson(null);
        }
    };
    
    return (
        <div className="space-y-6">
            {/* This h1 is now handled by the Header component */}
            {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Staff Management</h1> */}

            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('list')} className={`${activeTab === 'list' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Staff List</button>
                    <button onClick={() => setActiveTab('payroll')} className={`${activeTab === 'payroll' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Payroll</button>
                    <button onClick={() => setActiveTab('leave')} className={`${activeTab === 'leave' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Leave Management</button>
                </nav>
            </div>
            
            <div>
                {activeTab === 'list' && <StaffListTab 
                    onAddStaffClick={() => setIsAddModalOpen(true)}
                    onViewHistoryClick={setSelectedStaffHistory}
                    onRecordTransactionClick={handleOpenTransactionModal}
                    onViewIdCardClick={setIdCardPerson}
                    onArchiveClick={setStatusUpdatePerson}
                />}
                {activeTab === 'payroll' && <PayrollTab 
                    onSalaryAdvanceClick={() => setIsSalaryAdvanceModalOpen(true)}
                />}
                {activeTab === 'leave' && <LeaveManagementTab />}
            </div>

            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Staff Member">
                <AddStaffForm onClose={() => setIsAddModalOpen(false)} />
            </Modal>
            <StaffDetailModal isOpen={!!selectedStaffHistory} onClose={() => setSelectedStaffHistory(null)} staffMember={selectedStaffHistory} />
            <StaffTransactionModal isOpen={isTransactionModalOpen} onClose={handleCloseTransactionModal} staffMember={selectedStaffForTransaction} />
            <SalaryAdvanceModal isOpen={isSalaryAdvanceModalOpen} onClose={() => setIsSalaryAdvanceModalOpen(false)} />
            <IdCardModal isOpen={!!idCardPerson} onClose={() => setIdCardPerson(null)} person={idCardPerson} type="Staff" />
            <UpdateStatusModal isOpen={!!statusUpdatePerson} onClose={() => setStatusUpdatePerson(null)} personName={statusUpdatePerson?.name || ''} onConfirm={handleUpdateStatus} />
        </div>
    );
};

export default Staff;
