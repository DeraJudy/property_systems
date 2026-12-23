import Link from "next/link";

// Sign-up is closed: accounts are made by an organisation's Admin, who invites people from the
// Users page in the new Regwell (each invite puts them in that organisation). Anyone who signed
// themselves up would belong to no organisation, and any organisation's Admin could claim them.

export const metadata = { title: "Sign-up is closed | Regwell" };

export default function RegisterPage() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="font-serif text-3xl tracking-tight text-foreground">Sign-up is closed</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Regwell accounts are made by your organisation. Ask your manager or administrator to invite
          you: you&apos;ll get an email with a link to choose your password.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground"
        >
          Back to sign in
        </Link>
      </div>
    </section>
  );
}
