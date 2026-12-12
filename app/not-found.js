import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center py-20">
      <span className="text-xs uppercase tracking-[0.24em] text-[#B8502E] font-semibold">
        404 — Archive Entry Missing
      </span>
      <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#121212] mt-2">
        Page Not Found
      </h1>
      <p className="text-sm text-[#66625B] max-w-md mt-3 leading-relaxed">
        The destination you requested is unavailable. Explore our seasonal collections or return
        to the Maison Véra homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#2A2A2A]"
        >
          Return Home
        </Link>
        <Link
          href="/shop"
          className="px-7 py-3.5 rounded-full border border-[#E6E1D9] bg-white text-[#121212] text-xs font-semibold uppercase tracking-widest hover:border-[#121212]"
        >
          Browse Collection
        </Link>
      </div>
    </div>
  );
}
