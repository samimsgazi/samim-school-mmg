
import React, { useState, useMemo, useEffect } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Student, Staff, AttendanceRecord, StudentLeaveRecord, Holiday } from '../types';

type Tab = 'dashboard' | 'student' | 'staff' | 'leave' | 'reports';

const TodayDashboardTab: React.FC = () => {
    const { students, activeStudents, staff, activeStaff } = useSchoolData();
    const todaysLog = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const staffLog = staff.flatMap(s => s.attendance.filter(a => a.date === today).map(a => ({ ...a, personName: s.name, personId: s.id, type: 'Staff' })));
        const studentLog = students.flatMap(s => s.attendance.filter(a => a.date === today).map(a => ({ ...a, personName: s.name, personId: s.id, type: 'Student' })));
        return [...staffLog, ...studentLog].sort((a,b) => a.personName.localeCompare(b.personName));
    }, [staff, students]);

    const todaysAnalytics = useMemo(() => {
        const studentPresent = todaysLog.filter(l => l.type === 'Student' && l.status === 'Present').length;
        const studentAttendancePercentage = activeStudents.length > 0 ? (studentPresent / activeStudents.length) * 100 : 0;
        
        const staffPresent = todaysLog.filter(l => l.type === 'Staff' && l.status === 'Present').length;
        const staffAttendancePercentage = activeStaff.length > 0 ? (staffPresent / activeStaff.length) * 100 : 0;

        const notPresentStudents = activeStudents.filter(s => !todaysLog.some(l => l.personId === s.id && l.status === 'Present'));
        const onLeaveOrAbsent = todaysLog.filter(l => l.status !== 'Present');

        return { studentAttendancePercentage, staffAttendancePercentage, notPresentStudents, onLeaveOrAbsent };
    }, [todaysLog, activeStudents, activeStaff]);

    return (
         <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
             <h3 className="text-xl font-bold mb-4">Today's Analytics ({new Date().toLocaleDateString()})</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                    <p className="text-lg text-gray-500 dark:text-gray-400">Student Attendance</p>
                    <p className="text-3xl font-bold text-indigo-500">{todaysAnalytics.studentAttendancePercentage.toFixed(1)}%</p>
                </div>
                <div className="text-center">
                    <p className="text-lg text-gray-500 dark:text-gray-400">Staff Attendance</p>
                    <p className="text-3xl font-bold text-sky-500">{todaysAnalytics.staffAttendancePercentage.toFixed(1)}%</p>
                </div>
                 <div className="text-sm">
                    <p className="font-semibold mb-1">Absent / On Leave:</p>
                    {todaysAnalytics.onLeaveOrAbsent.length === 0 && todaysAnalytics.notPresentStudents.length === 0 ? <p className="text-xs text-gray-500">Everyone is present.</p> : (
                        <ul className="text-xs list-disc list-inside max-h-24 overflow-y-auto">
                            {todaysAnalytics.onLeaveOrAbsent.map(p => <li key={p.id}>{p.personName} ({p.status})</li>)}
                            {todaysAnalytics.notPresentStudents.map(s => <li key={s.id}>{s.name} (Absent)</li>)}
                        </ul>
                    )}
                </div>
             </div>
        </div>
    );
};

