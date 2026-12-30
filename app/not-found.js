import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center py-20">
      <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-charcoal mt-2">
        We could not find that page
      </h1>
      <p className="text-sm text-muted max-w-md mt-3 leading-relaxed">
        That page has moved or no longer exists. The shop is a good place to start again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="px-7 py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest hover:bg-charcoal-soft"
        >
          Go home
        </Link>
        <Link
          href="/shop"
          className="px-7 py-3.5 border border-beige bg-white text-charcoal text-xs font-semibold uppercase tracking-widest hover:border-charcoal"
        >
          Go to the shop
        </Link>
      </div>
    </div>
  );
}
