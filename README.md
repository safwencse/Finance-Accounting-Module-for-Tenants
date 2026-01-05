# Tenant Finance Module

A strict, minimal finance and accounting module for tenants, focused on security, tenant isolation, and RBAC.

## Prerequisites

- Node.js >= 18
- Supabase Account (or PostgreSQL database)
- npm

## Setup

1. **Clone & Install**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Database Setup**
   Run the SQL script `database_schema.sql` in your Supabase SQL Editor. This will create the necessary tables (`tenants`, `users`, `transactions`, `documents`).

   **Important:** You must insert some seed data to use the application, as the Registration flow is out of scope.
   
   *Example Seed Steps (SQL):*
   ```sql
   -- 1. Create Tenants
   INSERT INTO tenants (name) VALUES ('Club Alpha'), ('Club Beta');
   
   -- 2. Get Tenant IDs
   SELECT * FROM tenants;
   
   -- 3. Create Users (Replace 'tenant-uuid' with actual IDs from step 2)
   -- Club Alpha Admin
   INSERT INTO users (email, tenant_id, role) VALUES ('admin@alpha.com', 'UUID_FROM_ABOVE', 'admin');
   -- Club Alpha Viewer
   INSERT INTO users (email, tenant_id, role) VALUES ('viewer@alpha.com', 'UUID_FROM_ABOVE', 'viewer');
   -- Club Beta Spy (to test isolation)
   INSERT INTO users (email, tenant_id, role) VALUES ('admin@beta.com', 'OTHER_UUID', 'admin');
   ```

4. **Run Application**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features & Usage

1.  **Login Simulation**: The landing page lists all users in the database. Click a user to "authenticate" as them. This simulates a real login by storing the User ID in session context.
2.  **Dashboard**:
    -   **Summary**: View real-time Total Income, Total Expense, and Net Balance.
    -   **Transactions**: View recent transactions sorted by date.
    -   **Create Transaction**: (Admin only) Add new Income or Expense.
3.  **Security**:
    -   **Tenant Isolation**: Users can only see and act on data within their Tenant ID.
    -   **RBAC**: Only users with 'admin' role can create transactions. 'viewer' role is read-only.
    -   **Validation**: Backend validates positive amounts and correct types.

## Testing

The project includes unit tests for the core business logic (Isolation, RBAC checks, Financial Math).

Run tests with:
```bash
npm test
```

## Tech Stack

-   **Framework**: Next.js 15 (App Router)
-   **Language**: TypeScript
-   **Styling**: TailwindCSS
-   **Database**: PostgreSQL / Supabase
-   **Testing**: Jest
