
import React, { useEffect, useRef } from 'react';
import Modal from './Modal';
import { Student, Staff, CommitteeMember } from '../types';

// Define QRCode type for the qrcode-generator library
declare var qrcode: any;

interface IdCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    person: Student | Staff | CommitteeMember | null;
    type: 'Student' | 'Staff' | 'Committee';
}

const IdCardModal: React.FC<IdCardModalProps> = ({ isOpen, onClose, person, type }) => {
    const qrCodeRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && person && qrCodeRef.current) {
            qrCodeRef.current.innerHTML = ''; // Clear previous QR code
            const qr = qrcode(0, 'M');
            const qrData = `ID: ${person.id}\nName: ${person.name}\nType: ${type}`;
            qr.addData(qrData);
            qr.make();
            qrCodeRef.current.innerHTML = qr.createImgTag(4, 4);
        }
    }, [isOpen, person, type]);

    const handlePrint = () => {
        const printContents = cardRef.current?.innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');
        
        if (printWindow && printContents) {
            printWindow.document.write('<html><head><title>Print ID Card</title>');
            printWindow.document.write('<script src="https://cdn.tailwindcss.com"></script>');
            printWindow.document.write('<style>body { -webkit-print-color-adjust: exact; font-family: sans-serif; } @media print { .no-print { display: none; } }</style>');
            printWindow.document.write('</head><body class="bg-gray-100 flex items-center justify-center h-screen">');
            printWindow.document.write(printContents);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                 printWindow.print();
                 printWindow.close();
            }, 250);
        }
    };

    if (!isOpen || !person) return null;

    const getRoleOrClass = () => {
        if (type === 'Student') return (person as Student).class;
        if (type === 'Staff') return (person as Staff).role;
        if (type === 'Committee') return (person as CommitteeMember).position;
        return '';
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="ID Card">
            <div className="space-y-4">
                <div ref={cardRef}>
                    <div className="bg-white dark:bg-gray-900 border-2 border-indigo-500 rounded-lg p-6 max-w-sm mx-auto shadow-lg relative overflow-hidden text-gray-900 dark:text-white">
                        <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-500 rounded-full opacity-20"></div>
                        <div className="absolute -bottom-16 -left-8 w-32 h-32 bg-indigo-500 rounded-full opacity-10"></div>
                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                                <img className="h-24 w-24 rounded-full object-cover border-4 border-indigo-400" src={person.photoUrl || `https://ui-avatars.com/api/?name=${person.name.replace(' ', '+')}&background=random`} alt={`${person.name}'s photo`} />
                            </div>
                            <div className="text-left">
                                <h2 className="text-xl font-bold">{person.name}</h2>
                                <p className="text-gray-500 dark:text-gray-300 font-medium">{getRoleOrClass()}</p>
                                <p className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold">{person.id}</p>
                            </div>
                        </div>
                        
                         {type === 'Student' && (person as Student).emergencyContact && (
                            <div className="mt-4 pt-2 border-t border-gray-200 dark:border-gray-700 text-left">
                                <p className="text-xs text-red-600 dark:text-red-400 font-bold uppercase">Emergency Contact</p>
                                <p className="text-sm font-medium">{(person as Student).emergencyContact.name} ({(person as Student).emergencyContact.relation})</p>
                                <p className="text-sm">{(person as Student).emergencyContact.phone}</p>
                            </div>
                        )}

                        <div className="mt-4 flex justify-between items-end">
                            <div className="text-left">
                                <p className="text-xs text-gray-400">Issued By:</p>
                                <h3 className="text-lg font-semibold">Samim School</h3>
                            </div>
                            <div ref={qrCodeRef} className="w-20 h-20 bg-white p-1 border rounded-md"></div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 no-print">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">
                        Close
                    </button>
                    <button onClick={handlePrint} className="px-4 py-2 bg-indigo-500 text-white rounded-md">
                        Print ID Card
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default IdCardModal;