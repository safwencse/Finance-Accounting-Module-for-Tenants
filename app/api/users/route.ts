
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    // Helper endpoint to list users for the login simulation
    const { data, error } = await supabase
        .from('users')
        .select('*, tenants (name)');

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data);
}
