
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { User } from '@/lib/types';
import { checkTenantAccess, checkWritePermission } from '@/lib/logic';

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

    // Tenant Isolation: Users can only access data of their tenant
    const access = checkTenantAccess(user, tenantId);
    if (!access.allowed) {
        return NextResponse.json({ error: access.error }, { status: 403 });
    }

    const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('date', { ascending: false });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { tenantId, type, amount, category, description, date } = body;

        if (!tenantId || !type || amount === undefined || !category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const user = await getUser(req);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Tenant Isolation & RBAC
        const access = checkWritePermission(user, tenantId);
        if (!access.allowed) {
            return NextResponse.json({ error: access.error }, { status: 403 });
        }

        // Validation
        const amountNum = Number(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            return NextResponse.json({ error: 'Amount must be a positive number.' }, { status: 400 });
        }

        if (!['income', 'expense'].includes(type)) {
            return NextResponse.json({ error: 'Invalid type. Must be income or expense.' }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('transactions')
            .insert([
                {
                    tenant_id: tenantId,
                    created_by: user.id,
                    type,
                    amount: amountNum,
                    category,
                    description: description || '',
                    date: date || new Date().toISOString(),
                }
            ])
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: 'Invalid Request' }, { status: 400 });
    }
}
