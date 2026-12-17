'use client';

import { useAppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { resolveIndexableNavHref } from '@/lib/seo/locales';

function calcNumerology(name: string) {
  const CHALDEAN: Record<string, number> = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8,
  };
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const sum = letters.reduce((acc, l) => acc + (CHALDEAN[l] ?? 0), 0);
  let n = sum;
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split('').reduce((a, d) => a + parseInt(d), 0);
  }
  return { sum, destiny: n };
}

const DESTINY_MEANINGS: Record<number, string> = {
  1: 'Leadership, independence, pioneering',
  2: 'Cooperation, diplomacy, harmony',
  3: 'Creativity, joy, self-expression',
  4: 'Stability, discipline, hard work',
  5: 'Freedom, adventure, versatility',
  6: 'Love, responsibility, nurturing',
  7: 'Wisdom, spirituality, intuition',
  8: 'Ambition, authority, material success',
  9: 'Compassion, global awareness, idealism',
  11: 'Spiritual illumination, intuition (Master)',
  22: 'Master builder, visionary (Master)',
  33: 'Master teacher, humanitarian (Master)',
};

export default function ShortlistClient() {
  const { language, shortlist, removeFromShortlist } = useAppContext();
  const homeHref = resolveIndexableNavHref('/', language);

  if (shortlist.length === 0) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="card p-12 inline-block" style={{ animation: 'none' }}>
            <span className="text-6xl block mb-4">💛</span>
            <h1 className="text-2xl font-extrabold text-[#cc5200] mb-3">Your Shortlist is Empty</h1>
            <p className="text-[#5a2200] mb-6">
              Generate names on the homepage and save your favourites here.
            </p>
            <Link
              href={homeHref}
              className="inline-block bg-gradient-to-br from-[#ff9933] to-[#ff5e00] text-white font-extrabold px-8 py-3 rounded-full hover:shadow-lg transition-all no-underline"
            >
              ✨ Generate Names
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-[#cc5200]">
              ❤️ My Shortlist
            </h1>
            <p className="text-[#5a2200] mt-1">{shortlist.length} name{shortlist.length !== 1 ? 's' : ''} saved</p>
          </div>
          <Link
            href={homeHref}
            className="text-sm font-bold text-[#ff9933] border border-orange-200 rounded-full px-4 py-2 hover:border-orange-400 transition-all no-underline"
          >
            + Add More
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {shortlist.map((name) => {
            const { destiny } = calcNumerology(name.name_latin);
            return (
              <div
                key={name.id}
                className="card p-5 relative group"
                style={{ animation: 'none' }}
              >
                <button
                  onClick={() => removeFromShortlist(name.id)}
                  className="absolute top-3 right-3 text-gray-300 hover:text-red-400 font-bold text-lg transition-colors bg-none border-none cursor-pointer"
                  aria-label="Remove from shortlist"
                >
                  ✕
                </button>

                {/* Name */}
                <div className="mb-3">
                  <h2 className="text-2xl font-extrabold text-[#cc5200]">{name.name_latin}</h2>
                  <p className="text-lg font-bold text-[#ff9933]">{name.name_native}</p>
                </div>

                {/* Meaning */}
                <p className="text-sm text-[#4a2600] leading-relaxed mb-4">{name.meaning}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-orange-100 text-[#cc5200] text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full">
                    {name.gender}
                  </span>
                  <span className="bg-amber-50 text-[#5a2200] text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full">
                    {name.classification}
                  </span>
                  {name.rashi && (
                    <span className="bg-orange-50 text-[#cc5200] text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full">
                      {name.rashi}
                    </span>
                  )}
                </div>

                {/* Chaldean Numerology */}
                <div className="border-t border-orange-100 pt-3">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wide mb-1">
                    Chaldean Destiny Number
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-extrabold text-[#ff9933]">{destiny}</span>
                    <p className="text-xs text-[#4a2600] leading-snug">
                      {DESTINY_MEANINGS[destiny] ?? 'Unique energy path'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Share/Print bar */}
        <div className="mt-10 p-5 card flex flex-col md:flex-row items-center justify-between gap-4" style={{ animation: 'none' }}>
          <p className="text-[#5a2200] font-bold">
            💡 Tip: Share this page or screenshot your shortlist to discuss with family.
          </p>
          <button
            onClick={() => window.print()}
            className="bg-gradient-to-br from-[#ff9933] to-[#ff5e00] text-white font-extrabold px-6 py-2 rounded-full hover:shadow-lg transition-all text-sm border-none cursor-pointer"
          >
            🖨 Print List
          </button>
        </div>
      </main>
    </>
  );
}
