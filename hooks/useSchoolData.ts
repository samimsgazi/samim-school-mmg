
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Student, Staff, CommitteeMember, Transaction, TransactionType, IncomeCategory, ExpenseCategory, Meeting, ActionItem, AcademicRecord, PerformanceReview, AttendanceRecord, EmergencyContact, HealthRecord, Book, LibraryLoan, FeeStructure, FeeItem, Exam, Subject, StudentLeaveRecord, Holiday, LeaveRecord, PayrollRun, PayrollItem, PayrollAdjustment, SchoolDataContextType, AppNotification, User, AppSettings, ToastMessage, Event, Language } from '../types';

const SchoolDataContext = createContext<SchoolDataContextType | undefined>(undefined);

const initialFeeStructures: FeeStructure[] = [
    {
        id: 'FS001', name: 'Standard - Grade 10', description: 'Standard fee structure for 10th grade students.',
        items: [
            { id: 'FI001', name: 'Tuition Fee', amount: 3500 },
            { id: 'FI002', name: 'Library Fee', amount: 200 },
            { id: 'FI003', name: 'Lab Fee', amount: 300 },
        ],
        totalAmount: 4000
    },
    {
        id: 'FS002', name: 'Science Stream - Grade 12', description: 'Fee structure for 12th grade science stream students.',
        items: [
            { id: 'FI004', name: 'Tuition Fee', amount: 4500 },
            { id: 'FI005', name: 'Library Fee', amount: 250 },
            { id: 'FI006', name: 'Physics Lab Fee', amount: 500 },
            { id: 'FI007', name: 'Chemistry Lab Fee', amount: 500 },
        ],
        totalAmount: 5750
    }
];

const initialExams: Exam[] = [
    { id: 'EXM001', name: 'Term 1' },
    { id: 'EXM002', name: 'Term 2' },
    { id: 'EXM003', name: 'Final Exam' },
];

const initialSubjects: Subject[] = [
    { id: 'SUB001', name: 'Science' },
    { id: 'SUB002', name: 'Math' },
    { id: 'SUB003', name: 'English' },
];

const initialStudents: Student[] = [
  { 
    id: 'S001', name: 'Alice Johnson', class: '10A', rollNumber: '1', admissionDate: '2023-04-01', dateOfBirth: '2015-05-20',
    parent: { name: 'John Johnson', relation: 'Father' }, mobileNumber: '123-456-7890', address: '123 Main St, Cityville',
    identity: { aadhaarName: 'Alice Johnson', aadhaarNumber: '123456789012', aadhaarMobile: '1234567890', birthCertificateNumber: 'BCN54321' },
    relationTo: { personId: 'STF-001', personName: 'Charles Davis', personType: 'Staff', relation: 'Daughter'},
    academicRecords: [
        {id: 'AR001', studentId: 'S001', examId: 'EXM001', subjectId: 'SUB001', obtainedScore: 92, maxScore: 100},
        {id: 'AR002', studentId: 'S001', examId: 'EXM001', subjectId: 'SUB002', obtainedScore: 88, maxScore: 100},
        {id: 'AR003', studentId: 'S001', examId: 'EXM002', subjectId: 'SUB001', obtainedScore: 85, maxScore: 100},
        {id: 'AR004', studentId: 'S001', examId: 'EXM002', subjectId: 'SUB002', obtainedScore: 95, maxScore: 100},
        {id: 'AR005', studentId: 'S001', examId: 'EXM001', subjectId: 'SUB003', obtainedScore: 78, maxScore: 100},
        {id: 'AR006', studentId: 'S001', examId: 'EXM002', subjectId: 'SUB003', obtainedScore: 82, maxScore: 100},
    ],
    photoUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=200&q=80',
    attendance: [
        {id: 'AT_S_001', date: '2024-07-28', status: 'Present'},
        {id: 'AT_S_002', date: '2024-07-27', status: 'Present'},
        {id: 'AT_S_003', date: '2024-07-26', status: 'Absent'},
        {id: 'AT_S_004', date: '2024-07-25', status: 'Present'},
    ],
    status: 'Active',
    feeStructureId: 'FS001',
    emergencyContact: { name: 'John Johnson', relation: 'Father', phone: '123-456-7890' },
    healthRecords: [
        {id: 'HR001', date: '2023-09-01', type: 'Allergy', details: 'Peanut allergy, carries an EpiPen.'}
    ],
    leaveRecords: [
        {id: 'SLR001', startDate: '2024-07-20', endDate: '2024-07-21', reason: 'Family function', status: 'Approved'}
    ]
  },
  { 
    id: 'S002', name: 'Bob Williams', class: '12B', rollNumber: '5', admissionDate: '2023-05-12', dateOfBirth: '2006-08-15',
    parent: { name: 'Maria Williams', relation: 'Mother' }, mobileNumber: '987-654-3210', address: '456 Oak Ave, Townburg',
    identity: { aadhaarName: 'Bob Williams', aadhaarNumber: '210987654321', aadhaarMobile: '9876543210', voterId: 'VTRID98765', panNumber: 'FGHIJ6789K' },
    bankDetails: { accountNumber: '987654321098', ifscCode: 'BANK0000002'},
    academicRecords: [],
    photoUrl: 'https://images.unsplash.com/photo-1504279237385-2c8579d67843?w=200&q=80',
    attendance: [],
    status: 'Active',
    feeStructureId: 'FS002',
    emergencyContact: { name: 'Maria Williams', relation: 'Mother', phone: '987-654-3210' },
    healthRecords: [],
    leaveRecords: []
  },
];

