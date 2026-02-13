
export type Language = 'en' | 'bn';

export interface Parent {
  name: string;
  relation: string;
}

export interface Identity {
    aadhaarName: string;
    aadhaarNumber: string;
    aadhaarMobile: string;
    voterId?: string;
    panNumber?: string;
    birthCertificateNumber?: string;
}

export interface BankDetails {
    accountNumber: string;
    ifscCode: string;
}

export interface Exam {
    id: string;
    name: string;
}

export interface Subject {
    id: string;
    name: string;
}

export interface AcademicRecord {
    id: string;
    studentId: string;
    examId: string;
    subjectId: string;
    obtainedScore: number;
    maxScore: number;
}

export interface PerformanceReview {
    id: string;
    date: string;
    reviewer: string;
    rating: number; // e.g., 1-5
    comments: string;
}

export interface AttendanceRecord {
    id: string;
    date: string;
    status: 'Present' | 'Absent' | 'Leave';
}

export interface EmergencyContact {
    name: string;
    relation: string;
    phone: string;
}

export interface HealthRecord {
    id: string;
    date: string;
    type: 'Allergy' | 'Condition' | 'Medication' | 'Note';
    details: string;
}

export interface FeeItem {
    id: string;
    name: string;
    amount: number;
}

export interface FeeStructure {
    id: string;
    name: string;
    description: string;
    items: FeeItem[];
    totalAmount: number;
}

