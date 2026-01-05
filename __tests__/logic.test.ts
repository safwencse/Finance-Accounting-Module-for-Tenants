
import { checkTenantAccess, checkWritePermission, calculateFinancialSummary } from '../lib/logic';
import { User, Transaction } from '../lib/types';

describe('Finance Module Logic', () => {
    const adminUser: User = { id: 'u1', email: 'admin@a.com', tenant_id: 't1', role: 'admin' };
    const viewerUser: User = { id: 'u2', email: 'view@a.com', tenant_id: 't1', role: 'viewer' };
    const otherUser: User = { id: 'u3', email: 'spy@b.com', tenant_id: 't2', role: 'admin' };

    test('Tenant Isolation: Users cannot access another tenant', () => {
        expect(checkTenantAccess(adminUser, 't1').allowed).toBe(true);
        expect(checkTenantAccess(adminUser, 't2').allowed).toBe(false);
        expect(checkTenantAccess(otherUser, 't1').allowed).toBe(false);
    });

    test('RBAC: Only admin can write', () => {
        // Admin in correct tenant
        expect(checkWritePermission(adminUser, 't1').allowed).toBe(true);
        // Viewer in correct tenant
        expect(checkWritePermission(viewerUser, 't1').allowed).toBe(false);
        // Admin in WRONG tenant
        expect(checkWritePermission(otherUser, 't1').allowed).toBe(false);
    });

    test('Financial Calculations: Sums are correct', () => {
        // Note: Casting or partial object usage for the test
        const txs = [
            { type: 'income', amount: 100 },
            { type: 'income', amount: 50.50 },
            { type: 'expense', amount: 30 },
            { type: 'expense', amount: 10.25 },
        ] as any;

        const summary = calculateFinancialSummary(txs);

        expect(summary.totalIncome).toBe(150.50);
        expect(summary.totalExpense).toBe(40.25);
        expect(summary.balance).toBe(110.25);
    });
});
