
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { WeighmentRecord } from '../types';

type ModalMode = 'new' | 'complete' | 'edit';

interface RecordFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (recordData: Partial<WeighmentRecord>) => void;
    record: WeighmentRecord | null;
    mode: ModalMode;
}

const titles: Record<ModalMode, string> = {
    new: 'Start New Weigh-in',
    complete: 'Complete Weighment',
    edit: 'Edit Record',
};

const RecordFormModal: React.FC<RecordFormModalProps> = ({ isOpen, onClose, onSave, record, mode }) => {
    const [isFormValid, setIsFormValid] = useState(false);
    const [formData, setFormData] = useState<Partial<WeighmentRecord>>({});
    const [error, setError] = useState('');

    const isCompleting = mode === 'complete';

    useEffect(() => {
        if (record) {
            setFormData({
                vehicleNumber: record.vehicleNumber,
                driverName: record.driverName || '',
                ownerName: record.ownerName || '',
                cnic: record.cnic || '',
                material: record.material || '',
                partyName: record.partyName || '',
                scalingFee: record.scalingFee,
                firstWeight: record.firstWeight,
                secondWeight: record.secondWeight,
            });
        } else {
            setFormData({
                vehicleNumber: '',
                driverName: '',
                ownerName: '',
                cnic: '',
                material: '',
                partyName: '',
                scalingFee: 0,
                firstWeight: 0,
                secondWeight: 0,
            });
        }
        setError('');
    }, [record, isOpen]);

    useEffect(() => {
        const hasVehicleNumber = (formData.vehicleNumber || '').trim() !== '';
        const hasFirstWeight = (formData.firstWeight || 0) > 0;
        
        if (mode === 'new') {
            setIsFormValid(hasVehicleNumber && hasFirstWeight);
        } else if (mode === 'complete') {
            const hasSecondWeight = (formData.secondWeight || 0) > 0;
            setIsFormValid(hasSecondWeight);
        } else { // edit mode
            const hasSecondWeight = (formData.secondWeight || 0) > 0;
            setIsFormValid(hasVehicleNumber && hasFirstWeight && hasSecondWeight);
        }
    }, [formData, mode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) {
            setError('Please fill all required fields correctly for this step.');
            return;
        }
        setError('');
        onSave(formData);
    };

    if (!isOpen) return null;

    const netWeight = Math.abs((formData.firstWeight || 0) - (formData.secondWeight || 0));

    return ReactDOM.createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
                <form onSubmit={handleSubmit} className="flex-grow flex flex-col">
                    <div className="p-6 flex-grow">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">{titles[mode]}</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Vehicle Number" name="vehicleNumber" value={formData.vehicleNumber || ''} onChange={handleChange} required disabled={isCompleting} />
                            <InputField label="Driver Name (optional)" name="driverName" value={formData.driverName || ''} onChange={handleChange} disabled={isCompleting} />
                            <InputField label="Owner Name (optional)" name="ownerName" value={formData.ownerName || ''} onChange={handleChange} disabled={isCompleting} />
                            <InputField label="CNIC (optional)" name="cnic" value={formData.cnic || ''} onChange={handleChange} disabled={isCompleting} />
                            <InputField label="Material / Load Type (optional)" name="material" value={formData.material || ''} onChange={handleChange} disabled={isCompleting} />
                            <InputField label="Party / Company Name (optional)" name="partyName" value={formData.partyName || ''} onChange={handleChange} disabled={isCompleting} />
                            <InputField label="Scaling Fee" name="scalingFee" type="number" value={formData.scalingFee || 0} onChange={handleChange} required disabled={isCompleting} />
                            <InputField label="First Weight (Gross/Tare)" name="firstWeight" type="number" value={formData.firstWeight || 0} onChange={handleChange} required disabled={isCompleting} />
                            
                            {mode !== 'new' && (
                                <InputField label="Second Weight" name="secondWeight" type="number" value={formData.secondWeight || 0} onChange={handleChange} required={mode !== 'new'} autoFocus={isCompleting} />
                            )}
                            
                             <div className="md:col-span-2 bg-slate-100 dark:bg-slate-800 p-3 rounded-md">
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Net Weight (KG)</p>
                                <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
                                    {netWeight.toLocaleString()}
                                </p>
                            </div>
                        </div>
                        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 flex justify-end gap-3 sticky bottom-0">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Cancel</button>
                        <button type="submit" className="py-2 px-4 bg-blue-600 dark:bg-blue-500 text-white font-semibold rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={!isFormValid}>Save Record</button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

const InputField: React.FC<{ label: string; name: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; required?: boolean; disabled?: boolean; autoFocus?: boolean; }> = 
({ label, name, value, onChange, type = 'text', required = false, disabled = false, autoFocus = false }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            autoFocus={autoFocus}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 disabled:bg-slate-100 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
        />
    </div>
);

export default RecordFormModal;
