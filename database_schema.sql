-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Tenants
create table if not exists tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamp with time zone default now()
);

-- Users
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  tenant_id uuid references tenants(id) on delete cascade not null,
  role text check (role in ('admin', 'viewer')) not null default 'viewer',
  created_at timestamp with time zone default now()
);

-- Transactions
create table if not exists transactions (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  created_by uuid references users(id) on delete set null not null,
  type text check (type in ('income', 'expense')) not null,
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  description text,
  date timestamp with time zone default now() not null,
  created_at timestamp with time zone default now()
);

-- Documents
create table if not exists documents (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid references transactions(id) on delete cascade not null,
  file_url text not null,
  created_at timestamp with time zone default now()
);


create index if not exists idx_transactions_tenant on transactions(tenant_id);
create index if not exists idx_users_email on users(email);
create index if not exists idx_users_tenant on users(tenant_id);

