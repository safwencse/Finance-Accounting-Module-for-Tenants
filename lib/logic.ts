
import { User, Transaction, FinancialSummary } from './types';

export function checkTenantAccess(user: User, tenantId: string): { allowed: boolean; error?: string } {
    if (user.tenant_id !== tenantId) {
        return { allowed: false, error: 'Forbidden: Accessing data of another tenant is not allowed.' };
    }
    return { allowed: true };
}

export function checkWritePermission(user: User, tenantId: string): { allowed: boolean; error?: string } {
    // First check isolation
    const access = checkTenantAccess(user, tenantId);
    if (!access.allowed) return access;

    // Then check RBAC
    if (user.role !== 'admin') {
        return { allowed: false, error: 'Forbidden: You do not have permission to create transactions.' };
    }
    return { allowed: true };
}

export function calculateFinancialSummary(transactions: Pick<Transaction, 'type' | 'amount'>[]): FinancialSummary {
    const summary = transactions.reduce(
        (acc, curr) => {
            const val = Number(curr.amount);
            if (curr.type === 'income') {
                acc.totalIncome += val;
            } else if (curr.type === 'expense') {
                acc.totalExpense += val;
            }
            return acc;
        },
        { totalIncome: 0, totalExpense: 0, balance: 0 }
    );

    // Fix floating point issues roughly
    summary.totalIncome = Number(summary.totalIncome.toFixed(2));
    summary.totalExpense = Number(summary.totalExpense.toFixed(2));
    summary.balance = Number((summary.totalIncome - summary.totalExpense).toFixed(2));

    return summary;
}
