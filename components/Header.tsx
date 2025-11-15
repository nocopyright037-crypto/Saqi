import React from 'react';
import { ScaleIcon } from './icons/ScaleIcon';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
    theme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme }) => {
    return (
        <header className="bg-white dark:bg-slate-900/50 shadow-md dark:shadow-none dark:border-b dark:border-slate-800 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <ScaleIcon className="h-8 w-8 text-blue-600 dark:text-blue-500" />
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100">
                        Weighbridge Pro
                    </h1>
                </div>
                <ThemeToggle theme={theme} setTheme={setTheme} />
            </div>
        </header>
    );
};

export default Header;
