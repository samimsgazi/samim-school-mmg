
import React, { useState, useMemo, useRef } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Student, TransactionType, AcademicRecord, AttendanceRecord, EmergencyContact, HealthRecord, StudentLeaveRecord } from '../types';
import Modal from './Modal';
import AttendanceCalendar from './AttendanceCalendar';
import { GoogleGenAI } from "@google/genai";


const DetailItem: React.FC<{ label: string; value?: string | number }> = ({ label, value }) => (
    <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium">{value || '-'}</p>
    </div>
);

const PersonalDetailsTab: React.FC<{ student: Student }> = ({ student }) => (
     <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <DetailItem label="Student ID" value={student.id} />
            <DetailItem label="Full Name" value={student.name} />
            <DetailItem label="Class" value={student.class} />
            <DetailItem label="Roll Number" value={student.rollNumber} />
            <DetailItem label="Admission Date" value={new Date(student.admissionDate).toLocaleDateString()} />
            <DetailItem label="Date of Birth" value={new Date(student.dateOfBirth).toLocaleDateString()} />
        </div>
        <div>
            <h4 className="font-semibold mb-2">Contact & Parent Details</h4>
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Parent's Name" value={student.parent.name} />
                <DetailItem label="Parent's Relation" value={student.parent.relation} />
                <DetailItem label="Mobile Number" value={student.mobileNumber} />
                <DetailItem label="Address" value={student.address} />
            </div>
        </div>
         <div>
            <h4 className="font-semibold mb-2">Identity & Bank Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <DetailItem label="Aadhaar Name" value={student.identity.aadhaarName} />
                <DetailItem label="Aadhaar No." value={student.identity.aadhaarNumber} />
                <DetailItem label="Aadhaar Mobile" value={student.identity.aadhaarMobile} />
                <DetailItem label="Voter ID" value={student.identity.voterId} />
                <DetailItem label="PAN Number" value={student.identity.panNumber} />
                <DetailItem label="Birth Certificate No." value={student.identity.birthCertificateNumber} />
                <DetailItem label="Account No." value={student.bankDetails?.accountNumber} />
                <DetailItem label="IFSC Code" value={student.bankDetails?.ifscCode} />
            </div>
        </div>
    </div>
);

