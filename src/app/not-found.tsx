import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-4">
      <div className="text-center">
        <p className="text-sm font-black uppercase tracking-[0.16em] text-emerald">404</p>
        <h1 className="mt-3 text-3xl font-black text-ink">Page not found</h1>
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-radius-md bg-ink px-5 text-sm font-bold text-white">
          Back to home
        </Link>
      </div>
    </main>
  );
}
