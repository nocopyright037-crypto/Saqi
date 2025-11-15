
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { WeighmentRecord, FilterType, SortConfig } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import RecordTable from './components/RecordTable';
import OpenRecordTable from './components/OpenRecordTable';
import SearchBar from './components/SearchBar';
import RecordFormModal from './components/RecordFormModal';
import Receipt from './components/Receipt';
import AIInsights from './components/AIInsights';
import Toast from './components/notifications/Toast';
import ConfirmationModal from './components/notifications/ConfirmationModal';
import { PlusIcon } from './components/icons/PlusIcon';
import { ExportIcon } from './components/icons/ExportIcon';

type ToastMessage = { id: number; message: string; type: 'success' | 'error' };
type View = 'completed' | 'in-progress';
type ModalMode = 'new' | 'complete' | 'edit';

const App: React.FC = () => {
    const [records, setRecords] = useLocalStorage<WeighmentRecord[]>('weighmentRecords', []);
    const [receiptCounter, setReceiptCounter] = useLocalStorage<number>('receiptCounter', 1);
    const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [modalMode, setModalMode] = useState<ModalMode>('new');
    const [currentRecord, setCurrentRecord] = useState<WeighmentRecord | null>(null);
    const [recordToPrint, setRecordToPrint] = useState<WeighmentRecord | null>(null);
    
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filter, setFilter] = useState<FilterType>(FilterType.TODAY);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'id', direction: 'descending' });
    const [view, setView] = useState<View>('completed');

    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [deleteCandidateId, setDeleteCandidateId] = useState<number | null>(null);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove(theme === 'light' ? 'dark' : 'light');
        root.classList.add(theme);
    }, [theme]);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToasts(prev => [...prev, { id: Date.now(), message, type }]);
    };

    const openRecords = useMemo(() => records.filter(r => r.secondWeight === 0), [records]);
    const completedRecords = useMemo(() => records.filter(r => r.secondWeight > 0), [records]);

    const handleAddNew = () => {
        setCurrentRecord(null);
        setModalMode('new');
        setIsModalOpen(true);
    };

    const handleEdit = (record: WeighmentRecord) => {
        setCurrentRecord(record);
        setModalMode('edit');
        setIsModalOpen(true);
    };
    
    const handleComplete = (record: WeighmentRecord) => {
        setCurrentRecord(record);
        setModalMode('complete');
        setIsModalOpen(true);
    };

    const handleDeleteRequest = (id: number) => {
        setDeleteCandidateId(id);
    };
    
    const confirmDelete = () => {
        if (deleteCandidateId !== null) {
            setRecords(records.filter(r => r.id !== deleteCandidateId));
            showToast('Record deleted successfully.');
            setDeleteCandidateId(null);
        }
    };

    const handleSave = (recordData: Partial<WeighmentRecord>) => {
        if (modalMode === 'new') {
            const now = new Date();
            const newRecord: WeighmentRecord = {
                vehicleNumber: '',
                scalingFee: 0,
                firstWeight: 0,
                ...recordData,
                id: receiptCounter,
                date: now.toISOString().split('T')[0],
                time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                secondWeight: 0,
                netWeight: 0,
            };
            setRecords([newRecord, ...records]);
            setReceiptCounter(receiptCounter + 1);
            showToast('New weigh-in started.');
        } else if (currentRecord) {
             const netWeight = Math.abs((recordData.firstWeight || currentRecord.firstWeight) - (recordData.secondWeight || 0));
            const updatedRecord = { ...currentRecord, ...recordData, netWeight };
            setRecords(records.map(r => r.id === currentRecord.id ? updatedRecord : r));
            showToast(modalMode === 'complete' ? 'Weighment completed successfully.' : 'Record updated successfully.');
        }
        
        setIsModalOpen(false);
        setCurrentRecord(null);
    };

    const handlePrint = useCallback((record: WeighmentRecord) => {
        setRecordToPrint(record);
    }, []);

    const handlePrintComplete = useCallback(() => {
        setRecordToPrint(null);
    }, []);

    const recordsToDisplay = useMemo(() => {
        return view === 'completed' ? completedRecords : openRecords;
    }, [view, completedRecords, openRecords]);
    
    const filteredRecords = useMemo(() => {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const startOfWeekStr = startOfWeek.toISOString().split('T')[0];

        return recordsToDisplay
            .filter(record => {
                if (filter === FilterType.TODAY) return record.date === todayStr;
                if (filter === FilterType.WEEKLY) return record.date >= startOfWeekStr && record.date <= todayStr;
                return true;
            })
            .filter(record => {
                if (!searchTerm.trim()) return true;
                return record.id.toString().includes(searchTerm.trim());
            });
    }, [recordsToDisplay, searchTerm, filter]);

    const sortedAndFilteredRecords = useMemo(() => {
        let sortableItems = [...filteredRecords];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                const valA = a[sortConfig.key] || 0;
                const valB = b[sortConfig.key] || 0;
                if (valA < valB) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (valA > valB) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredRecords, sortConfig]);

    const exportToCSV = () => {
        if (sortedAndFilteredRecords.length === 0) {
            showToast("No data to export.", "error");
            return;
        }
        const headers = Object.keys(sortedAndFilteredRecords[0]);
        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(','), ...sortedAndFilteredRecords.map(r => headers.map(h => `"${r[h]}"`).join(','))].join('\n');
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `weighbridge_export_${view}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("Data exported to CSV.");
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-800 dark:text-slate-200 transition-colors">
            <Header theme={theme} setTheme={setTheme} />
            <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
                <Dashboard records={completedRecords} />
                <AIInsights records={view === 'completed' ? sortedAndFilteredRecords : []} />
                <div className="mt-8 bg-white dark:bg-slate-900/50 dark:border dark:border-slate-800 rounded-xl shadow-lg">
                    <div className="border-b border-slate-200 dark:border-slate-800">
                        <nav className="-mb-px flex gap-6 px-6" aria-label="Tabs">
                            <button
                                onClick={() => setView('completed')}
                                className={`${
                                view === 'completed'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
                            >
                                Completed Records
                                <span className="bg-blue-100 text-blue-600 text-xs font-semibold px-2 rounded-full dark:bg-blue-900/50 dark:text-blue-300">{completedRecords.length}</span>
                            </button>
                            <button
                                onClick={() => setView('in-progress')}
                                className={`${
                                view === 'in-progress'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
                            >
                                In-Progress Weighments
                                <span className="bg-slate-200 text-slate-600 text-xs font-semibold px-2 rounded-full dark:bg-slate-700 dark:text-slate-300">{openRecords.length}</span>
                            </button>
                        </nav>
                    </div>

                    <div className="p-4 sm:p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                            <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={exportToCSV}
                                    className="flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
                                >
                                    <ExportIcon />
                                    Export
                                </button>
                                <button
                                    onClick={handleAddNew}
                                    className="flex items-center gap-2 bg-blue-600 dark:bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                                >
                                    <PlusIcon />
                                    New Weigh-in
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            <span className="font-semibold text-slate-600 dark:text-slate-400">Reports:</span>
                            {[FilterType.TODAY, FilterType.WEEKLY, FilterType.ALL].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${filter === f ? 'bg-blue-600 dark:bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                        {view === 'completed' ? (
                             <RecordTable
                                records={sortedAndFilteredRecords}
                                onEdit={handleEdit}
                                onDelete={handleDeleteRequest}
                                onPrint={handlePrint}
                                sortConfig={sortConfig}
                                setSortConfig={setSortConfig}
                            />
                        ) : (
                            <OpenRecordTable
                                records={sortedAndFilteredRecords}
                                onComplete={handleComplete}
                                onDelete={handleDeleteRequest}
                            />
                        )}
                    </div>
                </div>
            </main>
            {isModalOpen && (
                <RecordFormModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    onSave={handleSave} 
                    record={currentRecord}
                    mode={modalMode} 
                />
            )}
            {recordToPrint && ReactDOM.createPortal(
                <Receipt record={recordToPrint} onPrintComplete={handlePrintComplete} />,
                document.getElementById('print-receipt')!
            )}
            <div className="fixed top-4 right-4 z-[100] w-full max-w-xs space-y-3">
                {toasts.map(toast => (
                    <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => setToasts(t => t.filter(t => t.id !== toast.id))} />
                ))}
            </div>
             {deleteCandidateId !== null && (
                <ConfirmationModal
                    isOpen={deleteCandidateId !== null}
                    onClose={() => setDeleteCandidateId(null)}
                    onConfirm={confirmDelete}
                    title="Delete Record"
                    message="Are you sure you want to delete this record? This action cannot be undone."
                />
            )}
        </div>
    );
};

export default App;