const TransactionHistoryTab: React.FC<{ student: Student }> = ({ student }) => {
    const { transactions } = useSchoolData();
    const studentTransactions = transactions.filter(t => t.studentId === student.id);

    return studentTransactions.length > 0 ? (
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
              {studentTransactions.map((t) => (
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
      ) : <p>No transaction history found for this student.</p>;
};

const AcademicRecordsTab: React.FC<{ student: Student }> = ({ student }) => {
    const { exams, subjects } = useSchoolData();
    
    return (
        <div className="space-y-4">
            <p className="text-sm text-gray-500">All academic records are managed in the main 'Academics' section.</p>
            {student.academicRecords.length > 0 ? (
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr><th className="px-6 py-3">Exam</th><th className="px-6 py-3">Subject</th><th className="px-6 py-3">Obtained Marks</th><th className="px-6 py-3">Max Marks</th><th className="px-6 py-3">Percentage</th></tr></thead>
                    <tbody>{student.academicRecords.map(r => <tr key={r.id} className="border-b dark:border-gray-700"><td className="px-6 py-4">{exams.find(e => e.id === r.examId)?.name || 'N/A'}</td><td className="px-6 py-4">{subjects.find(s => s.id === r.subjectId)?.name || 'N/A'}</td><td className="px-6 py-4">{r.obtainedScore}</td><td className="px-6 py-4">{r.maxScore}</td><td className="px-6 py-4">{((r.obtainedScore / r.maxScore) * 100).toFixed(2)}%</td></tr>)}</tbody>
                </table>
            ) : <p>No academic records found.</p>}
        </div>
    );
};

const ReportCardTab: React.FC<{ student: Student }> = ({ student }) => {
    const { exams, subjects } = useSchoolData();
    const reportCardRef = useRef<HTMLDivElement>(null);

    const recordsByExam = useMemo(() => {
        return student.academicRecords.reduce((acc, record) => {
            (acc[record.examId] = acc[record.examId] || []).push(record);
            return acc;
        }, {} as Record<string, AcademicRecord[]>);
    }, [student.academicRecords]);

    const getGrade = (percentage: number) => {
        if (percentage >= 90) return 'A+';
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        return 'F';
    };

    const handlePrint = () => {
        const printContent = reportCardRef.current?.innerHTML;
        const printWindow = window.open('', '_blank', 'height=800,width=800');
        if (printWindow && printContent) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Report Card - ${student.name}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            @page { size: A4; margin: 20px; }
                            body { -webkit-print-color-adjust: exact; }
                        </style>
                    </head>
                    <body>${printContent}</body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    };

    if (student.academicRecords.length === 0) {
        return <p>No academic records available to generate a report card.</p>;
    }

    return (
        <div className="space-y-4">
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .printable-area, .printable-area * { visibility: visible; }
                    .printable-area { position: absolute; left: 0; top: 0; width: 100%; }
                    .no-print { display: none; }
                }
            `}</style>

            <button onClick={handlePrint} className="no-print w-full px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition">
                Print Report Card
            </button>

            <div ref={reportCardRef} className="printable-area p-4 bg-white text-black">
                <div className="text-center border-b-2 border-black pb-4 mb-4">
                    <h2 className="text-2xl font-bold">Samim School</h2>
                    <h3 className="text-xl font-semibold">Academic Report Card</h3>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                    <div><strong>Student Name:</strong> {student.name}</div>
                    <div><strong>Class:</strong> {student.class}</div>
                    <div><strong>Roll No:</strong> {student.rollNumber}</div>
                </div>

                {/* FIX: Explicitly type `records` to avoid `unknown` type error. */}
                {Object.entries(recordsByExam).map(([examId, records]: [string, AcademicRecord[]]) => {
                    const examName = exams.find(e => e.id === examId)?.name || 'Unknown Exam';
                    const totalObtained = records.reduce((sum, r) => sum + r.obtainedScore, 0);
                    const totalMax = records.reduce((sum, r) => sum + r.maxScore, 0);
                    const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
                    return (
                        <div key={examId} className="mb-6">
                            <h4 className="text-lg font-bold bg-gray-200 p-2">{examName}</h4>
                            <table className="w-full text-sm text-left mt-2 border-collapse border border-gray-400">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-2 border border-gray-300">Subject</th>
                                        <th className="p-2 border border-gray-300">Obtained Marks</th>
                                        <th className="p-2 border border-gray-300">Max Marks</th>
                                        <th className="p-2 border border-gray-300">Percentage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map(r => (
                                        <tr key={r.id}><td className="p-2 border border-gray-300">{subjects.find(s => s.id === r.subjectId)?.name}</td><td className="p-2 border border-gray-300">{r.obtainedScore}</td><td className="p-2 border border-gray-300">{r.maxScore}</td><td className="p-2 border border-gray-300">{((r.obtainedScore / r.maxScore) * 100).toFixed(2)}%</td></tr>
                                    ))}
                                </tbody>
                                <tfoot className="font-bold bg-gray-100">
                                    <tr><td className="p-2 border border-gray-300">Total</td><td className="p-2 border border-gray-300">{totalObtained}</td><td className="p-2 border border-gray-300">{totalMax}</td><td className="p-2 border border-gray-300"></td></tr>
                                    <tr><td colSpan={3} className="p-2 border border-gray-300 text-right">Term Percentage</td><td className="p-2 border border-gray-300">{percentage.toFixed(2)}%</td></tr>
                                    <tr><td colSpan={3} className="p-2 border border-gray-300 text-right">Term Grade</td><td className="p-2 border border-gray-300">{getGrade(percentage)}</td></tr>
                                </tfoot>
                            </table>
                        </div>
                    );
                })}
                 <div className="mt-8 pt-4 border-t-2 border-black text-xs">
                    <p className="font-bold">Grading Scale:</p>
                    <p>A+: 90-100%, A: 80-89%, B: 70-79%, C: 60-69%, D: 50-59%, F: Below 50%</p>
                </div>
            </div>
        </div>
    );
};


const HealthRecordsTab: React.FC<{ student: Student }> = ({ student }) => {
    const { updateEmergencyContact, addHealthRecord } = useSchoolData();
    const [isEditingContact, setIsEditingContact] = useState(false);
    const [contactForm, setContactForm] = useState<EmergencyContact>(student.emergencyContact);
    const [recordForm, setRecordForm] = useState({ type: 'Note' as HealthRecord['type'], details: '' });

    const handleContactSave = () => {
        updateEmergencyContact(student.id, contactForm);
        setIsEditingContact(false);
    };

    const handleRecordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addHealthRecord(student.id, { date: new Date().toISOString().split('T')[0], ...recordForm });
        setRecordForm({ type: 'Note', details: '' });
    };

    return (
        <div className="space-y-6">
            <div>
                <h4 className="text-lg font-semibold mb-2">Emergency Contact</h4>
                {isEditingContact ? (
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2">
                        <input value={contactForm.name} onChange={e => setContactForm(p => ({...p, name: e.target.value}))} placeholder="Name" className="w-full p-2 border rounded"/>
                        <input value={contactForm.relation} onChange={e => setContactForm(p => ({...p, relation: e.target.value}))} placeholder="Relation" className="w-full p-2 border rounded"/>
                        <input value={contactForm.phone} onChange={e => setContactForm(p => ({...p, phone: e.target.value}))} placeholder="Phone" className="w-full p-2 border rounded"/>
                        <div className="flex gap-2"><button onClick={handleContactSave} className="px-4 py-1 bg-green-500 text-white rounded">Save</button><button onClick={() => setIsEditingContact(false)} className="px-4 py-1 bg-gray-500 text-white rounded">Cancel</button></div>
                    </div>
                ) : (
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex justify-between items-center">
                        <div><p className="font-medium">{student.emergencyContact.name} ({student.emergencyContact.relation})</p><p className="text-sm text-gray-600 dark:text-gray-300">{student.emergencyContact.phone}</p></div>
                        <button onClick={() => setIsEditingContact(true)} className="text-sm text-indigo-600 hover:underline">Edit</button>
                    </div>
                )}
            </div>
             <div>
                <h4 className="text-lg font-semibold mb-2">Health Log</h4>
                 <form onSubmit={handleRecordSubmit} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2">
                    <div className="flex gap-4">
                        <select value={recordForm.type} onChange={e => setRecordForm(p => ({...p, type: e.target.value as any}))} className="p-2 border rounded"><option>Allergy</option><option>Condition</option><option>Medication</option><option>Note</option></select>
                        <input value={recordForm.details} onChange={e => setRecordForm(p => ({...p, details: e.target.value}))} placeholder="Add a new health note..." required className="w-full p-2 border rounded"/>
                    </div>
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md w-full">Add Health Record</button>
                </form>
                {student.healthRecords.length > 0 ? <div className="mt-4 space-y-2">{student.healthRecords.map(rec => <div key={rec.id} className="p-3 border rounded-lg dark:border-gray-600"><div className="flex justify-between items-center"><span className="font-semibold text-sm px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">{rec.type}</span><span className="text-xs text-gray-500">{new Date(rec.date).toLocaleDateString()}</span></div><p className="mt-1">{rec.details}</p></div>)}</div> : <p className="mt-4">No health records found.</p>}
            </div>
        </div>
    );
};

const LeaveTab: React.FC<{ student: Student }> = ({ student }) => {
    const { addStudentLeaveRecord } = useSchoolData();
    const [formState, setFormState] = useState({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        reason: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormState(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (new Date(formState.endDate) < new Date(formState.startDate)) {
            alert("End date cannot be before start date.");
            return;
        }
        addStudentLeaveRecord(student.id, { ...formState, status: 'Pending' });
        setFormState({
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            reason: ''
        });
    };
    
    const getStatusColor = (status: StudentLeaveRecord['status']) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'Rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h4 className="text-lg font-semibold mb-2">Apply for Leave</h4>
                <form onSubmit={handleSubmit} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs">Start Date</label><input type="date" name="startDate" value={formState.startDate} onChange={handleInputChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="text-xs">End Date</label><input type="date" name="endDate" value={formState.endDate} onChange={handleInputChange} className="w-full p-2 border rounded" /></div>
                    </div>
                    <div><label className="text-xs">Reason</label><textarea name="reason" value={formState.reason} onChange={handleInputChange} placeholder="Reason for leave" required className="w-full p-2 border rounded"></textarea></div>
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded-md w-full">Submit Application</button>
                </form>
            </div>
             <div>
                <h4 className="text-lg font-semibold mb-2">Leave History</h4>
                {student.leaveRecords.length > 0 ? (
                    <div className="space-y-2">
                        {student.leaveRecords.map(rec => (
                            <div key={rec.id} className="p-3 border rounded-lg dark:border-gray-600">
                                <div className="flex justify-between items-center">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(rec.status)}`}>{rec.status}</span>
                                    <span className="text-xs text-gray-500">{new Date(rec.startDate).toLocaleDateString()} to {new Date(rec.endDate).toLocaleDateString()}</span>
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


const AISummaryTab: React.FC<{ student: Student }> = ({ student }) => {
    const { exams, subjects } = useSchoolData();
    const [summary, setSummary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const generateSummary = async () => {
        if (student.academicRecords.length === 0) {
            setError("No academic records available to analyze.");
            return;
        }
        
        setIsLoading(true);
        setError('');
        setSummary('');

        try {
            // Fix: Initialized GoogleGenAI with the mandatory named parameter and used process.env.API_KEY directly.
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const recordsText = student.academicRecords.map(r => {
                const examName = exams.find(e => e.id === r.examId)?.name || 'Unknown Exam';
                const subjectName = subjects.find(s => s.id === r.subjectId)?.name || 'Unknown Subject';
                return `${examName} - ${subjectName}: ${r.obtainedScore} out of ${r.maxScore}`;
            }).join('; ');

            const prompt = `Analyze the academic records for student ${student.name}. Provide a brief, insightful summary of their performance in bullet points. Highlight their strengths and identify potential areas for improvement. Records: ${recordsText}`;

            // Fix: Updated model to 'gemini-3-flash-preview' for summarization as per coding guidelines.
            const response = await ai.models.generateContent({
              model: 'gemini-3-flash-preview',
              contents: prompt,
            });

            setSummary(response.text ?? '');
        } catch (err) {
            console.error("Gemini API Error:", err);
            setError("Could not generate summary. Please check the API configuration.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Use the power of AI to generate an analytical summary of {student.name}'s academic performance. This can help identify trends and areas of focus.
            </p>
            <button
                onClick={generateSummary}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition disabled:bg-indigo-300"
            >
                {isLoading ? 'Analyzing...' : 'Generate Performance Summary'}
            </button>
            {error && <div className="p-3 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-lg text-center">{error}</div>}
            {summary && (
                 <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2">
                    <h4 className="font-bold">AI Generated Insights:</h4>
                    <div className="whitespace-pre-wrap text-sm" dangerouslySetInnerHTML={{ __html: summary.replace(/\n/g, '<br />') }}></div>
                </div>
            )}
        </div>
    );
};


const StudentDetailModal: React.FC<{ isOpen: boolean; onClose: () => void; student: Student | null }> = ({ isOpen, onClose, student }) => {
  const { holidays } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'details' | 'transactions' | 'academics' | 'report_card' | 'attendance' | 'health' | 'leave' | 'ai'>('details');

  if (!student) return null;

  const TABS = [
      { id: 'details', label: 'Personal Details' },
      { id: 'transactions', label: 'Transactions' },
      { id: 'academics', label: 'Academics' },
      { id: 'report_card', label: 'Report Card' },
      { id: 'attendance', label: 'Attendance' },
      { id: 'health', label: 'Health' },
      { id: 'leave', label: 'Leave' },
      { id: 'ai', label: 'AI Summary' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Details for ${student.name}`}>
        <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
                {TABS.map(tab => (
                     <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)} 
                        className={`${activeTab === tab.id ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>
        </div>
        <div className="pt-4">
            {activeTab === 'details' && <PersonalDetailsTab student={student} />}
            {activeTab === 'transactions' && <TransactionHistoryTab student={student} />}
            {activeTab === 'academics' && <AcademicRecordsTab student={student} />}
            {activeTab === 'report_card' && <ReportCardTab student={student} />}
            {activeTab === 'attendance' && <AttendanceCalendar records={student.attendance} holidays={holidays} />}
            {activeTab === 'health' && <HealthRecordsTab student={student} />}
            {activeTab === 'leave' && <LeaveTab student={student} />}
            {activeTab === 'ai' && <AISummaryTab student={student} />}
        </div>
    </Modal>
  );
};

export default StudentDetailModal;
