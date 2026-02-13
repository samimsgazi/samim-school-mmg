
import React from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import Toast from './Toast';

const ToastContainer: React.FC = () => {
    const { toasts } = useSchoolData();

    return (
        <div className="fixed top-5 right-5 z-50">
            {toasts.map(toast => (
                <Toast key={toast.id} toast={toast} />
            ))}
        </div>
    );
};

export default ToastContainer;
