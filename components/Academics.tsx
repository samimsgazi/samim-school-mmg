
import React, { useState, useMemo, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import Modal from './Modal';
import { Exam, Subject, AcademicRecord } from '../types';

type Tab = 'marksEntry' | 'gradeBook' | 'settings';

const SettingsTab: React.FC = () => {
    const { exams, subjects, addExam, addSubject } = useSchoolData();
    const [isExamModalOpen, setIsExamModalOpen] = useState(false);
    const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
    const [newItemName, setNewItemName] = useState('');

    const handleAddExam = () => {
        if (newItemName.trim()) {
            addExam({ name: newItemName.trim() });
            setNewItemName('');
            setIsExamModalOpen(false);
        }
    };
    
    const handleAddSubject = () => {
        if (newItemName.trim()) {
            addSubject({ name: newItemName.trim() });
            setNewItemName('');
            setIsSubjectModalOpen(false);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Manage Exams</h3>
                    <button onClick={() => setIsExamModalOpen(true)} className="px-3 py-1 bg-indigo-500 text-white text-sm rounded-md">Add New</button>
                </div>
                <ul className="space-y-2">{exams.map(exam => <li key={exam.id} className="p-2 bg-gray-100 dark:bg-gray-700 rounded">{exam.name}</li>)}</ul>
            </div>
             <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Manage Subjects</h3>
                    <button onClick={() => setIsSubjectModalOpen(true)} className="px-3 py-1 bg-indigo-500 text-white text-sm rounded-md">Add New</button>
                </div>
                <ul className="space-y-2">{subjects.map(subject => <li key={subject.id} className="p-2 bg-gray-100 dark:bg-gray-700 rounded">{subject.name}</li>)}</ul>
            </div>
            <Modal isOpen={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} title="Add New Exam">
                <div className="space-y-4"><input type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="e.g., Mid-Term Exam" className="w-full p-2 border rounded" /><div className="flex justify-end gap-2"><button onClick={handleAddExam} className="px-4 py-2 bg-indigo-500 text-white rounded">Add Exam</button></div></div>
            </Modal>
             <Modal isOpen={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} title="Add New Subject">
                <div className="space-y-4"><input type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="e.g., Physics" className="w-full p-2 border rounded" /><div className="flex justify-end gap-2"><button onClick={handleAddSubject} className="px-4 py-2 bg-indigo-500 text-white rounded">Add Subject</button></div></div>
            </Modal>
        </div>
    );
};

const MarksEntryTab: React.FC = () => {
    const { activeStudents, exams, subjects, addBulkAcademicRecords } = useSchoolData();
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [marks, setMarks] = useState<Map<string, { obtainedScore: string; maxScore: string }>>(new Map());

    const studentClasses = useMemo(() => [...new Set(activeStudents.map(s => s.class))].sort(), [activeStudents]);
    
    const studentsInClass = useMemo(() => activeStudents.filter(s => s.class === selectedClass), [activeStudents, selectedClass]);

    useEffect(() => {
        const newMarks = new Map<string, { obtainedScore: string; maxScore: string }>();
        if (selectedClass && selectedExam && selectedSubject) {
            studentsInClass.forEach(student => {
                const existingRecord = student.academicRecords.find(r => r.examId === selectedExam && r.subjectId === selectedSubject);
                newMarks.set(student.id, { 
                    obtainedScore: existingRecord?.obtainedScore.toString() || '',
                    maxScore: existingRecord?.maxScore.toString() || '100'
                });
            });
        }
        setMarks(newMarks);
    }, [selectedClass, selectedExam, selectedSubject, studentsInClass]);

    const handleMarkChange = (studentId: string, field: 'obtainedScore' | 'maxScore', value: string) => {
        setMarks(prev => new Map(prev).set(studentId, { ...prev.get(studentId)!, [field]: value }));
    };

    const handleSaveMarks = () => {
        const recordsToSave: Omit<AcademicRecord, 'id'>[] = [];
        for (const [studentId, scores] of marks.entries()) {
            if (scores.obtainedScore && scores.maxScore) {
                recordsToSave.push({
                    studentId,
                    examId: selectedExam,
                    subjectId: selectedSubject,
                    obtainedScore: parseFloat(scores.obtainedScore),
                    maxScore: parseFloat(scores.maxScore),
                });
            }
        }
        if (recordsToSave.length > 0) {
            addBulkAcademicRecords(recordsToSave);
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
             <h3 className="text-xl font-bold">Enter Marks</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="p-2 border rounded"><option value="">Select Class</option>{studentClasses.map(c => <option key={c} value={c}>{c}</option>)}</select>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="p-2 border rounded"><option value="">Select Exam</option>{exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
                <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} className="p-2 border rounded"><option value="">Select Subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </div>
            {selectedClass && selectedExam && selectedSubject && (
                <div className="space-y-4 pt-4">
                    <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr><th className="px-6 py-3">Student Name</th><th className="px-6 py-3">Obtained Marks</th><th className="px-6 py-3">Max Marks</th></tr></thead><tbody>{studentsInClass.map(student => <tr key={student.id} className="border-b dark:border-gray-700">
                            <td className="px-6 py-4">{student.name}</td>
                            <td className="px-6 py-4"><input type="number" value={marks.get(student.id)?.obtainedScore || ''} onChange={e => handleMarkChange(student.id, 'obtainedScore', e.target.value)} className="w-24 p-1 border rounded" /></td>
                            <td className="px-6 py-4"><input type="number" value={marks.get(student.id)?.maxScore || ''} onChange={e => handleMarkChange(student.id, 'maxScore', e.target.value)} className="w-24 p-1 border rounded" /></td>
                        </tr>)}</tbody></table>
                    </div>
                    <button onClick={handleSaveMarks} className="w-full px-4 py-2 bg-green-500 text-white rounded-lg">Save Marks</button>
                </div>
            )}
        </div>
    );
};

const GradeBookTab: React.FC = () => {
    const { students, exams, subjects } = useSchoolData();
    const [classFilter, setClassFilter] = useState('');
    const [examFilter, setExamFilter] = useState('');

    const studentClasses = useMemo(() => [...new Set(students.map(s => s.class))].sort(), [students]);

    const allRecords = useMemo(() => {
        return students.flatMap(student =>
            student.academicRecords.map(record => ({
                studentName: student.name,
                studentClass: student.class,
                ...record,
            }))
        ).filter(r => (classFilter ? r.studentClass === classFilter : true) && (examFilter ? r.examId === examFilter : true));
    }, [students, classFilter, examFilter]);

    return (
         <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
            <h3 className="text-xl font-bold">Grade Book</h3>
            <div className="flex gap-4">
                 <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="p-2 border rounded"><option value="">All Classes</option>{studentClasses.map(c => <option key={c} value={c}>{c}</option>)}</select>
                 <select value={examFilter} onChange={e => setExamFilter(e.target.value)} className="p-2 border rounded"><option value="">All Exams</option>{exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
            </div>
             <div className="overflow-x-auto max-h-[60vh]"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr>
                <th className="px-6 py-3">Student</th><th className="px-6 py-3">Class</th><th className="px-6 py-3">Exam</th><th className="px-6 py-3">Subject</th><th className="px-6 py-3">Score</th><th className="px-6 py-3">Percentage</th>
            </tr></thead><tbody>{allRecords.map(r => <tr key={r.id} className="border-b dark:border-gray-700">
                <td className="px-6 py-4">{r.studentName}</td><td className="px-6 py-4">{r.studentClass}</td>
                <td className="px-6 py-4">{exams.find(e => e.id === r.examId)?.name}</td><td className="px-6 py-4">{subjects.find(s => s.id === r.subjectId)?.name}</td>
                <td className="px-6 py-4">{r.obtainedScore}/{r.maxScore}</td><td className="px-6 py-4 font-semibold">{((r.obtainedScore / r.maxScore) * 100).toFixed(1)}%</td>
            </tr>)}</tbody></table></div>
        </div>
    );
};


const Academics: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('marksEntry');
    return (
        <div className="space-y-6">
            {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Academics</h1> */}

            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('marksEntry')} className={`${activeTab === 'marksEntry' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Marks Entry</button>
                    <button onClick={() => setActiveTab('gradeBook')} className={`${activeTab === 'gradeBook' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Grade Book</button>
                    <button onClick={() => setActiveTab('settings')} className={`${activeTab === 'settings' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Settings</button>
                </nav>
            </div>
            
            <div>
                {activeTab === 'marksEntry' && <MarksEntryTab />}
                {activeTab === 'gradeBook' && <GradeBookTab />}
                {activeTab === 'settings' && <SettingsTab />}
            </div>
        </div>
    );
};

export default Academics;