const AttendanceCalendarSelector: React.FC<{
    currentDate: Date;
    changeMonth: (offset: number) => void;
    selectedDate: string;
    setSelectedDate: (date: string) => void;
    markedDates: Set<string>;
    holidays: Holiday[];
}> = ({ currentDate, changeMonth, selectedDate, setSelectedDate, markedDates, holidays }) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const holidaysByDate = useMemo(() => {
        const map = new Map<string, string>();
        holidays.forEach(h => map.set(h.date, h.name));
        return map;
    }, [holidays]);

    const renderDays = () => {
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-start-${i}`} className="p-1 sm:p-2 border bg-gray-50 dark:bg-gray-800/50"></div>);
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = new Date(year, month, day).toISOString().split('T')[0];
            const holidayName = holidaysByDate.get(dateStr);
            const isSelected = dateStr === selectedDate;
            const isMarked = markedDates.has(dateStr);

            let dayClass = 'cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 relative';
            if (isSelected) dayClass += ' bg-indigo-500 text-white font-bold';
            else if (holidayName) dayClass += ' bg-sky-200 dark:bg-sky-800 text-sky-900 dark:text-sky-100 font-bold cursor-not-allowed';
            else dayClass += ' bg-white dark:bg-gray-700';

            days.push(
                <div key={day} onClick={() => !holidayName && setSelectedDate(dateStr)} title={holidayName} className={`p-1 sm:p-2 border text-center text-xs sm:text-sm ${dayClass}`}>
                    {day}
                    {isMarked && !isSelected && <div className="absolute bottom-1 right-1 w-2 h-2 bg-green-500 rounded-full"></div>}
                </div>
            );
        }
        return days;
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <button onClick={() => changeMonth(-1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-600 rounded">&lt;</button>
                <h3 className="font-bold text-center">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={() => changeMonth(1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-600 rounded">&gt;</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-sm">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="font-semibold text-center text-xs sm:text-sm">{d}</div>)}
                {renderDays()}
            </div>
        </div>
    );
};


const StudentAttendanceTab: React.FC = () => {
    const { activeStudents, addBulkStudentAttendance, holidays } = useSchoolData();
    const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedClass, setSelectedClass] = useState('');
    const [bulkAttendance, setBulkAttendance] = useState<Map<string, AttendanceRecord['status']>>(new Map());
    
    const studentClasses = useMemo(() => [...new Set(activeStudents.map(s => s.class))].sort(), [activeStudents]);
    const isHoliday = useMemo(() => holidays.some(h => h.date === selectedDate), [holidays, selectedDate]);
    
    const studentsInClass = useMemo(() => activeStudents.filter(s => s.class === selectedClass), [activeStudents, selectedClass]);

    const markedDatesForClass = useMemo(() => {
        const dates = new Set<string>();
        if (!selectedClass) return dates;

        const dateCounts = new Map<string, number>();
        activeStudents.filter(s => s.class === selectedClass).forEach(student => {
            student.attendance.forEach(att => {
                dateCounts.set(att.date, (dateCounts.get(att.date) || 0) + 1);
            });
        });

        dateCounts.forEach((count, date) => {
            if (count === studentsInClass.length) {
                dates.add(date);
            }
        });
        return dates;
    }, [activeStudents, selectedClass, studentsInClass.length]);

    useEffect(() => {
        if (selectedClass) {
            const newBulkAttendance = new Map<string, AttendanceRecord['status']>();
            studentsInClass.forEach(s => {
                const existingRecord = s.attendance.find(a => a.date === selectedDate);
                const approvedLeave = s.leaveRecords.find(l => l.status === 'Approved' && selectedDate >= l.startDate && selectedDate <= l.endDate);
                newBulkAttendance.set(s.id, existingRecord?.status || (approvedLeave ? 'Leave' : 'Present'));
            });
            setBulkAttendance(newBulkAttendance);
        } else {
            setBulkAttendance(new Map());
        }
    }, [selectedClass, selectedDate, studentsInClass]);
    
    const liveSummary = useMemo(() => {
        let present = 0, absent = 0, onLeave = 0;
        bulkAttendance.forEach(status => {
            if (status === 'Present') present++;
            else if (status === 'Absent') absent++;
            else if (status === 'Leave') onLeave++;
        });
        return { present, absent, onLeave };
    }, [bulkAttendance]);

    const handleBulkStatusChange = (studentId: string, status: AttendanceRecord['status']) => setBulkAttendance(prev => new Map(prev).set(studentId, status));
    const handleSaveBulkAttendance = () => {
        const attendanceData = Array.from(bulkAttendance.entries()).map(([studentId, status]) => ({ studentId, date: selectedDate, status }));
        addBulkStudentAttendance(attendanceData);
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"><option value="">Select Class to Begin</option>{studentClasses.map(c => <option key={c} value={c}>{c}</option>)}</select>
                    {selectedClass && <AttendanceCalendarSelector currentDate={currentMonthDate} changeMonth={(offset) => setCurrentMonthDate(prev => { const d = new Date(prev); d.setMonth(d.getMonth() + offset); return d; })} selectedDate={selectedDate} setSelectedDate={setSelectedDate} markedDates={markedDatesForClass} holidays={holidays} />}
                </div>
                {selectedClass && (
                    <div className="space-y-2">
                        <h4 className="font-bold">Mark Attendance for {selectedClass} on {new Date(selectedDate).toLocaleDateString()}</h4>
                        {isHoliday ? <div className="text-center p-4 bg-yellow-100 text-yellow-800 rounded">This day is a holiday. Attendance cannot be marked.</div> :
                        <>
                            <div className="grid grid-cols-3 gap-2 text-center text-sm p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                <div><span className="font-bold block text-green-500">{liveSummary.present}</span><span className="text-xs">Present</span></div>
                                <div><span className="font-bold block text-red-500">{liveSummary.absent}</span><span className="text-xs">Absent</span></div>
                                <div><span className="font-bold block text-yellow-500">{liveSummary.onLeave}</span><span className="text-xs">On Leave</span></div>
                            </div>
                            <div className="overflow-y-auto max-h-72 border dark:border-gray-700 rounded-md">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr><th className="px-6 py-3">Student Name</th><th className="px-6 py-3">Status</th></tr></thead>
                                    <tbody>
                                    {studentsInClass.map(student => (
                                        <tr key={student.id} className="border-b dark:border-gray-700">
                                            <td className="px-6 py-4">{student.name}</td>
                                            <td className="px-6 py-4"><select value={bulkAttendance.get(student.id) || 'Present'} onChange={e => handleBulkStatusChange(student.id, e.target.value as any)} className="p-1 border rounded text-xs bg-white dark:bg-gray-800"><option value="Present">Present</option><option value="Absent">Absent</option><option value="Leave">Leave</option></select></td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                             <button onClick={handleSaveBulkAttendance} className="w-full mt-2 px-4 py-2 bg-green-500 text-white rounded-lg">Save Attendance</button>
                        </>
                        }
                    </div>
                )}
            </div>
        </div>
    );
};

const StaffAttendanceTab: React.FC = () => {
    const { activeStaff, addBulkStaffAttendance, holidays } = useSchoolData();
    const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [bulkAttendance, setBulkAttendance] = useState<Map<string, AttendanceRecord['status']>>(new Map());
    
    const isHoliday = useMemo(() => holidays.some(h => h.date === selectedDate), [holidays, selectedDate]);

    const markedDatesForStaff = useMemo(() => {
        const dates = new Set<string>();
        const dateCounts = new Map<string, number>();
        activeStaff.forEach(staffMember => {
            staffMember.attendance.forEach(att => {
                dateCounts.set(att.date, (dateCounts.get(att.date) || 0) + 1);
            });
        });
        dateCounts.forEach((count, date) => {
            if (count === activeStaff.length) {
                dates.add(date);
            }
        });
        return dates;
    }, [activeStaff]);

    useEffect(() => {
        const newBulkAttendance = new Map<string, AttendanceRecord['status']>();
        activeStaff.forEach(s => {
            const existingRecord = s.attendance.find(a => a.date === selectedDate);
            const approvedLeave = s.leaveRecords.find(l => l.status === 'Approved' && selectedDate >= l.startDate && selectedDate <= l.endDate);
            newBulkAttendance.set(s.id, existingRecord?.status || (approvedLeave ? 'Leave' : 'Present'));
        });
        setBulkAttendance(newBulkAttendance);
    }, [selectedDate, activeStaff]);

    const liveSummary = useMemo(() => {
        let present = 0, absent = 0, onLeave = 0;
        bulkAttendance.forEach(status => {
            if (status === 'Present') present++;
            else if (status === 'Absent') absent++;
            else if (status === 'Leave') onLeave++;
        });
        return { present, absent, onLeave };
    }, [bulkAttendance]);

    const handleBulkStatusChange = (staffId: string, status: AttendanceRecord['status']) => setBulkAttendance(prev => new Map(prev).set(staffId, status));
    const handleSaveBulkAttendance = () => {
        const attendanceData = Array.from(bulkAttendance.entries()).map(([staffId, status]) => ({ staffId, date: selectedDate, status }));
        addBulkStaffAttendance(attendanceData);
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div><AttendanceCalendarSelector currentDate={currentMonthDate} changeMonth={(offset) => setCurrentMonthDate(prev => { const d = new Date(prev); d.setMonth(d.getMonth() + offset); return d; })} selectedDate={selectedDate} setSelectedDate={setSelectedDate} markedDates={markedDatesForStaff} holidays={holidays} /></div>
                <div className="space-y-2">
                    <h4 className="font-bold">Mark Attendance for Staff on {new Date(selectedDate).toLocaleDateString()}</h4>
                    {isHoliday ? <div className="text-center p-4 bg-yellow-100 text-yellow-800 rounded">This day is a holiday. Attendance cannot be marked.</div> :
                    <>
                        <div className="grid grid-cols-3 gap-2 text-center text-sm p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <div><span className="font-bold block text-green-500">{liveSummary.present}</span><span className="text-xs">Present</span></div>
                            <div><span className="font-bold block text-red-500">{liveSummary.absent}</span><span className="text-xs">Absent</span></div>
                            <div><span className="font-bold block text-yellow-500">{liveSummary.onLeave}</span><span className="text-xs">On Leave</span></div>
                        </div>
                        <div className="overflow-y-auto max-h-72 border dark:border-gray-700 rounded-md">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr><th className="px-6 py-3">Staff Name</th><th className="px-6 py-3">Status</th></tr></thead>
                                <tbody>
                                {activeStaff.map(staffMember => (
                                    <tr key={staffMember.id} className="border-b dark:border-gray-700">
                                        <td className="px-6 py-4">{staffMember.name}</td>
                                        <td className="px-6 py-4"><select value={bulkAttendance.get(staffMember.id) || 'Present'} onChange={e => handleBulkStatusChange(staffMember.id, e.target.value as any)} className="p-1 border rounded text-xs bg-white dark:bg-gray-800"><option value="Present">Present</option><option value="Absent">Absent</option><option value="Leave">Leave</option></select></td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                            <button onClick={handleSaveBulkAttendance} className="w-full mt-2 px-4 py-2 bg-green-500 text-white rounded-lg">Save Staff Attendance</button>
                    </>
                    }
                </div>
            </div>
        </div>
    );
};

const LeaveRequestsTab: React.FC = () => {
    const { students, updateStudentLeaveRecordStatus } = useSchoolData();
    const pendingLeaves = useMemo(() => {
        return students.flatMap(s => s.leaveRecords.filter(lr => lr.status === 'Pending').map(lr => ({ ...lr, studentName: s.name, studentId: s.id })));
    }, [students]);

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
            <h3 className="text-xl font-bold">Pending Student Leave Requests ({pendingLeaves.length})</h3>
            {pendingLeaves.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">Student</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Reason</th><th className="px-6 py-3">Actions</th></tr></thead>
                        <tbody>{pendingLeaves.map(lr => <tr key={lr.id} className="border-b dark:border-gray-700">
                            <td className="px-6 py-4">{lr.studentName}</td><td className="px-6 py-4">{lr.startDate} to {lr.endDate}</td><td className="px-6 py-4">{lr.reason}</td>
                            <td className="px-6 py-4 flex gap-2"><button onClick={() => updateStudentLeaveRecordStatus(lr.studentId, lr.id, 'Approved')} className="px-2 py-1 text-xs bg-green-500 text-white rounded">Approve</button><button onClick={() => updateStudentLeaveRecordStatus(lr.studentId, lr.id, 'Rejected')} className="px-2 py-1 text-xs bg-red-500 text-white rounded">Reject</button></td>
                        </tr>)}</tbody>
                    </table>
                </div>
            ) : <p className="text-gray-500 dark:text-gray-300">No pending leave requests.</p>}
        </div>
    );
};

const ReportsSettingsTab: React.FC = () => {
    const { students, holidays, addHoliday, deleteHoliday, addToast } = useSchoolData();
    const [holidayForm, setHolidayForm] = useState({ name: '', date: '' });
    const [reportFilters, setReportFilters] = useState({ class: '', startDate: '', endDate: '' });
    const [reportData, setReportData] = useState<any[] | null>(null);

    const studentClasses = useMemo(() => [...new Set(students.map(s => s.class))].sort(), [students]);

    const handleGenerateReport = () => {
        const { class: selectedClass, startDate, endDate } = reportFilters;
        if (!selectedClass || !startDate || !endDate) { addToast("error", "Please select class and date range."); return; }
        
        const studentsInClass = students.filter(s => s.class === selectedClass);
        const report = studentsInClass.map(s => {
            let present = 0, absent = 0, onLeave = 0;
            s.attendance.forEach(a => {
                if (a.date >= startDate && a.date <= endDate) {
                    if (a.status === 'Present') present++;
                    else if (a.status === 'Absent') absent++;
                    else if (a.status === 'Leave') onLeave++;
                }
            });
            const total = present + absent + onLeave;
            return { name: s.name, present, absent, onLeave, total, percentage: total > 0 ? (present / total) * 100 : 0 };
        });
        setReportData(report);
    };

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Attendance Report</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select value={reportFilters.class} onChange={e => setReportFilters(p => ({ ...p, class: e.target.value }))} className="p-2 border rounded"><option value="">Select Class</option>{studentClasses.map(c => <option key={c} value={c}>{c}</option>)}</select>
                    <input type="date" value={reportFilters.startDate} onChange={e => setReportFilters(p => ({ ...p, startDate: e.target.value }))} className="p-2 border rounded" />
                    <input type="date" value={reportFilters.endDate} onChange={e => setReportFilters(p => ({ ...p, endDate: e.target.value }))} className="p-2 border rounded" />
                    <button onClick={handleGenerateReport} className="px-4 py-2 bg-blue-500 text-white rounded">Generate Report</button>
                </div>
                {reportData && (
                     <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">Student</th><th className="px-6 py-3">Present</th><th className="px-6 py-3">Absent</th><th className="px-6 py-3">Leave</th><th className="px-6 py-3">Percentage</th></tr></thead><tbody>
                        {reportData.map(r => <tr key={r.name} className="border-b dark:border-gray-700">
                            <td className="px-6 py-4">{r.name}</td><td className="px-6 py-4">{r.present}</td><td className="px-6 py-4">{r.absent}</td><td className="px-6 py-4">{r.onLeave}</td><td className="px-6 py-4">{r.percentage.toFixed(1)}%</td>
                        </tr>)}
                        </tbody></table>
                    </div>
                )}
            </div>
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                <h3 className="text-xl font-bold">Manage Holidays</h3>
                <form onSubmit={e => { e.preventDefault(); addHoliday(holidayForm); setHolidayForm({ name: '', date: '' }); }} className="flex gap-4">
                    <input type="text" value={holidayForm.name} onChange={e => setHolidayForm(p => ({...p, name: e.target.value}))} placeholder="Holiday Name" required className="w-full p-2 border rounded" />
                    <input type="date" value={holidayForm.date} onChange={e => setHolidayForm(p => ({...p, date: e.target.value}))} required className="p-2 border rounded" />
                    <button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded">Add</button>
                </form>
                <ul className="space-y-2">{holidays.map(h => <li key={h.id} className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-700 rounded"><span>{h.name} ({new Date(h.date).toLocaleDateString()})</span><button onClick={() => deleteHoliday(h.id)} className="text-red-500 text-xs">Delete</button></li>)}</ul>
            </div>
        </div>
    );
};


const AttendanceScanner: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    return (
        <div className="space-y-6">
            {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Attendance</h1> */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('dashboard')} className={`${activeTab === 'dashboard' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Dashboard</button>
                    <button onClick={() => setActiveTab('student')} className={`${activeTab === 'student' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Student Attendance</button>
                    <button onClick={() => setActiveTab('staff')} className={`${activeTab === 'staff' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Staff Attendance</button>
                    <button onClick={() => setActiveTab('leave')} className={`${activeTab === 'leave' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Leave Requests</button>
                    <button onClick={() => setActiveTab('reports')} className={`${activeTab === 'reports' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Reports & Settings</button>
                </nav>
            </div>
            {activeTab === 'dashboard' && <TodayDashboardTab />}
            {activeTab === 'student' && <StudentAttendanceTab />}
            {activeTab === 'staff' && <StaffAttendanceTab />}
            {activeTab === 'leave' && <LeaveRequestsTab />}
            {activeTab === 'reports' && <ReportsSettingsTab />}
        </div>
    );
};

export default AttendanceScanner;
