
import React, { useState } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { Student, Staff, CommitteeMember } from '../types';
import ProfileDetailView from './ProfileDetailView';
import BarcodeScannerModal from './BarcodeScannerModal';

const IdLookup: React.FC = () => {
    const { findPersonById } = useSchoolData();
    const [searchId, setSearchId] = useState('');
    const [foundPerson, setFoundPerson] = useState<{ person: Student | Staff | CommitteeMember; type: 'Student' | 'Staff' | 'Committee' } | null>(null);
    const [error, setError] = useState('');
    const [isScannerOpen, setIsScannerOpen] = useState(false);

    const handleSearch = (id: string) => {
        if (!id) return;
        const result = findPersonById(id);
        if (result) {
            setFoundPerson(result);
            setError('');
        } else {
            setFoundPerson(null);
            setError(`No person found with ID: ${id}`);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSearch(searchId);
    };
    
    const handleScanSuccess = (scannedId: string) => {
        setSearchId(scannedId);
        setIsScannerOpen(false);
        handleSearch(scannedId);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">ID Lookup</h1>
            
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        value={searchId}
                        onChange={(e) => setSearchId(e.target.value)}
                        placeholder="Enter Student, Staff, or Committee ID (e.g., S001, CME-001)"
                        className="flex-grow p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex gap-2">
                         <button type="submit" className="w-full sm:w-auto px-6 py-3 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition font-semibold">
                            Search
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setIsScannerOpen(true)}
                            className="w-full sm:w-auto px-6 py-3 bg-gray-600 text-white rounded-lg shadow hover:bg-gray-700 transition font-semibold flex items-center justify-center gap-2"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h-1m-1-6v1M5 12H4m1-6V5M4 8h1m15 0h1M5 16H4m16 0h1m-1-8h1m-5-3v1M8 4v1m-3 3H4m3 13H4m13 3v-1m-4 1v-1m-3-1h1m-1-4h1m-1-3h1m-1-4h1m-4-1v1m-4 0v1m0-1v-1m3 0v-1m0 3v1m0-1v-1m9-11h1v1h-1v-1zM4 4h1v1H4V4zm3 0h1v1H7V4zm3 0h1v1h-1V4zm3 0h1v1h-1V4zm3 0h1v1h-1V4zM4 7h1v1H4V7zm12 0h1v1h-1V7zM4 10h1v1H4v-1zm12 0h1v1h-1v-1zM4 13h1v1H4v-1zm12 0h1v1h-1v-1zM4 16h1v1H4v-1zm12 0h1v1h-1v-1zM4 19h1v1H4v-1zm3 0h1v1H7v-1zm3 0h1v1h-1v-1zm3 0h1v1h-1v-1zm3 0h1v1h-1v-1z"/></svg>
                            Scan
                        </button>
                    </div>
                </form>
            </div>

            {error && !foundPerson && (
                <div className="p-4 text-center bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200 rounded-xl shadow-lg">
                    {error}
                </div>
            )}

            {foundPerson && (
                <ProfileDetailView person={foundPerson.person} type={foundPerson.type} />
            )}

            <BarcodeScannerModal
                isOpen={isScannerOpen}
                onClose={() => setIsScannerOpen(false)}
                onScanSuccess={handleScanSuccess}
            />
        </div>
    );
};

export default IdLookup;