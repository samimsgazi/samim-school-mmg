
import React, { useState, useEffect, useRef } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { ViewType } from '../App';
import { BellIcon } from './icons';
import NotificationPanel from './NotificationPanel';
import UserProfileDropdown from './UserProfileDropdown';
import { translations } from '../translations';

interface HeaderProps {
    currentView: ViewType;
    setCurrentView: (view: ViewType) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
    const { notifications, user, settings } = useSchoolData();
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const notificationRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const t = translations[settings.language];
    const unreadCount = notifications.filter(n => !n.read).length;
    
    const getViewLabel = () => {
        const viewKey = currentView.charAt(0).toLowerCase() + currentView.slice(1);
        return t[viewKey] || currentView;
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="h-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 lg:px-8 flex-shrink-0">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{getViewLabel()}</h1>
            <div className="flex items-center gap-4">
                <div className="relative" ref={notificationRef}>
                    <button onClick={() => setIsNotificationOpen(prev => !prev)} className="relative text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        <BellIcon />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    {isNotificationOpen && <NotificationPanel onClose={() => setIsNotificationOpen(false)} />}
                </div>

                <div className="relative" ref={profileRef}>
                    <button onClick={() => setIsProfileOpen(prev => !prev)} className="flex items-center gap-2">
                        <img src={user.avatarUrl} alt="User Avatar" className="w-8 h-8 rounded-full object-cover" />
                        <span className="hidden sm:inline font-medium text-sm">{user.name}</span>
                    </button>
                    {isProfileOpen && <UserProfileDropdown onClose={() => setIsProfileOpen(false)} setCurrentView={setCurrentView} />}
                </div>
            </div>
        </header>
    );
};

export default Header;
