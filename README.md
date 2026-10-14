This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started
Jaden 
First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
merge

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


$ npm install framer-motion
$ npx shadcn@latest add button
npm install tailwindcss-animate
$ npx shadcn@latest init --> For Shadcn

 npm install sonner
$ npm install lucide-react

npm install @supabase/supabase-js

npm install jspdf
npm install canvas-confetti

hello

Chidera1234% -> for testing

Add this to the form: Employment letter, Fully Document Interview, Valid passport/Driving license, certificate of conduct.

Evidence of risk assessment and risk evaluation when a DBS check highlights ‘trace’

 All references are to be verified by a follow-up telephone call, which should be dated and signed by the Appointing Officer

Copies of all relevant qualifications -> make this an array where multiple qualifications can be added

Supervision: make this an array where multiple supervision eg.march, Feb Supervision janaury Supervision, etc + Dates

Add a place where I can add multiple documents and their names. Hello again


## Audit Log

The system now includes a database-backed CRUD audit trail.

- Migration: `supabase/migrations/20260826000000_audit_logs.sql`
- UI: `/audit-log`
- Records `CREATE`, `UPDATE`, and `DELETE` events with the authenticated Supabase user, timestamp, table, record ID, changed fields, and before/after JSON.
- Audit records are written by a `SECURITY DEFINER` PostgreSQL trigger, so individual CRUD screens do not need to remember to call an audit helper.
- Audit logs are read-only to clients and restricted by RLS to authorized administrator roles.
- Add `/audit-log` to a role's `system_permissions.matrix` if a non-admin role should be allowed to see the page.

Apply the migration to the project's Supabase database before using the page..
