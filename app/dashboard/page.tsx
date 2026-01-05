
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../auth-context';
import { Transaction, FinancialSummary } from '@/lib/types';
import { Plus, LogOut } from 'lucide-react';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<FinancialSummary>({ totalIncome: 0, totalExpense: 0, balance: 0 });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(true);

    // Form State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        amount: '',
        type: 'expense' as 'income' | 'expense',
        category: '',
        description: ''
    });

    useEffect(() => {
        if (!user) {
            router.push('/');
            return;
        }
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const fetchData = async () => {
        if (!user) return;
        try {
            const headers = { 'x-user-id': user.id };

            const [sumRes, txRes] = await Promise.all([
                fetch(`/api/summary?tenantId=${user.tenant_id}`, { headers }),
                fetch(`/api/transactions?tenantId=${user.tenant_id}`, { headers })
            ]);

            if (sumRes.ok) setSummary(await sumRes.json());
            if (txRes.ok) setTransactions(await txRes.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                body: JSON.stringify({
                    tenantId: user.tenant_id,
                    ...formData,
                    amount: Number(formData.amount)
                })
            });

            if (!res.ok) {
                const err = await res.json();
                alert(err.error || 'Failed to create transaction');
                return;
            }

            setFormData({ amount: '', type: 'expense', category: '', description: '' });
            setIsFormOpen(false);
            fetchData(); // Refresh
        } catch (e) {
            console.error(e);
            alert('Error creating transaction');
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-black text-white p-4 md:p-8 font-sans">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 pb-6 border-b border-gray-900">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">{user.tenants?.name}</h1>
                    <p className="text-gray-500 text-sm mt-1">Logged in as {user.email} • <span className="uppercase text-xs font-semibold px-2 py-0.5 rounded bg-gray-900 text-gray-400 border border-gray-800">{user.role}</span></p>
                </div>
                <button onClick={() => { logout(); router.push('/'); }} className="text-gray-400 hover:text-white flex items-center gap-2 px-4 py-2 hover:bg-gray-900 rounded-lg transition-colors border border-transparent hover:border-gray-800">
                    <LogOut size={16} /> Logout
                </button>
            </header>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-gray-900/40 border border-gray-800 p-8 rounded-2xl backdrop-blur-sm">
                    <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Net Balance</div>
                    <div className={`text-4xl font-bold ${summary.balance >= 0 ? 'text-white' : 'text-red-400'}`}>
                        ${summary.balance.toFixed(2)}
                    </div>
                </div>
                <div className="bg-gray-900/40 border border-gray-800 p-8 rounded-2xl backdrop-blur-sm">
                    <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Total Income
                    </div>
                    <div className="text-4xl font-bold text-emerald-400">
                        +${summary.totalIncome.toFixed(2)}
                    </div>
                </div>
                <div className="bg-gray-900/40 border border-gray-800 p-8 rounded-2xl backdrop-blur-sm">
                    <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-rose-500"></div> Total Expenses
                    </div>
                    <div className="text-4xl font-bold text-rose-400">
                        -${summary.totalExpense.toFixed(2)}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold tracking-tight">Recent Transactions</h2>
                {user.role === 'admin' ? (
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all text-sm font-medium shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30"
                    >
                        <Plus size={18} /> Add Transaction
                    </button>
                ) : (
                    <div className="text-sm text-gray-500 italic px-4 py-2 border border-gray-900 rounded-lg">
                        Read-only access
                    </div>
                )}
            </div>

            {/* List */}
            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl overflow-hidden backdrop-blur-sm">
                {transactions.length === 0 ? (
                    <div className="p-12 text-center text-gray-600 border-dashed border border-gray-800 m-4 rounded-xl">No transactions found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-black/20 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800">
                                <tr>
                                    <th className="p-5 font-semibold">Date</th>
                                    <th className="p-5 font-semibold">Category</th>
                                    <th className="p-5 font-semibold">Description</th>
                                    <th className="p-5 font-semibold text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800/50">
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="hover:bg-gray-800/20 transition-colors group">
                                        <td className="p-5 text-gray-400 text-sm group-hover:text-gray-300">{new Date(tx.date).toLocaleDateString()}</td>
                                        <td className="p-5">
                                            <span className="px-2.5 py-1 rounded-full bg-gray-800 text-xs text-gray-300 border border-gray-700 font-medium">
                                                {tx.category}
                                            </span>
                                        </td>
                                        <td className="p-5 text-gray-400 group-hover:text-gray-200">{tx.description || '-'}</td>
                                        <td className={`p-5 text-right font-medium text-base ${tx.type === 'income' ? 'text-emerald-400' : 'text-gray-200'}`}>
                                            {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isFormOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-bold text-white">New Transaction</h3>
                            <button onClick={() => setIsFormOpen(false)} className="text-gray-500 hover:text-white transition-colors">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="flex gap-3 bg-black/20 p-1 rounded-xl">
                                <label className="flex-1 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="type"
                                        value="income"
                                        checked={formData.type === 'income'}
                                        onChange={e => setFormData({ ...formData, type: 'income' as any })}
                                        className="hidden peer"
                                    />
                                    <div className="p-3 rounded-lg text-center peer-checked:bg-emerald-500/10 peer-checked:text-emerald-400 peer-checked:shadow-sm transition-all text-sm font-medium text-gray-500 hover:text-gray-300">
                                        Income
                                    </div>
                                </label>
                                <label className="flex-1 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="type"
                                        value="expense"
                                        checked={formData.type === 'expense'}
                                        onChange={e => setFormData({ ...formData, type: 'expense' as any })}
                                        className="hidden peer"
                                    />
                                    <div className="p-3 rounded-lg text-center peer-checked:bg-rose-500/10 peer-checked:text-rose-400 peer-checked:shadow-sm transition-all text-sm font-medium text-gray-500 hover:text-gray-300">
                                        Expense
                                    </div>
                                </label>
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2 font-medium">Amount</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                        className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 pl-8 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-gray-600"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2 font-medium">Category</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    placeholder="e.g. Rent, Membership, Supplies"
                                    className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-gray-600"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2 font-medium">Description</label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Optional details..."
                                    className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-gray-600"
                                />
                            </div>

                            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-3.5 rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 mt-2">
                                Save Transaction
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
