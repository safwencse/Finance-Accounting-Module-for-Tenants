
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { User } from '@/lib/types';
import { checkTenantAccess, calculateFinancialSummary } from '@/lib/logic';

async function getUser(req: Request): Promise<User | null> {
    const userId = req.headers.get('x-user-id');
    if (!userId) return null;

    const { data, error } = await supabase.from('users').select('*').eq('id', userId).single();
    if (error || !data) return null;
    return data as User;
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
        return NextResponse.json({ error: 'Missing tenantId' }, { status: 400 });
    }

    const user = await getUser(req);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Tenant Isolation
    const access = checkTenantAccess(user, tenantId);
    if (!access.allowed) {
        return NextResponse.json({ error: access.error }, { status: 403 });
    }

    // Retrieve amounts and types to calculate summary
    const { data, error } = await supabase
        .from('transactions')
        .select('type, amount')
        .eq('tenant_id', tenantId);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const summary = calculateFinancialSummary(data as any);

    return NextResponse.json(summary);
}
