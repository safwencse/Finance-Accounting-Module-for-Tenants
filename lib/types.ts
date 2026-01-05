
export type Role = 'admin' | 'viewer';

export interface Tenant {
    id: string;
    name: string;
}

export interface User {
    id: string;
    email: string;
    tenant_id: string;
    role: Role;
}

export interface Transaction {
    id: string;
    tenant_id: string;
    created_by: string;
    type: 'income' | 'expense';
    amount: number;
    category: string;
    description: string | null;
    date: string;
}

export interface FinancialSummary {
    totalIncome: number;
    totalExpense: number;
    balance: number;
}
