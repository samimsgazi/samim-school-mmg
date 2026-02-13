
import React, { useState } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Student, TransactionType, IncomeCategory } from '../types';
import Modal from './Modal';

interface PaymentGatewayModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student | null;
}

const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({ isOpen, onClose, student }) => {
    const { addTransaction, feeStructures } = useSchoolData();
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [cardDetails, setCardDetails] = useState({
        number: '',
        name: '',
        expiry: '',
        cvv: ''
    });

    const feeStructure = feeStructures.find(fs => fs.id === student?.feeStructureId);
    const feeAmount = feeStructure ? feeStructure.totalAmount : 0;

    const handlePayment = () => {
        // Form validation
        if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
            alert('Please fill in all card details.');
            return;
        }
        
        setIsProcessing(true);
        // Simulate API call
        setTimeout(() => {
            if (student) {
                addTransaction({
                    type: TransactionType.INCOME,
                    category: IncomeCategory.STUDENT_FEE,
                    amount: feeAmount,
                    date: new Date().toISOString().split('T')[0],
                    description: `${feeStructure?.name || 'Monthly'} Fee (Online)`,
                    studentId: student.id,
                    payerOrPayeeName: student.parent.name,
                });
            }
            setIsProcessing(false);
            setPaymentSuccess(true);
        }, 1500);
    };

    const handleClose = () => {
        setPaymentSuccess(false);
        setCardDetails({ number: '', name: '', expiry: '', cvv: '' });
        onClose();
    };

    if (!student) return null;

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Secure Online Payment">
            {paymentSuccess ? (
                <div className="text-center p-8">
                    <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <h3 className="text-2xl font-bold mt-4">Payment Successful!</h3>
                    <p className="text-gray-600 dark:text-gray-300 mt-2">The fee payment for {student.name} has been recorded.</p>
                    <button onClick={handleClose} className="mt-6 px-6 py-2 bg-indigo-500 text-white rounded-lg">Close</button>
                </div>
            ) : (
                <div className="space-y-4 p-2">
                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/50 rounded-lg">
                        <div className="flex justify-between items-center">
                            <span className="font-medium">Student:</span>
                            <span className="font-bold">{student.name} ({student.class})</span>
                        </div>
                         <div className="flex justify-between items-center mt-1">
                            <span className="font-medium">Fee Plan:</span>
                            <span className="font-bold">{feeStructure?.name || 'Not Assigned'}</span>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                            <span className="font-medium">Amount Due:</span>
                            <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(feeAmount)}</span>
                        </div>
                    </div>
                    
                    {feeAmount > 0 ? (
                        <>
                            <div className="space-y-3">
                                <div><label className="text-xs">Card Number</label><input type="text" placeholder="**** **** **** ****" className="w-full p-2 border rounded" value={cardDetails.number} onChange={e => setCardDetails(p => ({...p, number: e.target.value}))}/></div>
                                <div><label className="text-xs">Cardholder Name</label><input type="text" placeholder="Name on Card" className="w-full p-2 border rounded" value={cardDetails.name} onChange={e => setCardDetails(p => ({...p, name: e.target.value}))}/></div>
                                <div className="flex gap-4">
                                    <div className="flex-1"><label className="text-xs">Expiry Date</label><input type="text" placeholder="MM/YY" className="w-full p-2 border rounded" value={cardDetails.expiry} onChange={e => setCardDetails(p => ({...p, expiry: e.target.value}))}/></div>
                                    <div className="flex-1"><label className="text-xs">CVV</label><input type="text" placeholder="***" className="w-full p-2 border rounded" value={cardDetails.cvv} onChange={e => setCardDetails(p => ({...p, cvv: e.target.value}))}/></div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <button type="button" onClick={handleClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                                <button onClick={handlePayment} disabled={isProcessing} className="px-4 py-2 bg-green-500 text-white rounded-md w-36">
                                    {isProcessing ? 'Processing...' : `Pay ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(feeAmount)}`}
                                </button>
                            </div>
                        </>
                    ) : (
                         <div className="text-center p-4">
                            <p className="font-semibold text-red-500">Cannot Process Payment</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">Please assign a fee structure to this student before proceeding with payment.</p>
                             <button onClick={handleClose} className="mt-4 px-6 py-2 bg-gray-500 text-white rounded-lg">Close</button>
                        </div>
                    )}
                </div>
            )}
        </Modal>
    );
};

export default PaymentGatewayModal;