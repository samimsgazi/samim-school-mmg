import React, { useState, useEffect, useMemo } from 'react';
import Modal from './Modal';
import { PayrollAdjustment, PayrollItem } from '../types';
import { useSchoolData } from '../hooks/useSchoolData';

interface PayrollAdjustmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    payrollItemData: { runId: string; item: PayrollItem } | null;
}

const PayrollAdjustmentModal: React.FC<PayrollAdjustmentModalProps> = ({ isOpen, onClose, payrollItemData }) => {
    const { updatePayrollItemAdjustments } = useSchoolData();
    const [adjustments, setAdjustments] = useState<PayrollAdjustment[]>([]);
    const [newAdjustment, setNewAdjustment] = useState({ type: 'Bonus' as 'Bonus' | 'Deduction', description: '', amount: '' });

    useEffect(() => {
        if (payrollItemData) {
            setAdjustments(payrollItemData.item.adjustments.map(adj => ({...adj, id: adj.id || `adj-${Math.random()}`})));
        } else {
            setAdjustments([]);
        }
    }, [payrollItemData]);

    const handleAddAdjustment = (e: React.FormEvent) => {
        e.preventDefault();
        if (newAdjustment.description && newAdjustment.amount) {
            setAdjustments(prev => [
                ...prev,
                {
                    id: `new-${Date.now()}`,
                    type: newAdjustment.type,
                    description: newAdjustment.description,
                    amount: parseFloat(newAdjustment.amount)
                }
            ]);
            setNewAdjustment({ type: 'Bonus', description: '', amount: '' });
        }
    };

    const handleRemoveAdjustment = (id: string) => {
        setAdjustments(prev => prev.filter(adj => adj.id !== id));
    };

    const handleSave = () => {
        if (payrollItemData) {
            updatePayrollItemAdjustments(payrollItemData.runId, payrollItemData.item.staffId, adjustments);
            onClose();
        }
    };

    const totalAdjustments = useMemo(() => {
        return adjustments.reduce((sum, adj) => sum + (adj.type === 'Bonus' ? adj.amount : -adj.amount), 0);
    }, [adjustments]);
    
    if (!payrollItemData) return null;

    const { item } = payrollItemData;
    const finalNetPayable = item.grossSalary - item.advanceDeduction + totalAdjustments;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Adjustments for ${item.staffName}`}>
            <div className="space-y-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg grid grid-cols-2 md:grid-cols-4 text-sm text-center">
                    <div><span className="text-xs text-gray-500 block">Gross Salary</span><span className="font-bold">{new Intl.NumberFormat('en-IN').format(item.grossSalary)}</span></div>
                    <div><span className="text-xs text-gray-500 block">Advance Ded.</span><span className="font-bold text-red-500">-{new Intl.NumberFormat('en-IN').format(item.advanceDeduction)}</span></div>
                    <div><span className="text-xs text-gray-500 block">Adjustments</span><span className={`font-bold ${totalAdjustments >= 0 ? 'text-green-500' : 'text-red-500'}`}>{new Intl.NumberFormat('en-IN').format(totalAdjustments)}</span></div>
                    <div><span className="text-xs text-gray-500 block">Net Payable</span><span className="font-bold text-indigo-500">{new Intl.NumberFormat('en-IN').format(finalNetPayable)}</span></div>
                </div>

                <div>
                    <h4 className="font-semibold mb-2">Current Adjustments</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {adjustments.length > 0 ? adjustments.map((adj) => (
                            <div key={adj.id} className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-700 rounded">
                                <div>
                                    <span className={`text-xs font-bold ${adj.type === 'Bonus' ? 'text-green-600' : 'text-red-600'}`}>{adj.type}: </span>
                                    <span>{adj.description}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">{new Intl.NumberFormat('en-IN').format(adj.amount)}</span>
                                    <button onClick={() => handleRemoveAdjustment(adj.id)} className="px-2 bg-red-500 text-white rounded text-xs">&times;</button>
                                </div>
                            </div>
                        )) : <p className="text-sm text-gray-500">No adjustments added.</p>}
                    </div>
                </div>

                <form onSubmit={handleAddAdjustment} className="space-y-2 pt-4 border-t dark:border-gray-600">
                    <h4 className="font-semibold">Add New Adjustment</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <select value={newAdjustment.type} onChange={e => setNewAdjustment(p => ({...p, type: e.target.value as any}))} className="p-2 border rounded">
                            <option value="Bonus">Bonus</option>
                            <option value="Deduction">Deduction</option>
                        </select>
                        <input type="text" value={newAdjustment.description} onChange={e => setNewAdjustment(p => ({...p, description: e.target.value}))} placeholder="Description (e.g., Performance Bonus)" required className="w-full p-2 border rounded"/>
                        <input type="number" value={newAdjustment.amount} onChange={e => setNewAdjustment(p => ({...p, amount: e.target.value}))} placeholder="Amount" required className="w-full p-2 border rounded"/>
                    </div>
                    <button type="submit" className="w-full px-4 py-2 text-sm bg-blue-500 text-white rounded">Add Adjustment</button>
                </form>

                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-indigo-500 text-white rounded-md">Save Changes</button>
                </div>
            </div>
        </Modal>
    );
};

export default PayrollAdjustmentModal;
