import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '../icons/XMarkIcon';

interface ToastProps {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true); // Fade in
        const timer = setTimeout(() => {
            handleClose();
        }, 5000); // Auto-dismiss after 5 seconds

        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setVisible(false);
        setTimeout(onClose, 300); // Wait for fade-out animation
    };

    const baseClasses = "w-full max-w-xs p-4 rounded-lg shadow-lg text-sm font-medium flex items-center justify-between gap-3 transition-all duration-300 ease-in-out";
    const typeClasses = type === 'success'
        ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
        : 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800';
    
    const visibilityClasses = visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4';

    return (
        <div className={`${baseClasses} ${typeClasses} ${visibilityClasses}`} role="alert">
            <span>{message}</span>
            <button onClick={handleClose} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10">
                <XMarkIcon className="h-4 w-4" />
                <span className="sr-only">Close</span>
            </button>
        </div>
    );
};

export default Toast;