const initialTransactions: Transaction[] = [
  { id: 'T001', type: TransactionType.INCOME, category: IncomeCategory.STUDENT_FEE, studentId: 'S001', studentName: 'Alice Johnson', payerOrPayeeName: 'John Johnson', amount: 4000, date: '2024-07-15', description: 'July Tuition Fee' },
  { id: 'T003', type: TransactionType.INCOME, category: IncomeCategory.GRANT, payerOrPayeeName: 'Educational Trust', amount: 50000, date: '2024-06-20', description: 'Annual Grant' },
  { id: 'T004', type: TransactionType.INCOME, category: IncomeCategory.COMMITTEE, committeeMemberId: 'CME-001', committeeMemberName: 'Mr. Smith', payerOrPayeeName: 'Mr. Smith', amount: 10000, date: '2024-05-10', description: 'Committee Contribution' },
  { id: 'T005', type: TransactionType.INCOME, category: IncomeCategory.STAFF, staffId: 'STF-001', staffName: 'Charles Davis', payerOrPayeeName: 'Faculty Fund', amount: 2500, date: '2024-07-01', description: 'Staff Contribution' },
  { id: 'E001', type: TransactionType.EXPENSE, category: ExpenseCategory.TEACHER_SALARY, staffId: 'STF-001', staffName: 'Charles Davis', payerOrPayeeName: 'Charles Davis', amount: 15000, date: '2024-07-05', description: 'July Salary' },
  { id: 'E002', type: TransactionType.EXPENSE, category: ExpenseCategory.MEALS, payerOrPayeeName: 'Catering Service', amount: 8000, date: '2024-07-10', description: 'July Mid-day Meals' },
  { id: 'E003', type: TransactionType.EXPENSE, category: ExpenseCategory.OTHER, payerOrPayeeName: 'Stationery Shop', amount: 1500, date: '2024-07-02', description: 'Office Supplies' },
];


const initialStaff: Staff[] = [
    { 
      id: 'STF-001', name: 'Charles Davis', role: 'Principal', joiningDate: '2018-08-01', monthlySalary: 25000, 
      mobileNumber: '555-0101', address: '789 Pine Rd, Cityville',
      identity: { aadhaarName: 'Charles Davis', aadhaarNumber: '345678901234', aadhaarMobile: '5550101', voterId: 'VTRID12345', panNumber: 'ABCDE1234F' },
      bankDetails: { accountNumber: '123456789012', ifscCode: 'BANK0000001'},
      performanceReviews: [{ id: 'PR001', date: '2024-06-15', reviewer: 'School Board', rating: 5, comments: 'Excellent leadership and strategic planning.' }],
      attendance: [{ id: 'AT001', date: '2024-07-28', status: 'Present'}],
      photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80',
      status: 'Active',
      leaveRecords: [],
    },
    { 
      id: 'STF-002', name: 'Diana Miller', role: 'Teacher', joiningDate: '2020-09-15', monthlySalary: 20000, subject: 'Math',
      mobileNumber: '555-0102', address: '101 Maple Ln, Townburg',
      identity: { aadhaarName: 'Diana Miller', aadhaarNumber: '456789012345', aadhaarMobile: '5550102', voterId: 'VTRID67890', panNumber: 'BCDEF2345G' },
      bankDetails: { accountNumber: '234567890123', ifscCode: 'BANK0000001'},
      performanceReviews: [],
      attendance: [],
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
      status: 'Active',
      leaveRecords: [],
    },
];

const initialCommittee: CommitteeMember[] = [
    { 
      id: 'CME-001', name: 'Mr. Smith', position: 'Chairman', mobileNumber: '555-0201', address: '212 Birch Blvd, Cityville',
      identity: { aadhaarName: 'John Smith', aadhaarNumber: '567890123456', aadhaarMobile: '5550201', voterId: 'VTRID11223', panNumber: 'CDEFG3456H' },
      bankDetails: { accountNumber: '345678901234', ifscCode: 'BANK0000003'},
      photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80',
      status: 'Active',
    },
    { 
      id: 'CME-002', name: 'Mrs. Jones', position: 'Treasurer', mobileNumber: '555-0202', address: '333 Cedar Ave, Townburg',
      identity: { aadhaarName: 'Jane Jones', aadhaarNumber: '678901234567', aadhaarMobile: '5550202', voterId: 'VTRID44556', panNumber: 'DEFG H4567I' },
      bankDetails: { accountNumber: '456789012345', ifscCode: 'BANK0000004'},
      photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80',
      status: 'Active',
    },
];

const initialMeetings: Meeting[] = [
    {
        id: 'M001',
        date: '2024-08-15',
        title: 'Quarterly Review Meeting',
        attendees: ['CME-001', 'CME-002'],
        agenda: 'Review Q2 performance and plan for Q3.',
        minutes: 'Discussion was held on finances and upcoming events. Key decisions were made regarding the annual function.',
        actionItems: [
            { id: 'AI001', description: 'Finalize budget for annual function', status: 'In Progress' },
            { id: 'AI002', description: 'Send out circular for parent-teacher meeting', status: 'Completed' },
        ]
    },
    {
        id: 'M002',
        date: '2024-09-05',
        title: 'Annual Function Planning',
        attendees: ['CME-001'],
        agenda: 'To finalize the details of the annual school function.',
        actionItems: [
            { id: 'AI003', description: 'Book auditorium', status: 'Pending' },
        ]
    }
];

