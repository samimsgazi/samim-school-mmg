
import React, { useState, useEffect, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { FeeStructure, FeeItem } from '../types';
import Modal from './Modal';

type EditableFeeItem = Omit<FeeItem, 'id'> & { tempId?: string };

interface FeeStructureModalProps {
    isOpen: boolean;
    onClose: () => void;
    structureToEdit: FeeStructure | null;
}

const FeeStructureModal: React.FC<FeeStructureModalProps> = ({ isOpen, onClose, structureToEdit }) => {
    const { addFeeStructure, updateFeeStructure, deleteFeeStructure } = useSchoolData();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [items, setItems] = useState<EditableFeeItem[]>([]);
    
    useEffect(() => {
        if (structureToEdit) {
            setName(structureToEdit.name);
            setDescription(structureToEdit.description);
            // remove id for editing, but keep it if it exists for key prop
            setItems(structureToEdit.items.map(({id, ...item}) => ({...item, tempId: id})));
        } else {
            setName('');
            setDescription('');
            setItems([{ name: 'Tuition Fee', amount: 0, tempId: `temp-${Date.now()}` }]);
        }
    }, [structureToEdit, isOpen]);

    const totalAmount = useMemo(() => items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0), [items]);

    const handleItemChange = (index: number, field: 'name' | 'amount', value: string | number) => {
        const newItems = [...items];
        if (field === 'amount') {
            newItems[index][field] = Number(value);
        } else {
            newItems[index][field] = String(value);
        }
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { name: '', amount: 0, tempId: `temp-${Date.now()}` }]);
    };

    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalItems: Omit<FeeItem, 'id'>[] = items.map(({ tempId, ...item }) => item);
        const structureData = { name, description, items: finalItems as FeeItem[] };
        if (structureToEdit) {
            updateFeeStructure({ ...structureToEdit, ...structureData });
        } else {
            addFeeStructure(structureData as Omit<FeeStructure, 'id' | 'totalAmount'>);
        }
        onClose();
    };

    const handleDelete = () => {
        if (structureToEdit && window.confirm(`Are you sure you want to delete the "${structureToEdit.name}" fee structure? This will unassign it from all students.`)) {
            deleteFeeStructure(structureToEdit.id);
            onClose();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={structureToEdit ? 'Edit Fee Structure' : 'Add New Fee Structure'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Structure Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Grade 10 Standard" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description" required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Fee Items</label>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {items.map((item, index) => (
                            <div key={(item as any).tempId || index} className="flex items-center gap-2">
                                <input type="text" value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} placeholder="Item Name" required className="w-full p-2 border rounded bg-white dark:bg-gray-800"/>
                                <input type="number" value={item.amount} onChange={e => handleItemChange(index, 'amount', e.target.value)} placeholder="Amount" required className="w-40 p-2 border rounded bg-white dark:bg-gray-800"/>
                                <button type="button" onClick={() => removeItem(index)} disabled={items.length <= 1} className="p-2 bg-red-500 text-white rounded disabled:bg-gray-400">&times;</button>
                            </div>
                        ))}
                    </div>
                    <button type="button" onClick={addItem} className="mt-2 text-sm text-indigo-600 hover:underline">+ Add another item</button>
                </div>
                <div className="pt-2 border-t font-bold text-lg flex justify-between dark:border-gray-600">
                    <span>Total Amount:</span>
                    <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalAmount)}</span>
                </div>
                <div className="flex justify-between items-center pt-4">
                    <div>
                        {structureToEdit && (
                             <button type="button" onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-md">Delete</button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md">Save Structure</button>
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default FeeStructureModal;