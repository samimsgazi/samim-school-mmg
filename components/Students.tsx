
import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Student, TransactionType, IncomeCategory, BankDetails, Identity, EmergencyContact } from '../types';
import Modal from './Modal';
import StudentDetailModal from './StudentDetailModal';
import IdCardModal from './IdCardModal';
import UpdateStatusModal from './UpdateStatusModal';
import PaymentGatewayModal from './PaymentGatewayModal';
import { ArchiveIcon } from './icons';

const AddStudentForm: React.FC<{onClose: () => void}> = ({ onClose }) => {
    const { addStudent, activeStaff, activeCommittee, students, feeStructures } = useSchoolData();

    const [formState, setFormState] = useState({
        name: '', class: '', rollNumber: '', admissionDate: '', dateOfBirth: '',
        parentName: '', parentRelation: '', mobileNumber: '', address: '',
        aadhaarName: '', aadhaarNumber: '', aadhaarMobile: '', voterId: '', panNumber: '', birthCertificateNumber: '',
        accountNumber: '', ifscCode: '', photoUrl: '',
        emergencyContactName: '', emergencyContactRelation: '', emergencyContactPhone: '',
        feeStructureId: '',
    });

    const [relationType, setRelationType] = useState<'Staff' | 'Committee' | ''>('');
    const [relatedPersonId, setRelatedPersonId] = useState('');
    const [relationDetail, setRelationDetail] = useState('');
    
    const age = useMemo(() => {
        if (!formState.dateOfBirth) return null;
        const birthDate = new Date(formState.dateOfBirth);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }, [formState.dateOfBirth]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({...prev, [name]: value}));
    };

    const handleRelationTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value as 'Staff' | 'Committee' | '';
        if (relationType === value) {
            setRelationType(''); setRelatedPersonId(''); setRelationDetail('');
        } else {
            setRelationType(value); setRelatedPersonId(''); setRelationDetail('');
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let relationTo: Student['relationTo'] | undefined = undefined;
        if (relationType && relatedPersonId && relationDetail) {
            const personList = relationType === 'Staff' ? activeStaff : activeCommittee;
            const person = personList.find(p => p.id === relatedPersonId);
            if (person) {
                relationTo = { personId: person.id, personName: person.name, personType: relationType, relation: relationDetail };
            }
        }

        const identity: Identity = {
            aadhaarName: formState.aadhaarName, aadhaarNumber: formState.aadhaarNumber, aadhaarMobile: formState.aadhaarMobile,
            ...(age !== null && age >= 18 && { voterId: formState.voterId, panNumber: formState.panNumber }),
            ...(age !== null && age < 18 && { birthCertificateNumber: formState.birthCertificateNumber })
        };
        
        const bankDetails: BankDetails | undefined = (age !== null && age >= 18) 
            ? { accountNumber: formState.accountNumber, ifscCode: formState.ifscCode } 
            : undefined;

        const emergencyContact: EmergencyContact = {
            name: formState.emergencyContactName,
            relation: formState.emergencyContactRelation,
            phone: formState.emergencyContactPhone
        };

        const newStudent: Omit<Student, 'id'> = {
            name: formState.name, class: formState.class, rollNumber: formState.rollNumber,
            admissionDate: formState.admissionDate, dateOfBirth: formState.dateOfBirth,
            parent: { name: formState.parentName, relation: formState.parentRelation },
            mobileNumber: formState.mobileNumber, address: formState.address,
            identity, bankDetails, relationTo, academicRecords: [], photoUrl: formState.photoUrl, attendance: [],
            status: 'Active',
            feeStructureId: formState.feeStructureId || undefined,
            emergencyContact, healthRecords: [],
            // FIX: Added missing 'leaveRecords' property to conform to the Student type.
            leaveRecords: [],
        };

        addStudent(newStudent);
        onClose();
    };

    const relatedPersonOptions = relationType === 'Staff' ? activeStaff : activeCommittee;

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <h3 className="text-lg font-semibold border-b pb-2">Student Details</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-xs">Full Name <span className="text-red-500">*</span></label><input type="text" name="name" placeholder="Full Name" value={formState.name} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Class <span className="text-red-500">*</span></label><input type="text" name="class" placeholder="Class (e.g., 10A)" value={formState.class} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Roll Number <span className="text-red-500">*</span></label><input type="text" name="rollNumber" placeholder="Roll Number" value={formState.rollNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Admission Date <span className="text-red-500">*</span></label><input type="date" name="admissionDate" value={formState.admissionDate} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Date of Birth <span className="text-red-500">*</span></label><input type="date" name="dateOfBirth" value={formState.dateOfBirth} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Photo URL</label><input type="text" name="photoUrl" placeholder="Photo URL" value={formState.photoUrl} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
             </div>

             <h3 className="text-lg font-semibold border-b pb-2 pt-4">Contact & Parent Details</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-xs">Parent's Name <span className="text-red-500">*</span></label><input type="text" name="parentName" placeholder="Parent's Name" value={formState.parentName} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Parent's Relation <span className="text-red-500">*</span></label><input type="text" name="parentRelation" placeholder="Parent's Relation" value={formState.parentRelation} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Mobile Number <span className="text-red-500">*</span></label><input type="text" name="mobileNumber" placeholder="Mobile Number" value={formState.mobileNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Address <span className="text-red-500">*</span></label><input type="text" name="address" placeholder="Address" value={formState.address} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
             </div>
            
            <h3 className="text-lg font-semibold border-b pb-2 pt-4">Fee Structure</h3>
            <div>
                <label className="text-xs">Assign Fee Structure</label>
                <select name="feeStructureId" value={formState.feeStructureId} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Select Fee Structure</option>
                    {feeStructures.map(fs => <option key={fs.id} value={fs.id}>{fs.name} ({new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(fs.totalAmount)})</option>)}
                </select>
            </div>


            <h3 className="text-lg font-semibold border-b pb-2 pt-4">Emergency Contact <span className="text-red-500">*</span></h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="text-xs">Contact Name <span className="text-red-500">*</span></label><input type="text" name="emergencyContactName" placeholder="Emergency Contact Name" value={formState.emergencyContactName} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Relation <span className="text-red-500">*</span></label><input type="text" name="emergencyContactRelation" placeholder="Relation to Student" value={formState.emergencyContactRelation} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Phone Number <span className="text-red-500">*</span></label><input type="text" name="emergencyContactPhone" placeholder="Emergency Phone" value={formState.emergencyContactPhone} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
            </div>

            <h3 className="text-lg font-semibold border-b pb-2 pt-4">Identity & Bank Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="text-xs">Name as per Aadhaar <span className="text-red-500">*</span></label><input type="text" name="aadhaarName" placeholder="Name as per Aadhaar" value={formState.aadhaarName} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Aadhaar Number <span className="text-red-500">*</span></label><input type="text" name="aadhaarNumber" placeholder="Aadhaar Number" value={formState.aadhaarNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                <div><label className="text-xs">Aadhaar Registered Mobile <span className="text-red-500">*</span></label><input type="text" name="aadhaarMobile" placeholder="Aadhaar Registered Mobile" value={formState.aadhaarMobile} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                
                {age !== null && age >= 18 && <>
                    <div><label className="text-xs">Voter ID <span className="text-red-500">*</span></label><input type="text" name="voterId" placeholder="Voter ID" value={formState.voterId} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                    <div><label className="text-xs">PAN Number <span className="text-red-500">*</span></label><input type="text" name="panNumber" placeholder="PAN Number" value={formState.panNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                </>}
                 {age !== null && age < 18 && <div><label className="text-xs">Birth Certificate No. <span className="text-red-500">*</span></label><input type="text" name="birthCertificateNumber" placeholder="Birth Certificate No." value={formState.birthCertificateNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>}
            </div>
            {age !== null && age >= 18 && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                 <div><label className="text-xs">Bank Account Number <span className="text-red-500">*</span></label><input type="text" name="accountNumber" placeholder="Bank Account Number" value={formState.accountNumber} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
                 <div><label className="text-xs">IFSC Code <span className="text-red-500">*</span></label><input type="text" name="ifscCode" placeholder="IFSC Code" value={formState.ifscCode} onChange={handleChange} required className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>
            </div>}


             <h3 className="text-lg font-semibold border-b pb-2 pt-4">Relationship (Optional)</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="flex items-center space-x-4 md:col-span-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Link to:</span>
                    <div className="flex items-center">
                        <input type="radio" id="rel-staff" name="relationType" value="Staff" checked={relationType === 'Staff'} onChange={handleRelationTypeChange} className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500" />
                        <label htmlFor="rel-staff" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Staff</label>
                    </div>
                    <div className="flex items-center">
                        <input type="radio" id="rel-committee" name="relationType" value="Committee" checked={relationType === 'Committee'} onChange={handleRelationTypeChange} className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500" />
                        <label htmlFor="rel-committee" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Committee</label>
                    </div>
                </div>
                <select value={relatedPersonId} onChange={e => setRelatedPersonId(e.target.value)} disabled={!relationType} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600 disabled:bg-gray-200 dark:disabled:bg-gray-800">
                    <option value="">Select Person</option>
                    {relatedPersonOptions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input type="text" value={relationDetail} onChange={e => setRelationDetail(e.target.value)} placeholder="Relation (e.g., Son)" disabled={!relatedPersonId} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600 disabled:bg-gray-200 dark:disabled:bg-gray-800"/>
             </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded">Add Student</button>
            </div>
        </form>
    );
};

const Students: React.FC = () => {
    const { students, transactions, updateStudentStatus } = useSchoolData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [idCardPerson, setIdCardPerson] = useState<Student | null>(null);
    const [statusUpdatePerson, setStatusUpdatePerson] = useState<Student | null>(null);
    const [showInactive, setShowInactive] = useState(false);
    const [paymentModalStudent, setPaymentModalStudent] = useState<Student | null>(null);
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const studentFeeStatus = useMemo(() => {
        const statusMap = new Map<string, { paid: boolean; lastPaymentDate?: string }>();
        transactions
            .filter(t => t.studentId && t.type === TransactionType.INCOME && t.category === IncomeCategory.STUDENT_FEE)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .forEach(t => {
                const isCurrentMonth = new Date(t.date).getFullYear() === currentYear && new Date(t.date).getMonth() === currentMonth;
                if (t.studentId && !statusMap.has(t.studentId) && isCurrentMonth) {
                    statusMap.set(t.studentId, { paid: true, lastPaymentDate: t.date });
                }
            });
        return statusMap;
    }, [transactions, currentYear, currentMonth]);

    const filteredStudents = useMemo(() => 
        students
        .filter(s => showInactive || s.status === 'Active')
        .filter(s => 
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.id.toLowerCase().includes(searchTerm.toLowerCase())
        ), [students, searchTerm, showInactive]);

    const handleUpdateStatus = (exitDate: string, reasonForLeaving: string) => {
        if (statusUpdatePerson) {
            updateStudentStatus(statusUpdatePerson.id, 'Inactive', exitDate, reasonForLeaving);
            setStatusUpdatePerson(null);
        }
    };
    
    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Students</h1>
                <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">
                    Add Student
                </button>
            </div>
             <div className="flex justify-between items-center">
                <input
                    type="text"
                    placeholder="Search by name, class, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <label className="ml-4 flex items-center">
                    <input type="checkbox" checked={showInactive} onChange={() => setShowInactive(!showInactive)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">Show Inactive</span>
                </label>
             </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Student ID</th>
                                <th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">Class</th>
                                <th scope="col" className="px-6 py-3">Fee Status</th>
                                <th scope="col" className="px-6 py-3">Related To</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map(student => {
                                const status = studentFeeStatus.get(student.id) || { paid: false };
                                const isInactive = student.status === 'Inactive';
                                return (
                                    <tr key={student.id} className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${isInactive ? 'bg-gray-100 dark:bg-gray-800/50 opacity-60' : ''}`}>
                                        <td className="px-6 py-4 font-medium">{student.id}</td>
                                        <td 
                                            className="px-6 py-4 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline"
                                            onClick={() => setSelectedStudent(student)}
                                        >
                                            {student.name}
                                        </td>
                                        <td className="px-6 py-4">{student.class}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span 
                                                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                        status.paid
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                    }`}
                                                    title={status.paid ? `Last paid on: ${new Date(status.lastPaymentDate!).toLocaleDateString()}` : 'No payment recorded this month'}
                                                >
                                                    {status.paid ? 'Paid' : 'Due'}
                                                </span>
                                                {!status.paid && student.status === 'Active' && 
                                                    <button onClick={() => setPaymentModalStudent(student)} className="px-2 py-0.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">Pay Online</button>
                                                }
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {student.relationTo ? (
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${student.relationTo.personType === 'Staff' ? 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-300' : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'}`}>
                                                        {student.relationTo.personType}
                                                    </span>
                                                    <div>{student.relationTo.personName} <span className="text-gray-500">({student.relationTo.relation})</span></div>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 dark:text-gray-500">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${isInactive ? 'bg-gray-200 text-gray-800' : 'bg-green-100 text-green-800'}`}>{student.status}</span>
                                        </td>
                                        <td className="px-6 py-4 flex items-center space-x-3">
                                            <button onClick={() => setIdCardPerson(student)} title="View ID Card" className="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v10a1 1 0 00.883.993L5 19h10a1 1 0 00.993-.883L16 18V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4z" /></svg>
                                            </button>
                                            {student.status === 'Active' && 
                                            <button onClick={() => setStatusUpdatePerson(student)} title="Archive Student" className="text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400">
                                                <ArchiveIcon />
                                            </button>
                                            }
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Student">
                <AddStudentForm onClose={() => setIsModalOpen(false)}/>
            </Modal>
            <StudentDetailModal 
                isOpen={!!selectedStudent} 
                onClose={() => setSelectedStudent(null)} 
                student={selectedStudent}
            />
            <IdCardModal
                isOpen={!!idCardPerson}
                onClose={() => setIdCardPerson(null)}
                person={idCardPerson}
                type="Student"
            />
            <UpdateStatusModal
                isOpen={!!statusUpdatePerson}
                onClose={() => setStatusUpdatePerson(null)}
                personName={statusUpdatePerson?.name || ''}
                onConfirm={handleUpdateStatus}
            />
             <PaymentGatewayModal 
                isOpen={!!paymentModalStudent}
                onClose={() => setPaymentModalStudent(null)}
                student={paymentModalStudent}
            />
        </div>
    );
};

export default Students;
