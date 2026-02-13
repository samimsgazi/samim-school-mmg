import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { CommitteeMember, TransactionType, IncomeCategory, ExpenseCategory, Identity, BankDetails, Meeting } from '../types';
import CommitteeDetailModal from './CommitteeDetailModal';
import MeetingDetailsModal from './MeetingDetailsModal';
import IdCardModal from './IdCardModal';
import UpdateStatusModal from './UpdateStatusModal';
import { ArchiveIcon } from './icons';


const committeePositions = [
    'Chairman', 'Vice Chairman', 'President', 'Vice President',
    'Secretary', 'Joint Secretary', 'Treasurer', 'Coordinator',
    'Trustee', 'Executive Member', 'Member', 'Patron',
    'Advisor', 'Public Relations Officer'
];

const Committee: React.FC = () => {
    const { committee, addCommitteeMember, transactions, meetings, addMeeting, updateMeeting, addActionItem, updateActionItemStatus, updateCommitteeMemberStatus, activeCommittee } = useSchoolData();
    const [formState, setFormState] = useState({ 
        name: '', position: '', mobileNumber: '', address: '',
        aadhaarName: '', aadhaarNumber: '', aadhaarMobile: '', voterId: '', panNumber: '',
        accountNumber: '', ifscCode: '', photoUrl: ''
    });
    const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);
    const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
    const [idCardPerson, setIdCardPerson] = useState<CommitteeMember | null>(null);
    const [statusUpdatePerson, setStatusUpdatePerson] = useState<CommitteeMember | null>(null);
    const [showInactive, setShowInactive] = useState(false);

    const filteredCommittee = useMemo(() => committee.filter(c => showInactive || c.status === 'Active'), [committee, showInactive]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const identity: Identity = {
            aadhaarName: formState.aadhaarName, aadhaarNumber: formState.aadhaarNumber, aadhaarMobile: formState.aadhaarMobile,
            voterId: formState.voterId, panNumber: formState.panNumber
        };
        const bankDetails: BankDetails = { accountNumber: formState.accountNumber, ifscCode: formState.ifscCode };

        // FIX: The original code assigned the result of addCommitteeMember (void) to 'success'
        // and then checked it, causing a type error. The function is now called without
        // an assignment or check, and the form is reset afterwards.
        addCommitteeMember({
            name: formState.name, position: formState.position, mobileNumber: formState.mobileNumber, address: formState.address,
            identity, bankDetails, photoUrl: formState.photoUrl,
            status: 'Active',
        });

        setFormState({
            name: '', position: '', mobileNumber: '', address: '',
            aadhaarName: '', aadhaarNumber: '', aadhaarMobile: '', voterId: '', panNumber: '',
            accountNumber: '', ifscCode: '', photoUrl: ''
        });
    };
    
    const committeeFinancials = useMemo(() => {
        const contributions = transactions.filter(t => t.type === TransactionType.INCOME && t.category === IncomeCategory.COMMITTEE).reduce((sum, t) => sum + t.amount, 0);
        const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE && committee.some(c => c.id === t.committeeMemberId)).reduce((sum, t) => sum + t.amount, 0);
        return { contributions, expenses, netBalance: contributions - expenses };
    }, [transactions, committee]);

    const openMeetingModal = (meeting: Meeting | null) => {
        setSelectedMeeting(meeting);
        setIsMeetingModalOpen(true);
    };

    const handleUpdateStatus = (exitDate: string, reasonForLeaving: string) => {
        if (statusUpdatePerson) {
            updateCommitteeMemberStatus(statusUpdatePerson.id, 'Inactive', exitDate, reasonForLeaving);
            setStatusUpdatePerson(null);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Committee Management</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"><h3 className="text-gray-500 dark:text-gray-400">Total Funds Contributed</h3><p className="text-2xl font-bold text-green-500">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(committeeFinancials.contributions)}</p></div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"><h3 className="text-gray-500 dark:text-gray-400">Total Expenses</h3><p className="text-2xl font-bold text-red-500">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(committeeFinancials.expenses)}</p></div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"><h3 className="text-gray-500 dark:text-gray-400">Net Balance</h3><p className="text-2xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(committeeFinancials.netBalance)}</p></div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Add New Committee Member</h3>
                 <div className="space-y-2 border-b dark:border-gray-700 pb-4">
                    <h4 className="font-semibold">Personal Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div><label className="text-xs">Member Name <span className="text-red-500">*</span></label><input type="text" name="name" value={formState.name} onChange={handleInputChange} placeholder="Member Name" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Position <span className="text-red-500">*</span></label><select name="position" value={formState.position} onChange={handleInputChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="" disabled>Select Position</option>{committeePositions.map(pos => <option key={pos} value={pos}>{pos}</option>)}</select></div>
                        <div><label className="text-xs">Mobile Number <span className="text-red-500">*</span></label><input type="text" name="mobileNumber" value={formState.mobileNumber} onChange={handleInputChange} placeholder="Mobile Number" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div><label className="text-xs">Address <span className="text-red-500">*</span></label><input type="text" name="address" value={formState.address} onChange={handleInputChange} placeholder="Address" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
                        <div className="md:col-span-2"><label className="text-xs">Photo URL</label><input type="text" name="photoUrl" value={formState.photoUrl} onChange={handleInputChange} placeholder="Photo URL" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600" /></div>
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
                <div className="flex justify-end pt-2">
                     <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">Add Member</button>
                </div>
            </form>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                 <div className="p-6 flex justify-between items-center">
                    <h3 className="text-xl font-bold">Meeting Management</h3>
                    <button onClick={() => openMeetingModal(null)} className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition">
                        Schedule Meeting
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th><th scope="col" className="px-6 py-3">Title</th>
                                <th scope="col" className="px-6 py-3">Action Items</th><th scope="col" className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {meetings.map(meeting => {
                                const completed = meeting.actionItems.filter(a => a.status === 'Completed').length;
                                const total = meeting.actionItems.length;
                                return (
                                <tr key={meeting.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer" onClick={() => openMeetingModal(meeting)}>
                                    <td className="px-6 py-4 font-medium">{new Date(meeting.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{meeting.title}</td>
                                    <td className="px-6 py-4">{completed} / {total} Completed</td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${new Date(meeting.date) > new Date() ? 'bg-blue-100 text-blue-800' : (completed === total && total > 0) ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{new Date(meeting.date) > new Date() ? 'Upcoming' : (completed === total && total > 0) ? 'Concluded' : 'In Progress'}</span></td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                 <div className="p-6 flex justify-between items-center">
                    <h3 className="text-xl font-bold">All Committee Members</h3>
                    <label className="flex items-center">
                        <input type="checkbox" checked={showInactive} onChange={() => setShowInactive(!showInactive)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <span className="ml-2 text-sm">Show Inactive</span>
                    </label>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Member ID</th><th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">Position</th><th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCommittee.map(member => (
                                <tr key={member.id} className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${member.status === 'Inactive' ? 'opacity-50' : ''}`}>
                                    <td className="px-6 py-4 font-medium">{member.id}</td>
                                    <td className="px-6 py-4 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline" onClick={() => setSelectedMember(member)}>{member.name}</td>
                                    <td className="px-6 py-4">{member.position}</td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${member.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'}`}>{member.status}</span></td>
                                    <td className="px-6 py-4 flex items-center space-x-3">
                                        <button onClick={() => setIdCardPerson(member)} title="View ID Card" className="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v10a1 1 0 00.883.993L5 19h10a1 1 0 00.993-.883L16 18V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4z" /></svg>
                                        </button>
                                         {member.status === 'Active' && 
                                            <button onClick={() => setStatusUpdatePerson(member)} title="Archive Member" className="text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400">
                                                <ArchiveIcon />
                                            </button>
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
             <CommitteeDetailModal isOpen={!!selectedMember} onClose={() => setSelectedMember(null)} member={selectedMember}/>
             <MeetingDetailsModal isOpen={isMeetingModalOpen} onClose={() => setIsMeetingModalOpen(false)} meeting={selectedMeeting} onSaveMeeting={selectedMeeting ? updateMeeting : addMeeting} onAddActionItem={addActionItem} onUpdateActionItem={updateActionItemStatus}/>
             <IdCardModal isOpen={!!idCardPerson} onClose={() => setIdCardPerson(null)} person={idCardPerson} type="Committee" />
             <UpdateStatusModal isOpen={!!statusUpdatePerson} onClose={() => setStatusUpdatePerson(null)} personName={statusUpdatePerson?.name || ''} onConfirm={handleUpdateStatus} />
        </div>
    );
};

export default Committee;