const initialBooks: Book[] = [
    { id: 'B001', title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0-06-112008-4', totalCopies: 5, availableCopies: 3 },
    { id: 'B002', title: '1984', author: 'George Orwell', isbn: '978-0-452-28423-4', totalCopies: 3, availableCopies: 3 },
    { id: 'B003', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0-7432-7356-5', totalCopies: 4, availableCopies: 4 },
];

const initialLoans: LibraryLoan[] = [
    { id: 'L001', bookId: 'B001', memberId: 'S001', memberType: 'Student', checkoutDate: '2024-07-20', dueDate: '2024-08-04' },
    { id: 'L002', bookId: 'B001', memberId: 'STF-002', memberType: 'Staff', checkoutDate: '2024-07-25', dueDate: '2024-08-09' },
];

const initialHolidays: Holiday[] = [
    { id: 'H001', date: '2024-08-15', name: 'Independence Day' },
    { id: 'H002', date: '2024-10-02', name: 'Gandhi Jayanti' },
];

const initialUser: User = {
    name: 'Admin User',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80'
};

const initialNotifications: AppNotification[] = [
    { id: 'N001', message: 'Welcome to the new Samim School Management System!', timestamp: new Date().toISOString(), read: false },
];


// Helper for generating sequential IDs
const generateNewId = (existingItems: { id: string }[], prefix: string): string => {
    const maxId = existingItems.reduce((max, item) => {
        const num = parseInt(item.id.replace(prefix, ''), 10);
        return isNaN(num) ? max : (num > max ? num : max);
    }, 0);
    return `${prefix}${(maxId + 1).toString().padStart(3, '0')}`;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('samim_auth_status') === 'true';
  });
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [staff, setStaff] = useState<Staff[]>(initialStaff);
  const [committee, setCommittee] = useState<CommitteeMember[]>(initialCommittee);
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [loans, setLoans] = useState<LibraryLoan[]>(initialLoans);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>(initialFeeStructures);
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [holidays, setHolidays] = useState<Holiday[]>(initialHolidays);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [user, setUser] = useState<User>(initialUser);
  const [settings, setSettings] = useState<AppSettings>(() => {
      const savedTheme = localStorage.getItem('school-app-theme') as 'light' | 'dark';
      const savedLang = localStorage.getItem('school-app-lang') as Language;
      return { 
          theme: savedTheme || 'light', 
          language: savedLang || 'en' 
      };
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  // Auth Management
  const login = useCallback((username: string, password: string): boolean => {
    if (username === 'admin' && password === 'admin') {
        setIsAuthenticated(true);
        localStorage.setItem('samim_auth_status', 'true');
        return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    localStorage.removeItem('samim_auth_status');
    addToast('info', settings.language === 'bn' ? 'সাফল্যের সাথে লগআউট করা হয়েছে' : 'Logged out successfully');
  }, [settings.language]);

  // Toast Management
  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Notification Management
   const addNotification = useCallback((message: string, linkTo?: string) => {
        const newNotification: AppNotification = {
            id: `N${Date.now()}`,
            message,
            timestamp: new Date().toISOString(),
            read: false,
            linkTo
        };
        setNotifications(prev => [newNotification, ...prev]);
    }, []);

  const markNotificationsAsRead = useCallback(() => {
      setNotifications(prev => prev.map(n => ({...n, read: true})));
  }, []);

  const toggleTheme = useCallback(() => {
      setSettings(prev => {
          const newTheme = prev.theme === 'light' ? 'dark' : 'light';
          localStorage.setItem('school-app-theme', newTheme);
          return { ...prev, theme: newTheme };
      });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
      setSettings(prev => {
          localStorage.setItem('school-app-lang', lang);
          return { ...prev, language: lang };
      });
  }, []);

  // Event Aggregation
  useEffect(() => {
    const holidayEvents: Event[] = holidays.map(h => ({
        id: `h-${h.id}`, title: h.name, start: h.date, color: '#10B981', type: 'holiday'
    }));
    const examEvents: Event[] = exams.map(e => ({
        id: `e-${e.id}`, title: `Exam: ${e.name}`, start: new Date(new Date().getFullYear(), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0], color: '#F59E0B', type: 'exam'
    }));
    const meetingEvents: Event[] = meetings.map(m => ({
        id: `m-${m.id}`, title: `Meeting: ${m.title}`, start: m.date, color: '#3B82F6', type: 'meeting'
    }));

    setEvents([...holidayEvents, ...examEvents, ...meetingEvents]);
  }, [holidays, exams, meetings]);
  
  const addEvent = useCallback((eventData: Omit<Event, 'id' | 'type' | 'color'>) => {
      const newEvent: Event = { ...eventData, id: `custom-${Date.now()}`, type: 'custom', color: '#6366F1' };
      setEvents(prev => [...prev, newEvent]);
      addToast('success', 'New event has been added to the calendar.');
  }, [addToast]);


  const activeStudents = students.filter(s => s.status === 'Active');
  const activeStaff = staff.filter(s => s.status === 'Active');
  const activeCommittee = committee.filter(c => c.status === 'Active');

  const addStudent = useCallback((studentData: Omit<Student, 'id'>) => {
    const newId = generateNewId(students, 'STU-');
    const newStudent: Student = { ...studentData, id: newId };
    setStudents(prev => [newStudent, ...prev]);
    addToast('success', `Student ${newStudent.name} has been added.`);
    addNotification(`New student added: ${newStudent.name}`, 'Students');
  }, [students, addToast, addNotification]);

  const updateStudentStatus = useCallback((studentId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status, exitDate, reasonForLeaving } : s));
    addToast('info', `Student status has been updated.`);
  }, [addToast]);
  
  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    let newTransaction: Transaction = { ...transaction, id: `T${Date.now()}_${Math.random()}` };

    if(transaction.studentId) {
        const student = students.find(s => s.id === transaction.studentId);
        newTransaction.studentName = student?.name;
    }
    if(transaction.staffId) {
        const staffMember = staff.find(s => s.id === transaction.staffId);
        newTransaction.staffName = staffMember?.name;
    }
    if(transaction.committeeMemberId) {
        const member = committee.find(c => c.id === transaction.committeeMemberId);
        newTransaction.committeeMemberName = member?.name;
    }

    setTransactions(prev => [newTransaction, ...prev]);
    addToast('success', `Transaction of ${newTransaction.amount} recorded.`);
  }, [students, staff, committee, addToast]);

  const addStaff = useCallback((staffMember: Omit<Staff, 'id'>) => {
    if (committee.some(c => c.name.toLowerCase() === staffMember.name.toLowerCase())) {
        addToast('error', 'A person cannot be both a staff and a committee member.');
        return;
    }
    const newId = generateNewId(staff, 'STF-');
    const newStaff: Staff = { ...staffMember, id: newId };
    setStaff(prev => [newStaff, ...prev]);
    addToast('success', `Staff member ${newStaff.name} has been added.`);
    addNotification(`New staff member added: ${newStaff.name}`, 'Staff');
  }, [committee, staff, addToast, addNotification]);

  const updateStaffStatus = useCallback((staffId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => {
    setStaff(prev => prev.map(s => s.id === staffId ? { ...s, status, exitDate, reasonForLeaving } : s));
    addToast('info', 'Staff status updated.');
  }, [addToast]);

  const addCommitteeMember = useCallback((member: Omit<CommitteeMember, 'id'>) => {
    if (staff.some(s => s.name.toLowerCase() === member.name.toLowerCase())) {
        addToast('error', 'A person cannot be both a staff and a committee member.');
        return;
    }
    const newId = generateNewId(committee, 'CME-');
    const newMember: CommitteeMember = { ...member, id: newId };
    setCommittee(prev => [newMember, ...prev]);
    addToast('success', `Committee member ${newMember.name} has been added.`);
    addNotification(`New committee member added: ${newMember.name}`, 'Committee');
  }, [staff, committee, addToast, addNotification]);

  const updateCommitteeMemberStatus = useCallback((memberId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => {
    setCommittee(prev => prev.map(c => c.id === memberId ? { ...c, status, exitDate, reasonForLeaving } : c));
    addToast('info', 'Committee member status updated.');
  }, [addToast]);

  const addMeeting = useCallback((meeting: Omit<Meeting, 'id' | 'actionItems'>) => {
    const newMeeting: Meeting = { ...meeting, id: `M${Date.now()}`, actionItems: [] };
    setMeetings(prev => [newMeeting, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    addToast('success', 'New meeting has been scheduled.');
  }, [addToast]);

  const updateMeeting = useCallback((updatedMeeting: Meeting) => {
    setMeetings(prev => prev.map(m => m.id === updatedMeeting.id ? updatedMeeting : m));
    addToast('info', 'Meeting details updated.');
  }, [addToast]);
  
  const addActionItem = useCallback((meetingId: string, actionItem: Omit<ActionItem, 'id' | 'status'>) => {
    setMeetings(prev => prev.map(m => {
        if (m.id === meetingId) {
            const newActionItem: ActionItem = { ...actionItem, id: `AI${Date.now()}`, status: 'Pending' };
            return { ...m, actionItems: [...m.actionItems, newActionItem] };
        }
        return m;
    }));
    addToast('success', 'New action item added.');
  }, [addToast]);
  
  const updateActionItemStatus = useCallback((meetingId: string, actionItemId: string, status: ActionItem['status']) => {
    setMeetings(prev => prev.map(m => {
        if (m.id === meetingId) {
            return { ...m, actionItems: m.actionItems.map(ai => ai.id === actionItemId ? { ...ai, status } : ai) };
        }
        return m;
    }));
  }, []);

  const addAcademicRecord = useCallback((studentId: string, record: Omit<AcademicRecord, 'id' | 'studentId'>) => {
    setStudents(prev => prev.map(s => {
        if (s.id === studentId) {
            const newRecord: AcademicRecord = { ...record, studentId, id: `AC${Date.now()}`};
            return { ...s, academicRecords: [...(s.academicRecords || []), newRecord] };
        }
        return s;
    }));
  }, []);

  const addBulkAcademicRecords = useCallback((records: Omit<AcademicRecord, 'id'>[]) => {
      setStudents(prevStudents => {
          const studentsToUpdate = new Map<string, Student>();
          
          records.forEach(record => {
              const student = studentsToUpdate.get(record.studentId) || prevStudents.find(s => s.id === record.studentId);
              if (student) {
                  const updatedRecords = [...student.academicRecords];
                  const existingIndex = updatedRecords.findIndex(r => r.examId === record.examId && r.subjectId === record.subjectId);
                  if (existingIndex !== -1) {
                      updatedRecords[existingIndex] = { ...updatedRecords[existingIndex], ...record, studentId: student.id };
                  } else {
                      updatedRecords.push({ ...record, id: `AC_${Date.now()}_${Math.random()}`, studentId: student.id});
                  }
                  studentsToUpdate.set(student.id, { ...student, academicRecords: updatedRecords });
              }
          });

          return prevStudents.map(s => studentsToUpdate.get(s.id) || s);
      });
      addToast('success', 'Marks have been saved successfully.');
  }, [addToast]);


  const addPerformanceReview = useCallback((staffId: string, review: Omit<PerformanceReview, 'id'>) => {
    setStaff(prev => prev.map(s => {
        if (s.id === staffId) {
            const newReview: PerformanceReview = { ...review, id: `PR${Date.now()}`};
            return { ...s, performanceReviews: [...(s.performanceReviews || []), newReview] };
        }
        return s;
    }));
    addToast('success', 'Performance review added.');
  }, [addToast]);

  const addAttendanceRecord = useCallback((staffId: string, record: Omit<AttendanceRecord, 'id'>) => {
    setStaff(prev => prev.map(s => {
        if (s.id === staffId) {
             const newRecord: AttendanceRecord = { ...record, id: `AT${Date.now()}`};
            return { ...s, attendance: [...(s.attendance || []), newRecord].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) };
        }
        return s;
    }));
  }, []);
  
  const addStudentAttendanceRecord = useCallback((studentId: string, record: Omit<AttendanceRecord, 'id'>) => {
    setStudents(prev => prev.map(s => {
        if (s.id === studentId) {
             const newRecord: AttendanceRecord = { ...record, id: `AT_STU_${Date.now()}`};
            return { ...s, attendance: [...(s.attendance || []), newRecord].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) };
        }
        return s;
    }));
  }, []);

   const addBulkStudentAttendance = useCallback((attendanceData: { studentId: string; date: string; status: AttendanceRecord['status'] }[]) => {
        setStudents(prevStudents => prevStudents.map(student => {
            const recordForThisStudent = attendanceData.find(ad => ad.studentId === student.id);
            if (recordForThisStudent) {
                const updatedAttendance = [...student.attendance];
                const existingRecordIndex = updatedAttendance.findIndex(ar => ar.date === recordForThisStudent.date);

                if (existingRecordIndex !== -1) {
                    updatedAttendance[existingRecordIndex].status = recordForThisStudent.status;
                } else {
                    updatedAttendance.push({
                        id: `AT_STU_${Date.now()}_${Math.random()}`,
                        ...recordForThisStudent,
                    });
                }
                return {
                    ...student,
                    attendance: updatedAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
                };
            }
            return student;
        }));
        addToast('success', 'Student attendance saved.');
    }, [addToast]);

    const addBulkStaffAttendance = useCallback((attendanceData: { staffId: string; date: string; status: AttendanceRecord['status'] }[]) => {
        setStaff(prevStaff => prevStaff.map(staffMember => {
            const recordForThisStaff = attendanceData.find(ad => ad.staffId === staffMember.id);
            if (recordForThisStaff) {
                const updatedAttendance = [...staffMember.attendance];
                const existingRecordIndex = updatedAttendance.findIndex(ar => ar.date === recordForThisStaff.date);

                if (existingRecordIndex !== -1) {
                    updatedAttendance[existingRecordIndex].status = recordForThisStaff.status;
                } else {
                    updatedAttendance.push({
                        id: `AT_STF_${Date.now()}_${Math.random()}`,
                        date: recordForThisStaff.date,
                        status: recordForThisStaff.status,
                    });
                }
                return {
                    ...staffMember,
                    attendance: updatedAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
                };
            }
            return staffMember;
        }));
        addToast('success', 'Staff attendance saved.');
    }, [addToast]);

    const generateBulkStaffExpense = useCallback((expenseData: { staffIds: string[], category: ExpenseCategory, amount: number, description: string, date: string }) => {
        expenseData.staffIds.forEach(staffId => {
            const staffMember = staff.find(s => s.id === staffId);
            if (staffMember) {
                addTransaction({
                    type: TransactionType.EXPENSE,
                    category: expenseData.category,
                    amount: expenseData.amount,
                    date: expenseData.date,
                    description: expenseData.description,
                    staffId: staffMember.id,
                    payerOrPayeeName: staffMember.name,
                });
            }
        });
    }, [staff, addTransaction]);

   const updateEmergencyContact = useCallback((studentId: string, contact: EmergencyContact) => {
        setStudents(prev => prev.map(s => s.id === studentId ? { ...s, emergencyContact: contact } : s));
        addToast('info', 'Emergency contact updated.');
    }, [addToast]);

    const addHealthRecord = useCallback((studentId: string, record: Omit<HealthRecord, 'id'>) => {
        setStudents(prev => prev.map(s => {
            if (s.id === studentId) {
                const newRecord: HealthRecord = { ...record, id: `HR${Date.now()}`};
                return { ...s, healthRecords: [...(s.healthRecords || []), newRecord] };
            }
            return s;
        }));
        addToast('success', 'Health record added.');
    }, [addToast]);

    const addBook = useCallback((bookData: Omit<Book, 'id' | 'availableCopies'>) => {
        const newId = generateNewId(books, 'B');
        const newBook: Book = { ...bookData, id: newId, availableCopies: bookData.totalCopies };
        setBooks(prev => [newBook, ...prev]);
        addToast('success', `Book "${newBook.title}" added to catalog.`);
    }, [books, addToast]);

    const checkoutBook = useCallback((bookId: string, memberId: string) => {
        const book = books.find(b => b.id === bookId);
        if (!book) { addToast('error', 'Book not found.'); return; }
        if (book.availableCopies <= 0) { addToast('error', 'No copies available.'); return; }

        const studentMember = activeStudents.find(s => s.id === memberId);
        const staffMember = activeStaff.find(s => s.id === memberId);
        const member = studentMember || staffMember;
        if (!member) { addToast('error', 'Member not found.'); return; }
        
        const memberType = studentMember ? 'Student' : 'Staff';

        if (loans.some(l => l.bookId === bookId && l.memberId === memberId && !l.returnDate)) {
             addToast('error', 'Member has already borrowed this book.'); return;
        }

        const checkoutDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(checkoutDate.getDate() + 15); // 15-day loan period

        const newLoan: LibraryLoan = {
            id: `L${Date.now()}`, bookId, memberId, memberType,
            checkoutDate: checkoutDate.toISOString().split('T')[0],
            dueDate: dueDate.toISOString().split('T')[0],
        };

        setLoans(prev => [newLoan, ...prev]);
        setBooks(prev => prev.map(b => b.id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b));
        
        addToast('success', `Checked out "${book.title}" to ${member.name}.`);
        if (new Date(newLoan.dueDate) < new Date()) {
            addNotification(`Book "${book.title}" is overdue for ${member.name}.`, 'Library');
        }
    }, [books, loans, activeStudents, activeStaff, addToast, addNotification]);

    const returnBook = useCallback((loanId: string) => {
        const loan = loans.find(l => l.id === loanId);
        if (!loan) { addToast('error', 'Loan record not found.'); return; }
        if (loan.returnDate) { addToast('info', 'Book already returned.'); return; }
        const book = books.find(b => b.id === loan.bookId);
        setLoans(prev => prev.map(l => l.id === loanId ? { ...l, returnDate: new Date().toISOString().split('T')[0] } : l));
        setBooks(prev => prev.map(b => b.id === loan.bookId ? { ...b, availableCopies: b.availableCopies + 1 } : b));
        addToast('success', `Returned "${book?.title}".`);
    }, [loans, books, addToast]);

    const addFeeStructure = useCallback((structureData: Omit<FeeStructure, 'id' | 'totalAmount'>) => {
        const newId = generateNewId(feeStructures, 'FS');
        const totalAmount = structureData.items.reduce((sum, item) => sum + item.amount, 0);
        const newStructure: FeeStructure = { 
            ...structureData, id: newId, totalAmount, 
            items: structureData.items.map((item, index) => ({...item, id: `FI-${newId}-${index}`})) 
        };
        setFeeStructures(prev => [...prev, newStructure]);
        addToast('success', 'New fee structure created.');
    }, [feeStructures, addToast]);

    const updateFeeStructure = useCallback((updatedStructure: FeeStructure) => {
        const totalAmount = updatedStructure.items.reduce((sum, item) => sum + item.amount, 0);
        const newItems = updatedStructure.items.map((item, index) => ({...item, id: item.id || `FI-${updatedStructure.id}-${index}`}));
        setFeeStructures(prev => prev.map(fs => fs.id === updatedStructure.id ? { ...updatedStructure, items: newItems, totalAmount } : fs));
        addToast('info', 'Fee structure updated.');
    }, [addToast]);

    const deleteFeeStructure = useCallback((structureId: string) => {
        setStudents(prev => prev.map(s => s.feeStructureId === structureId ? { ...s, feeStructureId: undefined } : s));
        setFeeStructures(prev => prev.filter(fs => fs.id !== structureId));
        addToast('info', 'Fee structure deleted.');
    }, [addToast]);

    const addExam = useCallback((examData: Omit<Exam, 'id'>) => {
        const newId = generateNewId(exams, 'EXM');
        setExams(prev => [...prev, { ...examData, id: newId }]);
        addToast('success', 'New exam added.');
    }, [exams, addToast]);

    const addSubject = useCallback((subjectData: Omit<Subject, 'id'>) => {
        const newId = generateNewId(subjects, 'SUB');
        setSubjects(prev => [...prev, { ...subjectData, id: newId }]);
        addToast('success', 'New subject added.');
    }, [subjects, addToast]);
    
    const addStudentLeaveRecord = useCallback((studentId: string, record: Omit<StudentLeaveRecord, 'id'>) => {
        const student = students.find(s => s.id === studentId);
        if (student) {
            setStudents(prev => prev.map(s => s.id === studentId ? { ...s, leaveRecords: [...(s.leaveRecords || []), { ...record, id: `SLR${Date.now()}`}] } : s));
            addToast('success', 'Leave application submitted.');
            addNotification(`New student leave request from ${student.name}.`, 'Attendance');
        }
    }, [students, addToast, addNotification]);

    const updateStudentLeaveRecordStatus = useCallback((studentId: string, leaveId: string, status: StudentLeaveRecord['status']) => {
        setStudents(prev => prev.map(s => {
            if (s.id === studentId) {
                const updatedLeaveRecords = s.leaveRecords.map(lr => lr.id === leaveId ? { ...lr, status } : lr);
                let updatedAttendance = [...s.attendance];
                if (status === 'Approved') {
                    const leaveRecord = updatedLeaveRecords.find(lr => lr.id === leaveId);
                    if (leaveRecord) {
                        for (let d = new Date(leaveRecord.startDate); d <= new Date(leaveRecord.endDate); d.setDate(d.getDate() + 1)) {
                            const dateStr = d.toISOString().split('T')[0];
                             const existingIndex = updatedAttendance.findIndex(ar => ar.date === dateStr);
                             if (existingIndex !== -1) { updatedAttendance[existingIndex].status = 'Leave'; } 
                             else { updatedAttendance.push({ id: `AT_LEAVE_${Date.now()}_${Math.random()}`, date: dateStr, status: 'Leave' }); }
                        }
                    }
                }
                return { ...s, leaveRecords: updatedLeaveRecords, attendance: updatedAttendance.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) };
            }
            return s;
        }));
        addToast('info', `Leave request ${status.toLowerCase()}.`);
    }, [addToast]);
    
    const addHoliday = useCallback((holiday: Omit<Holiday, 'id'>) => {
        if (holidays.some(h => h.date === holiday.date)) {
            addToast('error', 'A holiday on this date already exists.');
            return;
        }
        const newHoliday: Holiday = { ...holiday, id: `H${Date.now()}` };
        setHolidays(prev => [...prev, newHoliday].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        addToast('success', 'New holiday added.');
    }, [holidays, addToast]);

    const deleteHoliday = useCallback((holidayId: string) => {
        setHolidays(prev => prev.filter(h => h.id !== holidayId));
        addToast('info', 'Holiday removed.');
    }, [addToast]);

    const addStaffLeaveRecord = useCallback((staffId: string, record: Omit<LeaveRecord, 'id'>) => {
        const staffMember = staff.find(s => s.id === staffId);
        if(staffMember) {
            setStaff(prev => prev.map(s => s.id === staffId ? { ...s, leaveRecords: [...(s.leaveRecords || []), { ...record, id: `LR${Date.now()}`}] } : s));
            addToast('success', 'Leave application submitted.');
            addNotification(`New staff leave request from ${staffMember.name}.`, 'Staff');
        }
    }, [staff, addToast, addNotification]);

    const updateStaffLeaveRecordStatus = useCallback((staffId: string, leaveId: string, status: LeaveRecord['status']) => {
        setStaff(prev => prev.map(s => {
            if (s.id === staffId) {
                const updatedLeaveRecords = s.leaveRecords.map(lr => lr.id === leaveId ? { ...lr, status } : lr);
                let updatedAttendance = [...s.attendance];
                if (status === 'Approved') {
                    const leaveRecord = updatedLeaveRecords.find(lr => lr.id === leaveId);
                    if (leaveRecord) {
                        for (let d = new Date(leaveRecord.startDate); d <= new Date(leaveRecord.endDate); d.setDate(d.getDate() + 1)) {
                            const dateStr = d.toISOString().split('T')[0];
                             const existingIndex = updatedAttendance.findIndex(ar => ar.date === dateStr);
                             if (existingIndex !== -1) { updatedAttendance[existingIndex].status = 'Leave'; } 
                             else { updatedAttendance.push({ id: `AT_LEAVE_STF_${Date.now()}_${Math.random()}`, date: dateStr, status: 'Leave' }); }
                        }
                    }
                }
                return { ...s, leaveRecords: updatedLeaveRecords, attendance: updatedAttendance.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) };
            }
            return s;
        }));
        addToast('info', `Leave request ${status.toLowerCase()}.`);
    }, [addToast]);

  const startPayrollRun = useCallback(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    if (payrollRuns.some(run => run.year === currentYear && run.month === currentMonth)) {
        addToast('error', 'A payroll run for the current month already exists.');
        return;
    }
    const staffToPay = activeStaff.filter(s => s.monthlySalary && s.monthlySalary > 0 && new Date(s.joiningDate) <= today);
    if (staffToPay.length === 0) {
        addToast('info', 'There are no active staff with salaries to pay.');
        return;
    }
    const payrollItems: PayrollItem[] = staffToPay.map(staffMember => {
        const joiningDate = new Date(staffMember.joiningDate);
        let isProrated = false; let grossAmount = staffMember.monthlySalary!;
        if (joiningDate.getFullYear() === currentYear && joiningDate.getMonth() === currentMonth) {
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            grossAmount = (staffMember.monthlySalary! / daysInMonth) * (daysInMonth - joiningDate.getDate() + 1);
            isProrated = true;
        }
        const advances = transactions.filter(t => t.staffId === staffMember.id && t.category === ExpenseCategory.SALARY_ADVANCE).reduce((s, t) => s + t.amount, 0);
        const repayments = transactions.filter(t => t.staffId === staffMember.id && t.category === IncomeCategory.ADVANCE_REPAYMENT).reduce((s, t) => s + t.amount, 0);
        const outstandingAdvance = advances - repayments;
        const advanceDeduction = Math.min(grossAmount, Math.max(0, outstandingAdvance));
        return {
            staffId: staffMember.id, staffName: staffMember.name, grossSalary: Math.round(grossAmount), prorated: isProrated,
            advanceDeduction: Math.round(advanceDeduction), adjustments: [], netPayable: Math.round(grossAmount - advanceDeduction),
        };
    });
    const newRun: PayrollRun = {
        id: `PR-${Date.now()}`, month: currentMonth, year: currentYear, status: 'Draft', items: payrollItems,
        createdAt: new Date().toISOString(), totalGross: 0, totalAdvanceDeductions: 0, totalAdjustments: 0, totalNetPayable: 0,
    };
    setPayrollRuns(prev => [...prev, newRun]);
    addToast('success', 'Payroll run started successfully.');
  }, [activeStaff, transactions, payrollRuns, addToast]);


  const updatePayrollItemAdjustments = useCallback((runId: string, staffId: string, adjustments: PayrollAdjustment[]) => {
    setPayrollRuns(prev => prev.map(run => {
        if (run.id === runId && run.status === 'Draft') {
            const updatedItems = run.items.map(item => {
                if (item.staffId === staffId) {
                    const totalAdjustments = adjustments.reduce((sum, adj) => sum + (adj.type === 'Bonus' ? adj.amount : -adj.amount), 0);
                    const newNetPayable = item.grossSalary - item.advanceDeduction + totalAdjustments;
                    return { ...item, adjustments, netPayable: Math.round(newNetPayable) };
                }
                return item;
            });
            return { ...run, items: updatedItems };
        }
        return run;
    }));
  }, []);

  const finalizePayrollRun = useCallback((runId: string) => {
    const runToFinalize = payrollRuns.find(r => r.id === runId && r.status === 'Draft');
    if (!runToFinalize) return;
    const today = new Date().toISOString().split('T')[0];
    const monthName = new Date(runToFinalize.year, runToFinalize.month).toLocaleString('default', { month: 'long', year: 'numeric' });
    let totalGross = 0, totalAdvanceDeductions = 0, totalAdjustments = 0, totalNetPayable = 0;
    runToFinalize.items.forEach(item => {
        totalGross += item.grossSalary; totalAdvanceDeductions += item.advanceDeduction; totalNetPayable += item.netPayable;
        addTransaction({type: TransactionType.EXPENSE, category: ExpenseCategory.TEACHER_SALARY, amount: item.grossSalary, date: today, description: `${monthName} Salary${item.prorated ? ' (Prorated)' : ''} for ${item.staffName}`, staffId: item.staffId, payerOrPayeeName: item.staffName});
        if (item.advanceDeduction > 0) addTransaction({type: TransactionType.INCOME, category: IncomeCategory.ADVANCE_REPAYMENT, amount: item.advanceDeduction, date: today, description: `Automatic deduction from ${monthName} salary`, staffId: item.staffId, payerOrPayeeName: item.staffName});
        item.adjustments.forEach(adj => {
            totalAdjustments += (adj.type === 'Bonus' ? adj.amount : -adj.amount);
            addTransaction({type: TransactionType.EXPENSE, category: adj.type === 'Bonus' ? ExpenseCategory.BONUS : ExpenseCategory.DEDUCTION, amount: adj.amount, date: today, description: `${adj.description} (${monthName} Payroll)`, staffId: item.staffId, payerOrPayeeName: item.staffName});
        });
    });
    setPayrollRuns(prev => prev.map(run => run.id === runId ? { ...run, status: 'Finalized', finalizedAt: new Date().toISOString(), totalGross, totalAdvanceDeductions, totalAdjustments, totalNetPayable } : run));
    addToast('success', `Payroll for ${monthName} has been finalized.`);
    addNotification(`Payroll for ${monthName} has been finalized.`, 'Staff');
  }, [payrollRuns, addTransaction, addToast, addNotification]);

  const findPersonById = useCallback((id: string): { person: Student | Staff | CommitteeMember; type: 'Student' | 'Staff' | 'Committee' } | null => {
    const student = students.find(s => s.id.toLowerCase() === id.toLowerCase());
    if (student) return { person: student, type: 'Student' };
    const staffMember = staff.find(s => s.id.toLowerCase() === id.toLowerCase());
    if (staffMember) return { person: staffMember, type: 'Staff' };
    const committeeMember = committee.find(c => c.id.toLowerCase() === id.toLowerCase());
    if (committeeMember) return { person: committeeMember, type: 'Committee' };
    return null;
  }, [students, staff, committee]);

  const totalIncome = transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, t) => acc + t.amount, 0);
  const netBalance = totalIncome - totalExpenses;
  const incomeByCategory = Object.values(IncomeCategory).map(category => ({ name: category, value: transactions.filter(t => t.type === TransactionType.INCOME && t.category === category).reduce((acc, p) => acc + p.amount, 0)})).filter(item => item.value > 0) as { name: IncomeCategory; value: number }[];
  const expensesByCategory = Object.values(ExpenseCategory).map(category => ({ name: category, value: transactions.filter(t => t.type === TransactionType.EXPENSE && t.category === category).reduce((acc, p) => acc + p.amount, 0)})).filter(item => item.value > 0) as { name: ExpenseCategory; value: number }[];

  const value = { isAuthenticated, login, logout, setLanguage, students, activeStudents, transactions, staff, activeStaff, committee, activeCommittee, meetings, books, loans, feeStructures, exams, subjects, holidays, payrollRuns, notifications, user, settings, toasts, events, addStudent, updateStudentStatus, addTransaction, addStaff, updateStaffStatus, addCommitteeMember, updateCommitteeMemberStatus, addMeeting, updateMeeting, addActionItem, updateActionItemStatus, addAcademicRecord, addBulkAcademicRecords, addPerformanceReview, addAttendanceRecord, addStudentAttendanceRecord, addBulkStudentAttendance, addBulkStaffAttendance, generateBulkStaffExpense, updateEmergencyContact, addHealthRecord, addBook, checkoutBook, returnBook, addFeeStructure, updateFeeStructure, deleteFeeStructure, addExam, addSubject, addStudentLeaveRecord, updateStudentLeaveRecordStatus, addHoliday, deleteHoliday, addStaffLeaveRecord, updateStaffLeaveRecordStatus, startPayrollRun, updatePayrollItemAdjustments, finalizePayrollRun, findPersonById, markNotificationsAsRead, toggleTheme, addToast, removeToast, addEvent, totalIncome, totalExpenses, netBalance, incomeByCategory, expensesByCategory };

  return React.createElement(SchoolDataContext.Provider, { value }, children);
};

export const useSchoolData = (): SchoolDataContextType => {
  const context = useContext(SchoolDataContext);
  if (context === undefined) {
    throw new Error('useSchoolData must be used within a DataProvider');
  }
  return context;
};
