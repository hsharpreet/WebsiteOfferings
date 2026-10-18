import Link from "next/link";

/**
 * Placeholder for the Bookfront marketing site (apex domain). The real marketing page is
 * week 9 in docs/07; until then this links to the demo shop.
 */
export default function Home() {
  return (
    <main className="relative z-10 mx-auto flex min-h-[100svh] max-w-2xl flex-col justify-center px-6 py-16">
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" />
        <div className="glow glow-blue" />
      </div>
      <div className="pane relative p-8 sm:p-10">
        <h1 className="display m-0 text-4xl sm:text-5xl">Bookfront</h1>
        <p className="m-0 mt-4 text-lg text-ice/90">
          A website with online booking for your barbershop or salon. Answer a few questions, and it&apos;s live tonight.
        </p>
        <p className="m-0 mt-2 text-chrome">Launching in Alberta, fall 2026.</p>
        <Link href="/s/northline" className="btn btn-primary mt-8">
          See a demo shop
        </Link>
      </div>
    </main>
  );
}
