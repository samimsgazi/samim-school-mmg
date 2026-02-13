
import React, { useState } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { CommitteeMember, Transaction, TransactionType } from '../types';
import Modal from './Modal';

const DetailItem: React.FC<{ label: string; value?: string | number }> = ({ label, value }) => (
    <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium">{value || '-'}</p>
    </div>
);

const PersonalDetailsTab: React.FC<{ member: CommitteeMember }> = ({ member }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Member ID" value={member.id} />
            <DetailItem label="Full Name" value={member.name} />
            <DetailItem label="Position" value={member.position} />
            <DetailItem label="Mobile" value={member.mobileNumber} />
            <DetailItem label="Address" value={member.address} />
        </div>
        <div>
            <h4 className="font-semibold mb-2">Identity Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Aadhaar Name" value={member.identity.aadhaarName} />
                <DetailItem label="Aadhaar No." value={member.identity.aadhaarNumber} />
                <DetailItem label="Aadhaar Mobile" value={member.identity.aadhaarMobile} />
                <DetailItem label="Voter ID" value={member.identity.voterId} />
                <DetailItem label="PAN Number" value={member.identity.panNumber} />
            </div>
        </div>
        <div>
            <h4 className="font-semibold mb-2">Bank Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Account No." value={member.bankDetails.accountNumber} />
                <DetailItem label="IFSC Code" value={member.bankDetails.ifscCode} />
            </div>
        </div>
    </div>
);


const TransactionHistoryTab: React.FC<{ member: CommitteeMember }> = ({ member }) => {
    const { transactions } = useSchoolData();
    const memberTransactions = transactions.filter(t => t.committeeMemberId === member.id);

    return memberTransactions.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Date</th><th scope="col" className="px-6 py-3">Type</th>
                <th scope="col" className="px-6 py-3">Category</th><th scope="col" className="px-6 py-3">Description</th>
                <th scope="col" className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {memberTransactions.map((t: Transaction) => (
                <tr key={t.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${t.type === TransactionType.INCOME ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{t.type}</span></td>
                  <td className="px-6 py-4">{t.category}</td><td className="px-6 py-4">{t.description}</td>
                  <td className={`px-6 py-4 text-right font-semibold ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>No transaction history found for this committee member.</p>;
};

const CommitteeDetailModal: React.FC<{ isOpen: boolean; onClose: () => void; member: CommitteeMember | null }> = ({ isOpen, onClose, member }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'transactions'>('details');

  if (!member) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Details for ${member.name}`}>
        <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                <button onClick={() => setActiveTab('details')} className={`${activeTab === 'details' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Personal Details</button>
                <button onClick={() => setActiveTab('transactions')} className={`${activeTab === 'transactions' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Transaction History</button>
            </nav>
        </div>
        <div className="pt-4">
            {activeTab === 'details' && <PersonalDetailsTab member={member} />}
            {activeTab === 'transactions' && <TransactionHistoryTab member={member} />}
        </div>
    </Modal>
  );
};

export default CommitteeDetailModal;