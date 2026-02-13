
import React, { useState, useMemo } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import Modal from './Modal';

const Card: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
);

const AddBookForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { addBook } = useSchoolData();
    const [formState, setFormState] = useState({ title: '', author: '', isbn: '', totalCopies: '' });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addBook({
            ...formState,
            totalCopies: parseInt(formState.totalCopies, 10)
        });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="title" value={formState.title} onChange={handleChange} placeholder="Book Title" required className="w-full p-2 border rounded" />
            <input type="text" name="author" value={formState.author} onChange={handleChange} placeholder="Author" required className="w-full p-2 border rounded" />
            <input type="text" name="isbn" value={formState.isbn} onChange={handleChange} placeholder="ISBN" required className="w-full p-2 border rounded" />
            <input type="number" name="totalCopies" value={formState.totalCopies} onChange={handleChange} placeholder="Total Copies" required className="w-full p-2 border rounded" />
            <div className="flex justify-end gap-2"><button type="button" onClick={onClose}>Cancel</button><button type="submit" className="px-4 py-2 bg-indigo-500 text-white rounded">Add Book</button></div>
        </form>
    );
};


const Library: React.FC = () => {
    const { books, loans, activeStudents, activeStaff, checkoutBook, returnBook } = useSchoolData();
    const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
    const [loanForm, setLoanForm] = useState({ bookId: '', memberId: '' });
    const [searchTerm, setSearchTerm] = useState('');

    const activeLoans = useMemo(() => loans.filter(l => !l.returnDate), [loans]);

    const filteredBooks = useMemo(() => books.filter(b => 
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.isbn.toLowerCase().includes(searchTerm.toLowerCase())
    ), [books, searchTerm]);

    const handleLoanFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLoanForm(prev => ({...prev, [e.target.name]: e.target.value}));
    };

    const handleCheckout = () => {
        checkoutBook(loanForm.bookId.toUpperCase(), loanForm.memberId.toUpperCase());
        setLoanForm({bookId: '', memberId: ''});
    };

    const getLoanDetails = (loan: typeof activeLoans[0]) => {
        const book = books.find(b => b.id === loan.bookId);
        const member = loan.memberType === 'Student'
            ? activeStudents.find(s => s.id === loan.memberId)
            : activeStaff.find(s => s.id === loan.memberId);
        return { book, member };
    };

    return (
        <div className="space-y-6">
            {/* <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Library Management</h1> */}
             <div className="flex justify-end items-center">
                <button onClick={() => setIsAddBookModalOpen(true)} className="px-4 py-2 bg-indigo-500 text-white rounded-lg">Add New Book</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card title="Total Books" value={books.reduce((sum, b) => sum + b.totalCopies, 0)} />
                <Card title="Books on Loan" value={activeLoans.length} />
                <Card title="Books Available" value={books.reduce((sum, b) => sum + b.availableCopies, 0)} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                    <h3 className="text-xl font-bold">Loan Management</h3>
                    <div className="flex items-center gap-2"><input type="text" name="bookId" value={loanForm.bookId} onChange={handleLoanFormChange} placeholder="Book ID" className="w-full p-2 border rounded" /><input type="text" name="memberId" value={loanForm.memberId} onChange={handleLoanFormChange} placeholder="Student/Staff ID" className="w-full p-2 border rounded" /></div>
                    <button onClick={handleCheckout} className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg">Checkout Book</button>
                </div>
                 <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
                     <h3 className="text-xl font-bold">Currently on Loan ({activeLoans.length})</h3>
                     <div className="max-h-48 overflow-y-auto">
                        {activeLoans.map(loan => {
                            const { book, member } = getLoanDetails(loan);
                            const isOverdue = new Date(loan.dueDate) < new Date();
                            return (<div key={loan.id} className="flex justify-between items-center p-2 border-b dark:border-gray-700"><div><p className="font-semibold">{book?.title} <span className="text-xs text-gray-500">to {member?.name}</span></p><p className={`text-xs ${isOverdue ? 'text-red-500 font-bold' : 'text-gray-400'}`}>Due: {new Date(loan.dueDate).toLocaleDateString()}</p></div><button onClick={() => returnBook(loan.id)} className="text-xs px-2 py-1 bg-green-500 text-white rounded">Return</button></div>);
                        })}
                     </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="p-6"><h3 className="text-xl font-bold">Book Catalog</h3><input type="text" placeholder="Search books..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full p-2 mt-4 border rounded" /></div>
                <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700"><tr><th className="px-6 py-3">ID</th><th className="px-6 py-3">Title</th><th className="px-6 py-3">Author</th><th className="px-6 py-3">ISBN</th><th className="px-6 py-3">Availability</th></tr></thead><tbody>{filteredBooks.map(book => <tr key={book.id} className="border-b dark:border-gray-700">
                    <td className="px-6 py-4">{book.id}</td><td className="px-6 py-4 font-medium">{book.title}</td><td className="px-6 py-4">{book.author}</td><td className="px-6 py-4">{book.isbn}</td><td className="px-6 py-4">{book.availableCopies} / {book.totalCopies}</td>
                </tr>)}</tbody></table></div>
            </div>

            <Modal isOpen={isAddBookModalOpen} onClose={() => setIsAddBookModalOpen(false)} title="Add New Book"><AddBookForm onClose={() => setIsAddBookModalOpen(false)} /></Modal>
        </div>
    );
};

export default Library;
