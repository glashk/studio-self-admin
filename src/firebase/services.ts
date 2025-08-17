import {
    ref,
    set,
    get,
    push,
    update,
    remove,
    onValue,
    off
} from 'firebase/database';
import { database } from './config';

// Database paths
const PATHS = {
    BOOKINGS: 'bookings',
    CUSTOMERS: 'customers',
    TRANSACTIONS: 'transactions',
    SETTINGS: 'settings'
};

// Types
export interface Booking {
    id?: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    date: string;
    time: string;
    service: string;
    duration: number;
    status: 'confirmed' | 'pending' | 'cancelled';
    notes: string;
    createdAt: number;
}

export interface Customer {
    id?: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    joinDate: string;
    totalBookings: number;
    totalSpent: number;
    lastVisit: string;
    notes: string;
    status: 'active' | 'inactive' | 'vip';
    createdAt: number;
}

export interface Transaction {
    id?: string;
    date: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    customer?: string;
    notes?: string;
    createdAt: number;
}

// Generic CRUD operations
export const createRecord = async <T>(
    path: string,
    data: Omit<T, 'id' | 'createdAt'>
): Promise<string> => {
    const newRef = push(ref(database, path));
    const recordData = {
        ...data,
        createdAt: Date.now()
    };
    await set(newRef, recordData);
    return newRef.key || '';
};

export const updateRecord = async <T>(
    path: string,
    id: string,
    data: Partial<T>
): Promise<void> => {
    const recordRef = ref(database, `${path}/${id}`);
    await update(recordRef, data);
};

export const deleteRecord = async (
    path: string,
    id: string
): Promise<void> => {
    const recordRef = ref(database, `${path}/${id}`);
    await remove(recordRef);
};

export const getRecord = async <T>(
    path: string,
    id: string
): Promise<T | null> => {
    const recordRef = ref(database, `${path}/${id}`);
    const snapshot = await get(recordRef);
    if (snapshot.exists()) {
        return { id: snapshot.key, ...snapshot.val() } as T;
    }
    return null;
};

export const getAllRecords = async <T>(path: string): Promise<T[]> => {
    const recordsRef = ref(database, path);
    const snapshot = await get(recordsRef);
    const records: T[] = [];

    if (snapshot.exists()) {
        snapshot.forEach((childSnapshot) => {
            records.push({
                id: childSnapshot.key,
                ...childSnapshot.val()
            } as T);
        });
    }

    return records;
};

export const subscribeToRecords = <T>(
    path: string,
    callback: (records: T[]) => void
): (() => void) => {
    const recordsRef = ref(database, path);

    const unsubscribe = onValue(recordsRef, (snapshot) => {
        const records: T[] = [];

        if (snapshot.exists()) {
            snapshot.forEach((childSnapshot) => {
                records.push({
                    id: childSnapshot.key,
                    ...childSnapshot.val()
                } as T);
            });
        }

        callback(records);
    });

    return () => off(recordsRef, 'value', unsubscribe);
};

// Specific service functions
export const bookingService = {
    create: (data: Omit<Booking, 'id' | 'createdAt'>) =>
        createRecord<Booking>(PATHS.BOOKINGS, data),
    update: (id: string, data: Partial<Booking>) =>
        updateRecord<Booking>(PATHS.BOOKINGS, id, data),
    delete: (id: string) =>
        deleteRecord(PATHS.BOOKINGS, id),
    get: (id: string) =>
        getRecord<Booking>(PATHS.BOOKINGS, id),
    getAll: () =>
        getAllRecords<Booking>(PATHS.BOOKINGS),
    subscribe: (callback: (bookings: Booking[]) => void) =>
        subscribeToRecords<Booking>(PATHS.BOOKINGS, callback)
};

export const customerService = {
    create: (data: Omit<Customer, 'id' | 'createdAt'>) =>
        createRecord<Customer>(PATHS.CUSTOMERS, data),
    update: (id: string, data: Partial<Customer>) =>
        updateRecord<Customer>(PATHS.CUSTOMERS, id, data),
    delete: (id: string) =>
        deleteRecord(PATHS.CUSTOMERS, id),
    get: (id: string) =>
        getRecord<Customer>(PATHS.CUSTOMERS, id),
    getAll: () =>
        getAllRecords<Customer>(PATHS.CUSTOMERS),
    subscribe: (callback: (customers: Customer[]) => void) =>
        subscribeToRecords<Customer>(PATHS.CUSTOMERS, callback)
};

export const transactionService = {
    create: (data: Omit<Transaction, 'id' | 'createdAt'>) =>
        createRecord<Transaction>(PATHS.TRANSACTIONS, data),
    update: (id: string, data: Partial<Transaction>) =>
        updateRecord<Transaction>(PATHS.TRANSACTIONS, id, data),
    delete: (id: string) =>
        deleteRecord(PATHS.TRANSACTIONS, id),
    get: (id: string) =>
        getRecord<Transaction>(PATHS.TRANSACTIONS, id),
    getAll: () =>
        getAllRecords<Transaction>(PATHS.TRANSACTIONS),
    subscribe: (callback: (transactions: Transaction[]) => void) =>
        subscribeToRecords<Transaction>(PATHS.TRANSACTIONS, callback)
}; 