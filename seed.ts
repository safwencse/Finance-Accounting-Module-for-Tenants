
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Missing Supabase environment variables in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
    console.log('🌱 Starting seed...');

    // 1. Tenants
    console.log('Creating Tenants...');
    const { data: tenants, error: tenantError } = await supabase
        .from('tenants')
        .insert([
            { name: 'Club Alpha' },
            { name: 'Club Beta' }
        ])
        .select();

    if (tenantError) {
        console.error('Error creating tenants:', tenantError.message);
        return;
    }

    const alpha = tenants.find(t => t.name === 'Club Alpha');
    const beta = tenants.find(t => t.name === 'Club Beta');

    // 2. Users
    console.log('Creating Users...');
    const { data: users, error: userError } = await supabase
        .from('users')
        .insert([
            { email: 'admin@alpha.com', tenant_id: alpha.id, role: 'admin' },
            { email: 'viewer@alpha.com', tenant_id: alpha.id, role: 'viewer' },
            { email: 'admin@beta.com', tenant_id: beta.id, role: 'admin' },
        ])
        .select();

    if (userError) {
        console.error('Error creating users:', userError.message);
        return;
    }

    const alphaAdmin = users.find(u => u.email === 'admin@alpha.com');
    const betaAdmin = users.find(u => u.email === 'admin@beta.com');

    // 3. Transactions
    console.log('Creating Transactions...');
    const { error: txError } = await supabase
        .from('transactions')
        .insert([
            // Alpha Transactions
            {
                tenant_id: alpha.id, created_by: alphaAdmin.id, type: 'income', amount: 5000,
                category: 'Membership Fees', description: 'Q1 Dues', date: new Date().toISOString()
            },
            {
                tenant_id: alpha.id, created_by: alphaAdmin.id, type: 'expense', amount: 150.50,
                category: 'Utilities', description: 'Electricity', date: new Date().toISOString()
            },
            // Beta Transactions
            {
                tenant_id: beta.id, created_by: betaAdmin.id, type: 'income', amount: 3000,
                category: 'Grants', description: 'City Grant', date: new Date().toISOString()
            },
            {
                tenant_id: beta.id, created_by: betaAdmin.id, type: 'expense', amount: 2000,
                category: 'Rent', description: 'Venue Rent', date: new Date().toISOString()
            },
        ]);

    if (txError) {
        console.error('Error creating transactions:', txError.message);
        return;
    }

    console.log('✅ Seeding complete!');
    console.log('Tenants Created:', tenants.length);
    console.log('Users Created:', users.length);
}

seed().catch(e => console.error(e));
