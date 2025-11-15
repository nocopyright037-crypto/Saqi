
import React, { useMemo } from 'react';
import { WeighmentRecord } from '../types';
import { DocumentChartBarIcon } from './icons/DocumentChartBarIcon';
import { CurrencyDollarIcon } from './icons/CurrencyDollarIcon';
import { TruckIcon } from './icons/TruckIcon';

interface DashboardProps {
    records: WeighmentRecord[]; // Should be only completed records
}

const DashboardCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-slate-900/50 rounded-xl p-6 flex items-center gap-6 shadow-lg border border-slate-200 dark:border-slate-800">
        <div className="bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ records }) => {
    const todayStats = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        const todaysRecords = records.filter(r => r.date === todayStr);

        const totalRecords = todaysRecords.length;
        const totalWeight = todaysRecords.reduce((acc, r) => acc + r.netWeight, 0);
        const totalFee = todaysRecords.reduce((acc, r) => acc + r.scalingFee, 0);

        return { totalRecords, totalWeight, totalFee };
    }, [records]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard 
                title="Today's Completed Records" 
                value={todayStats.totalRecords}
                icon={<DocumentChartBarIcon className="h-6 w-6" />}
            />
            <DashboardCard 
                title="Today's Total Weight (KG)" 
                value={todayStats.totalWeight.toLocaleString()}
                icon={<TruckIcon className="h-6 w-6" />}
            />
            <DashboardCard 
                title="Today's Total Fee" 
                value={`$${todayStats.totalFee.toLocaleString()}`}
                icon={<CurrencyDollarIcon className="h-6 w-6" />}
            />
        </div>
    );
};

export default Dashboard;
