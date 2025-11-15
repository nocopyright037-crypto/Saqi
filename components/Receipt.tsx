
import React, { useEffect, useRef } from 'react';
import { WeighmentRecord } from '../types';

interface ReceiptProps {
    record: WeighmentRecord;
    onPrintComplete: () => void;
}

const Receipt: React.FC<ReceiptProps> = ({ record, onPrintComplete }) => {
    const hasPrintedRef = useRef(false);
    const KG_PER_MAUND = 40;

    useEffect(() => {
        const handleAfterPrint = () => {
            onPrintComplete();
        };

        window.addEventListener('afterprint', handleAfterPrint);

        if (!hasPrintedRef.current) {
            hasPrintedRef.current = true;
            const timer = setTimeout(() => {
                window.print();
            }, 150); // Increased delay slightly for complex DOM

            return () => {
                clearTimeout(timer);
                window.removeEventListener('afterprint', handleAfterPrint);
            };
        }

        return () => {
            window.removeEventListener('afterprint', handleAfterPrint);
        };
    }, [onPrintComplete]);

    const formatMaunds = (kg: number) => (kg / KG_PER_MAUND).toFixed(2);
    const netWeightInMaunds = formatMaunds(record.netWeight);

    const qrData = `Receipt No: ${record.id}\nVehicle: ${record.vehicleNumber}\nNet Weight: ${record.netWeight} KG (${netWeightInMaunds} Maunds)\nDate: ${record.date} ${record.time}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(qrData)}`;

    return (
        <div className="bg-white p-1 font-mono text-xs text-black w-[58mm] box-border border border-black">
            {/* Header */}
            <div className="text-center border-b border-black pb-1">
                <h1 className="font-bold text-sm uppercase">Global Weighing Systems</h1>
                <p className="text-[9px]">123 Industrial Zone, Metropolis</p>
                <p className="text-[9px]">Phone: (123) 456-7890</p>
            </div>

            {/* Title and Info */}
            <div className="text-center my-1">
                <h2 className="font-bold uppercase text-[11px]">Weight Ticket</h2>
            </div>
            <div className="grid grid-cols-2 gap-x-2 text-[10px]">
                <span>Receipt #:</span><span className="font-bold text-right">{record.id}</span>
                <span>Date:</span><span className="text-right">{record.date}</span>
                <span>Time:</span><span className="text-right">{record.time}</span>
            </div>
            
            <hr className="border-dashed border-black my-1" />

            {/* Vehicle Details */}
            <div className="grid grid-cols-[auto_1fr] gap-x-2 text-[10px]">
                <span>Vehicle #:</span><strong className="text-right">{record.vehicleNumber}</strong>
                <span>Company:</span><span className="text-right">{record.partyName || 'N/A'}</span>
                <span>Driver:</span><span className="text-right">{record.driverName || 'N/A'}</span>
                <span>Material:</span><span className="text-right">{record.material || 'N/A'}</span>
            </div>

            <hr className="border-dashed border-black my-1" />

            {/* Weight Details */}
            <table className="w-full text-[10px] my-1">
                <thead>
                    <tr>
                        <th className="text-left font-normal">Description</th>
                        <th className="text-right font-normal">KG</th>
                        <th className="text-right font-normal">Maunds</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>First Weight:</td>
                        <td className="text-right">{record.firstWeight.toLocaleString()}</td>
                        <td className="text-right">{formatMaunds(record.firstWeight)}</td>
                    </tr>
                    <tr>
                        <td>Second Weight:</td>
                        <td className="text-right">{record.secondWeight.toLocaleString()}</td>
                        <td className="text-right">{formatMaunds(record.secondWeight)}</td>
                    </tr>
                </tbody>
            </table>
            
            <div className="bg-black text-white font-bold p-1 my-1 text-center">
                <div className="text-sm">
                    <div className="flex justify-between items-center">
                        <span>NET WEIGHT (KG)</span>
                        <span>{record.netWeight.toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between items-center mt-1 text-xs">
                        <span>NET WEIGHT (Maunds)</span>
                        <span>{netWeightInMaunds}</span>
                    </div>
                </div>
            </div>

            {/* Fee */}
            <div className="flex justify-between text-[10px] mt-1">
                <span>Scaling Fee:</span>
                <strong className="font-bold">${record.scalingFee.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
            </div>

            {/* Footer */}
            <div className="text-center mt-3">
                <img src={qrCodeUrl} alt="Receipt QR Code" className="mx-auto" />
                <p className="text-[9px] mb-4">Scan for details</p>
                <div className="border-t border-black w-3/4 mx-auto pt-1">
                    <p className="text-[10px]">Signature</p>
                </div>
                <p className="font-bold mt-2 text-[11px]">Thank You!</p>
            </div>
        </div>
    );
};

export default Receipt;