export interface StudentLeaveRecord {
    id: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Student {
  id: string;
  name: string;
  class: string;
  rollNumber: string;
  admissionDate: string;
  dateOfBirth: string;
  parent: Parent;
  mobileNumber: string;
  address: string;
  identity: Identity;
  bankDetails?: BankDetails;
  relationTo?: {
    personId: string;
    personName: string;
    personType: 'Staff' | 'Committee';
    relation: string;
  };
  academicRecords: AcademicRecord[];
  photoUrl?: string;
  attendance: AttendanceRecord[];
  status: 'Active' | 'Inactive';
  feeStructureId?: string;
  exitDate?: string;
  reasonForLeaving?: string;
  emergencyContact: EmergencyContact;
  healthRecords: HealthRecord[];
  leaveRecords: StudentLeaveRecord[];
}

export enum TransactionType {
  INCOME = 'Income',
  EXPENSE = 'Expense',
}

export enum IncomeCategory {
  STUDENT_FEE = 'Student Fee',
  GRANT = 'Grant',
  COMMITTEE = 'Committee Fund',
  STAFF = 'Staff Fund',
  ADVANCE_REPAYMENT = 'Advance Repayment',
  TRANSPORT_FEE = 'Transport Fee',
  LIBRARY_FINE = 'Library Fine',
  OTHER = 'Other Income',
}

export enum ExpenseCategory {
  TEACHER_SALARY = 'Teacher Salary',
  SALARY_ADVANCE = 'Salary Advance',
  BONUS = 'Bonus',
  REIMBURSEMENT = 'Reimbursement',
  DEDUCTION = 'Deduction',
  MEALS = 'Meals',
  UTILITIES = 'Utilities',
  MAINTENANCE = 'Maintenance',
  TRANSPORT = 'Transport',
  LIBRARY = 'Library Purchase',
  OTHER = 'Other Expense',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  category: IncomeCategory | ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  studentId?: string;
  studentName?: string;
  staffId?: string;
  staffName?: string;
  committeeMemberId?: string;
  committeeMemberName?: string;
  payerOrPayeeName: string; // Payer for income, Payee for expense
}

export interface LeaveRecord {
    id: string;
    leaveType: 'Sick' | 'Casual' | 'Earned' | 'Unpaid';
    startDate: string;
    endDate: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Staff {
    id: string;
    name: string;
    role: string;
    joiningDate: string;
    monthlySalary?: number;
    mobileNumber: string;
    address: string;
    identity: Identity;
    bankDetails: BankDetails;
    subject?: string;
    performanceReviews: PerformanceReview[];
    attendance: AttendanceRecord[];
    photoUrl?: string;
    status: 'Active' | 'Inactive';
    exitDate?: string;
    reasonForLeaving?: string;
    leaveRecords: LeaveRecord[];
}

export interface CommitteeMember {
    id:string;
    name: string;
    position: string;
    mobileNumber: string;
    address: string;
    identity: Identity;
    bankDetails: BankDetails;
    photoUrl?: string;
    status: 'Active' | 'Inactive';
    exitDate?: string;
    reasonForLeaving?: string;
}

export interface ActionItem {
    id: string;
    description: string;
    status: 'Pending' | 'In Progress' | 'Completed';
}

export interface Meeting {
    id: string;
    date: string;
    title: string;
    attendees: string[]; // Array of committee member IDs
    agenda: string;
    minutes?: string;
    actionItems: ActionItem[];
}

export interface Holiday {
    id: string;
    date: string;
    name: string;
}

// Library Management Types
export interface Book {
    id: string;
    title: string;
    author: string;
    isbn: string;
    totalCopies: number;
    availableCopies: number;
}

export type LibraryMember = Student | Staff;

export interface LibraryLoan {
    id: string;
    bookId: string;
    memberId: string; // Can be Student ID or Staff ID
    memberType: 'Student' | 'Staff';
    checkoutDate: string;
    dueDate: string;
    returnDate?: string;
}

export interface PayrollAdjustment {
    id: string;
    type: 'Bonus' | 'Deduction';
    description: string;
    amount: number;
}

export interface PayrollItem {
    staffId: string;
    staffName: string;
    grossSalary: number;
    prorated: boolean;
    advanceDeduction: number;
    adjustments: PayrollAdjustment[];
    netPayable: number;
}

export interface PayrollRun {
    id: string;
    month: number; // 0-11
    year: number;
    status: 'Draft' | 'Finalized';
    items: PayrollItem[];
    createdAt: string;
    finalizedAt?: string;
    // Summary fields
    totalGross: number;
    totalAdvanceDeductions: number;
    totalAdjustments: number;
    totalNetPayable: number;
}

export interface AppNotification {
    id: string;
    message: string;
    timestamp: string;
    read: boolean;
    linkTo?: string; // ViewType
}

export interface User {
    name: string;
    avatarUrl: string;
}

export interface AppSettings {
    theme: 'light' | 'dark';
    language: Language;
}

export interface ToastMessage {
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
}

export interface Event {
    id: string;
    title: string;
    start: string; // YYYY-MM-DD
    end?: string; // YYYY-MM-DD for multi-day events
    color: string;
    type: 'holiday' | 'exam' | 'meeting' | 'custom';
}

export interface SchoolDataContextType {
  isAuthenticated: boolean;
  students: Student[];
  activeStudents: Student[];
  transactions: Transaction[];
  staff: Staff[];
  activeStaff: Staff[];
  committee: CommitteeMember[];
  activeCommittee: CommitteeMember[];
  meetings: Meeting[];
  books: Book[];
  loans: LibraryLoan[];
  feeStructures: FeeStructure[];
  exams: Exam[];
  subjects: Subject[];
  holidays: Holiday[];
  payrollRuns: PayrollRun[];
  notifications: AppNotification[];
  user: User;
  settings: AppSettings;
  toasts: ToastMessage[];
  events: Event[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  setLanguage: (lang: Language) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudentStatus: (studentId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addStaff: (staffMember: Omit<Staff, 'id'>) => void;
  updateStaffStatus: (staffId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => void;
  addCommitteeMember: (member: Omit<CommitteeMember, 'id'>) => void;
  updateCommitteeMemberStatus: (memberId: string, status: 'Active' | 'Inactive', exitDate?: string, reasonForLeaving?: string) => void;
  addMeeting: (meeting: Omit<Meeting, 'id' | 'actionItems'>) => void;
  updateMeeting: (meeting: Meeting) => void;
  addActionItem: (meetingId: string, actionItem: Omit<ActionItem, 'id' | 'status'>) => void;
  updateActionItemStatus: (meetingId: string, actionItemId: string, status: ActionItem['status']) => void;
  addAcademicRecord: (studentId: string, record: Omit<AcademicRecord, 'id' | 'studentId'>) => void;
  addBulkAcademicRecords: (records: Omit<AcademicRecord, 'id'>[]) => void;
  addPerformanceReview: (staffId: string, review: Omit<PerformanceReview, 'id'>) => void;
  addAttendanceRecord: (staffId: string, record: Omit<AttendanceRecord, 'id'>) => void;
  addStudentAttendanceRecord: (studentId: string, record: Omit<AttendanceRecord, 'id'>) => void;
  addBulkStudentAttendance: (attendanceData: { studentId: string; date: string; status: AttendanceRecord['status'] }[]) => void;
  addBulkStaffAttendance: (attendanceData: { staffId: string; date: string; status: AttendanceRecord['status'] }[]) => void;
  generateBulkStaffExpense: (expenseData: { staffIds: string[], category: ExpenseCategory, amount: number, description: string, date: string }) => void;
  updateEmergencyContact: (studentId: string, contact: EmergencyContact) => void;
  addHealthRecord: (studentId: string, record: Omit<HealthRecord, 'id'>) => void;
  addBook: (book: Omit<Book, 'id' | 'availableCopies'>) => void;
  checkoutBook: (bookId: string, memberId: string) => void;
  returnBook: (loanId: string) => void;
  addFeeStructure: (structure: Omit<FeeStructure, 'id' | 'totalAmount'>) => void;
  updateFeeStructure: (structure: FeeStructure) => void;
  deleteFeeStructure: (structureId: string) => void;
  addExam: (exam: Omit<Exam, 'id'>) => void;
  addSubject: (subject: Omit<Subject, 'id'>) => void;
  addStudentLeaveRecord: (studentId: string, record: Omit<StudentLeaveRecord, 'id'>) => void;
  updateStudentLeaveRecordStatus: (studentId: string, leaveId: string, status: StudentLeaveRecord['status']) => void;
  addHoliday: (holiday: Omit<Holiday, 'id'>) => void;
  deleteHoliday: (holidayId: string) => void;
  addStaffLeaveRecord: (staffId: string, record: Omit<LeaveRecord, 'id'>) => void;
  updateStaffLeaveRecordStatus: (staffId: string, leaveId: string, status: LeaveRecord['status']) => void;
  startPayrollRun: () => void;
  updatePayrollItemAdjustments: (runId: string, staffId: string, adjustments: PayrollAdjustment[]) => void;
  finalizePayrollRun: (runId: string) => void;
  findPersonById: (id: string) => { person: Student | Staff | CommitteeMember; type: 'Student' | 'Staff' | 'Committee' } | null;
  markNotificationsAsRead: () => void;
  toggleTheme: () => void;
  addToast: (type: 'success' | 'error' | 'info', message: string) => void;
  removeToast: (id: string) => void;
  addEvent: (event: Omit<Event, 'id' | 'type' | 'color'>) => void;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  incomeByCategory: { name: IncomeCategory; value: number }[];
  expensesByCategory: { name: ExpenseCategory; value: number }[];
}
