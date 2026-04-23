import Link from 'next/link';

const branches = [
  { slug: 'rondeau', label: 'Rondeau' },
  { slug: 'caseros', label: 'Caseros' },
  { slug: 'parana', label: 'Paraná' },
];

export default function Home() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col gap-6 text-center">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">StudiOS · Reseñas</h1>
          <p className="text-sm text-neutral-400">
            Links rápidos para reseñas de Google.
          </p>
        </header>

        <ul className="flex flex-col gap-3">
          {branches.map((b) => (
            <li key={b.slug}>
              <Link
                href={`/r/${b.slug}`}
                className="block w-full rounded-2xl border border-neutral-800 bg-neutral-900 px-5 py-4 text-left text-sm font-medium transition hover:border-neutral-700 hover:bg-neutral-800"
              >
                <span className="block text-base">{b.label}</span>
                <span className="text-xs text-neutral-500">/r/{b.slug}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
