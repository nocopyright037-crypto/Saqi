export interface WeighmentRecord {
    id: number; // Receipt number
    vehicleNumber: string;
    driverName?: string;
    ownerName?: string;
    cnic?: string;
    material?: string;
    partyName?: string;
    scalingFee: number;
    firstWeight: number;
    secondWeight: number;
    netWeight: number;
    date: string;
    time: string;
    [key: string]: any; // Allow indexing with string for sorting
}

export enum FilterType {
    TODAY = 'Today',
    WEEKLY = 'This Week',
    ALL = 'All Time',
}

export type SortConfig = {
    key: keyof WeighmentRecord;
    direction: 'ascending' | 'descending';
};
