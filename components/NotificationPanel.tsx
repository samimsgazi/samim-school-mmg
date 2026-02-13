
import React from 'react';
import { useSchoolData } from '../hooks/useSchoolData';

interface NotificationPanelProps {
    onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
    const { notifications, markNotificationsAsRead } = useSchoolData();

    return (
        <div className="absolute top-12 right-0 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 z-20">
            <div className="p-3 flex justify-between items-center border-b dark:border-gray-700">
                <h4 className="font-semibold">Notifications</h4>
                <button onClick={markNotificationsAsRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">Mark all as read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-4">No new notifications.</p>
                ) : (
                    notifications.map(n => (
                        <div key={n.id} className={`p-3 border-b dark:border-gray-700/50 ${!n.read ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''}`}>
                            <p className="text-sm">{n.message}</p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default NotificationPanel;
