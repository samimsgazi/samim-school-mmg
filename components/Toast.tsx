
import React, { useEffect } from 'react';
import { ToastMessage } from '../types';
import { useSchoolData } from '../hooks/useSchoolData';

interface ToastProps {
  toast: ToastMessage;
}

const Toast: React.FC<ToastProps> = ({ toast }) => {
    const { removeToast } = useSchoolData();

    useEffect(() => {
        const timer = setTimeout(() => {
            removeToast(toast.id);
        }, 5000); // Auto-dismiss after 5 seconds

        return () => clearTimeout(timer);
    }, [toast.id, removeToast]);

    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
    };

    return (
        <div
            className={`flex items-center justify-between w-full max-w-xs p-4 text-white ${colors[toast.type]} rounded-lg shadow-lg my-2`}
            role="alert"
        >
            <div className="text-sm font-normal">{toast.message}</div>
            <button
                type="button"
                className="-mx-1.5 -my-1.5 ml-3 h-8 w-8 rounded-lg p-1.5 hover:bg-white/20 inline-flex items-center justify-center"
                onClick={() => removeToast(toast.id)}
                aria-label="Close"
            >
                <span className="sr-only">Close</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path>
                </svg>
            </button>
        </div>
    );
};

export default Toast;
