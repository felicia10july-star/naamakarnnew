import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-24 text-center">
        <div className="text-8xl mb-6">🕉️</div>
        <h1 className="text-5xl font-extrabold text-[#cc5200] mb-3">404</h1>
        <h2 className="text-2xl font-bold text-[#5a2200] mb-4">Page Not Found</h2>
        <p className="text-[#4a2600] mb-8 leading-relaxed">
          The page you are looking for has wandered off like a leaf in the wind. Let us guide you back to the path.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/en" className="bg-gradient-to-br from-[#ff9933] to-[#ff5e00] text-white font-extrabold px-8 py-3 rounded-full no-underline hover:shadow-lg transition-all">
            🏠 Go Home
          </Link>
          <Link href="/en/rashi" className="border-2 border-[#ff9933] text-[#cc5200] font-extrabold px-8 py-3 rounded-full no-underline hover:bg-orange-50 transition-all">
            🔭 Browse by Rashi
          </Link>
        </div>
      </main>
    </>
  );
}
