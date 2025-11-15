import React from 'react';
import { WeighmentRecord, SortConfig } from '../types';
import { PencilIcon } from './icons/PencilIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PrinterIcon } from './icons/PrinterIcon';
import { ChevronUpDownIcon } from './icons/ChevronUpDownIcon';
import { SortAscIcon } from './icons/SortAscIcon';
import { SortDescIcon } from './icons/SortDescIcon';


interface RecordTableProps {
    records: WeighmentRecord[];
    onEdit: (record: WeighmentRecord) => void;
    onDelete: (id: number) => void;
    onPrint: (record: WeighmentRecord) => void;
    sortConfig: SortConfig;
    setSortConfig: (config: SortConfig) => void;
}

const SortableHeader: React.FC<{ 
    title: string; 
    sortKey: keyof WeighmentRecord; 
    sortConfig: SortConfig; 
    setSortConfig: (config: SortConfig) => void;
}> = ({ title, sortKey, sortConfig, setSortConfig }) => {
    
    const isSorted = sortConfig.key === sortKey;
    const direction = isSorted ? sortConfig.direction : undefined;

    const requestSort = () => {
        let newDirection: 'ascending' | 'descending' = 'ascending';
        if (isSorted && sortConfig.direction === 'ascending') {
            newDirection = 'descending';
        }
        setSortConfig({ key: sortKey, direction: newDirection });
    };

    const SortIcon = isSorted 
        ? (direction === 'ascending' ? SortAscIcon : SortDescIcon) 
        : ChevronUpDownIcon;

    return (
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <button onClick={requestSort} className="flex items-center gap-2 group">
                {title}
                <SortIcon className={`h-4 w-4 ${isSorted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 group-hover:text-slate-500'}`} />
            </button>
        </th>
    )
}

const RecordTable: React.FC<RecordTableProps> = ({ records, onEdit, onDelete, onPrint, sortConfig, setSortConfig }) => {
    if (records.length === 0) {
        return <div className="text-center py-12 text-slate-500 dark:text-slate-400">No records found.</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                        <SortableHeader title="Receipt #" sortKey="id" sortConfig={sortConfig} setSortConfig={setSortConfig} />
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vehicle</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Company</th>
                        <SortableHeader title="Net Weight (KG)" sortKey="netWeight" sortConfig={sortConfig} setSortConfig={setSortConfig} />
                        <SortableHeader title="Date & Time" sortKey="date" sortConfig={sortConfig} setSortConfig={setSortConfig} />
                        <th scope="col" className="relative px-6 py-3">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-900/20 divide-y divide-slate-200 dark:divide-slate-800">
                    {records.map(record => (
                        <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{record.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{record.vehicleNumber}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{record.partyName || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-800 dark:text-slate-200">{record.netWeight.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{record.date} at {record.time}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex items-center justify-end gap-3">
                                    <button onClick={() => onEdit(record)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300" title="Edit"><PencilIcon/></button>
                                    <button onClick={() => onPrint(record)} className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300" title="Print"><PrinterIcon/></button>
                                    <button onClick={() => onDelete(record.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300" title="Delete"><TrashIcon/></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default RecordTable;
