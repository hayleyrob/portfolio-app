import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-zinc-300 mb-4">404</h1>
        <h2 className="text-xl text-zinc-400 mb-6">Site Not Found</h2>
        <p className="text-zinc-500 mb-8 max-w-md">
          This site either doesn&apos;t exist or hasn&apos;t been published yet.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
