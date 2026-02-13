
import React from 'react';
import { ViewType } from '../App';
import { SettingsIcon, LogoutIcon } from './icons';
import { useSchoolData } from '../hooks/useSchoolData';

interface UserProfileDropdownProps {
    onClose: () => void;
    setCurrentView: (view: ViewType) => void;
}

// Fix: Corrected the interface name from UserProfileDropdownDropdownProps to UserProfileDropdownProps to resolve the "Cannot find name" error.
const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({ onClose, setCurrentView }) => {
    const { logout } = useSchoolData();
    
    const handleNavigation = (view: ViewType) => {
        setCurrentView(view);
        onClose();
    };

    const handleLogout = () => {
        logout();
        onClose();
    };

    return (
        <div className="absolute top-12 right-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 z-20 py-1">
            <button onClick={() => handleNavigation('Settings')} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                <SettingsIcon /> Settings
            </button>
            <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                <LogoutIcon /> Logout
            </button>
        </div>
    );
};

export default UserProfileDropdown;
