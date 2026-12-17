'use client';

import { useState } from 'react';
import ShareButton from '@/components/ShareButton';
import { useAppContext } from '@/context/AppContext';
import { useTranslation } from '@/lib/dictionaries';
import { computeKundliAsync } from '@/lib/kundli-worker-client';
import type { AstrologyContext } from '@/lib/kundli';

export type { AstrologyContext };

const PLANET_EMOJIS: Record<string, string> = {
  Sun: '☀️',
  Moon: '🌙',
  Mars: '♂️',
  Mercury: '☿',
  Jupiter: '♃',
  Venus: '♀️',
  Saturn: '♄',
  Rahu: '🌑',
  Ketu: '🌕',
  Ascendant: '⬆️',
};

const RASHIS_DICT: Record<string, Record<string, string>> = {
  en: { mesha: 'Mesha', vrishabha: 'Vrishabha', mithuna: 'Mithuna', karka: 'Karka', simha: 'Simha', kanya: 'Kanya', tula: 'Tula', vrishchika: 'Vrishchika', dhanu: 'Dhanu', makara: 'Makara', kumbha: 'Kumbha', meena: 'Meena' },
  hi: { mesha: 'मेष', vrishabha: 'वृषभ', mithuna: 'मिथुन', karka: 'कर्क', simha: 'सिंह', kanya: 'कन्या', tula: 'तुला', vrishchika: 'वृश्चिक', dhanu: 'धनु', makara: 'मकर', kumbha: 'कुंभ', meena: 'मीन' },
  ta: { mesha: 'மேஷம்', vrishabha: 'ரிஷபம்', mithuna: 'மிதுனம்', karka: 'கடகம்', simha: 'சிம்மம்', kanya: 'கன்னி', tula: 'துலாம்', vrishchika: 'விருச்சிகம்', dhanu: 'தனுசு', makara: 'மகரம்', kumbha: 'கும்பம்', meena: 'மீனம்' },
  te: { mesha: 'మేష', vrishabha: 'వృషభ', mithuna: 'మిథున', karka: 'కర్కాటక', simha: 'సింహ', kanya: 'కన్య', tula: 'తుల', vrishchika: 'వృశ్చిక', dhanu: 'ధను', makara: 'మకర', kumbha: 'కుంభ', meena: 'మీన' },
};

const RASHI_KEYS: Record<number, string> = {
  1: 'mesha', 2: 'vrishabha', 3: 'mithuna', 4: 'karka',
  5: 'simha', 6: 'kanya', 7: 'tula', 8: 'vrishchika',
  9: 'dhanu', 10: 'makara', 11: 'kumbha', 12: 'meena',
};

const SOUTH_INDIAN_BOXES: Array<{ row: number; col: number; signIndex: number }> = [
  { row: 0, col: 0, signIndex: 12 },
  { row: 0, col: 1, signIndex: 1 },
  { row: 0, col: 2, signIndex: 2 },
  { row: 0, col: 3, signIndex: 3 },
  { row: 1, col: 0, signIndex: 11 },
  { row: 1, col: 3, signIndex: 4 },
  { row: 2, col: 0, signIndex: 10 },
  { row: 2, col: 3, signIndex: 5 },
  { row: 3, col: 0, signIndex: 9 },
  { row: 3, col: 1, signIndex: 8 },
  { row: 3, col: 2, signIndex: 7 },
  { row: 3, col: 3, signIndex: 6 },
];

export default function KundliPageClient() {
  const { language, setAstrologyContext } = useAppContext();
  const t = useTranslation(language);

  const [form, setForm] = useState({
    name: '', dob: '', time: '', place: '', timeUnknown: false, consent: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [kundli, setKundli] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) { setError('Please agree to continue.'); return; }
    if (!form.dob) { setError('Please enter the date of birth.'); return; }
    setLoading(true); setError('');
    try {
      const birthTimeKnown = !form.timeUnknown && Boolean(form.time.trim());
      const data = await computeKundliAsync({
        dob: form.dob,
        time: birthTimeKnown ? form.time : undefined,
        place: birthTimeKnown ? (form.place || 'India') : undefined,
        birthTimeKnown,
      });
      setAstrologyContext(data.astrologyContext);
      setKundli({
        ...data,
        nakshatra: {
          name: data.nakshatra.name,
          sanskrit: data.nakshatra.sanskrit,
          pada: data.pada,
          padaSyllable: data.padaSyllable,
          deity: data.nakshatra.deity,
          symbol: data.nakshatra.symbol,
        },
        name: form.name,
        dob: form.dob,
        place: birthTimeKnown ? (form.place || 'India') : '',
      });
    } catch {
      setError('Failed to generate Kundli. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (kundli) {
    return <KundliResult kundli={kundli} lang={language} onBack={() => setKundli(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#9e3c00] mb-2">
          <span aria-hidden="true">🕉️</span> {t('kundliTitle')}
        </h1>
        <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
          {t('kundliDesc')}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-[0_10px_40px_rgba(158,60,0,0.08)] border border-orange-50 max-w-xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="kundli-name" className="block text-sm font-bold text-gray-700 mb-1">
              {t('nameLabel')}
            </label>
            <input
              id="kundli-name"
              type="text"
              placeholder={t('namePlaceholder')}
              className="w-full p-3 text-base rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* DOB */}
          <div>
            <label htmlFor="kundli-dob" className="block text-sm font-bold text-gray-700 mb-1">
              {t('dobLabel')} <span className="text-red-600">*</span>
            </label>
            <input
              id="kundli-dob"
              type="date"
              required
              className="w-full p-3 text-base rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
            />
          </div>

          {/* Time */}
          <div>
            <label htmlFor="kundli-time" className="block text-sm font-bold text-gray-700 mb-1">
              {t('timeLabel')} <span className="text-gray-600 font-normal">{t('timeHint')}</span>
            </label>
            <input
              id="kundli-time"
              type="time"
              disabled={form.timeUnknown}
              className="w-full p-3 text-base rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none disabled:bg-gray-50 disabled:text-gray-500"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <label htmlFor="kundli-time-unknown" className="flex items-center gap-2 mt-2 cursor-pointer min-h-[40px]">
              <input
                id="kundli-time-unknown"
                type="checkbox"
                checked={form.timeUnknown}
                onChange={(e) => setForm({ ...form, timeUnknown: e.target.checked })}
                className="rounded w-4 h-4 accent-[#9e3c00]"
              />
              <span className="text-sm text-gray-600">{t('timeUnknown')}</span>
            </label>
          </div>

          {/* Place */}
          <div>
            <label htmlFor="kundli-place" className="block text-sm font-bold text-gray-700 mb-1">
              {t('placeLabel')} <span className="text-gray-600 font-normal">{t('placeHint')}</span>
            </label>
            <input
              id="kundli-place"
              type="text"
              placeholder={t('placePlaceholder')}
              className="w-full p-3 text-base rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.place}
              onChange={(e) => setForm({ ...form, place: e.target.value })}
            />
          </div>

          {/* Consent */}
          <label htmlFor="kundli-consent" className="flex items-start gap-2.5 cursor-pointer bg-orange-50 rounded-xl p-3">
            <input
              id="kundli-consent"
              type="checkbox"
              className="mt-1 rounded w-4 h-4 accent-[#9e3c00] shrink-0"
              checked={form.consent}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            />
            <span className="text-xs text-gray-700 leading-relaxed">
              {t('consentText')}
            </span>
          </label>

          {error && <p className="text-red-700 text-sm bg-red-50 p-3 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={loading || !form.consent}
            className="w-full py-4 min-h-[52px] bg-gradient-to-r from-[#c84300] to-[#9e3500] text-white rounded-xl font-extrabold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? `🕉️ ${t('generatingBtn')}` : `✨ ${t('generateBtn')}`}
          </button>
        </form>
      </div>

      {/* What you get section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
        {[
          ['🌙', t('featureMoon'), t('featureMoonDesc')],
          ['⭐', t('featureStar'), t('featureStarDesc')],
          ['⬆️', t('featureLagna'), t('featureLagnaDesc')],
          ['📅', t('featureDasha'), t('featureDashaDesc')],
        ].map(([e, title, d]) => (
          <div key={title} className="bg-white rounded-2xl p-4 text-center border border-orange-100 shadow-sm">
            <div className="text-3xl mb-2" aria-hidden="true">{e}</div>
            <div className="font-bold text-sm text-[#9e3c00]">{title}</div>
            <div className="text-xs text-gray-600 mt-1">{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== KUNDLI RESULT COMPONENT ==========
function KundliResult({
  kundli,
  lang,
  onBack,
}: {
  kundli: any;
  lang: string;
  onBack: () => void;
}) {
  const t = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'chart' | 'dasha' | 'details'>('chart');

  const rashiName = (key: string) =>
    (RASHIS_DICT[lang] || RASHIS_DICT.en)[key] || RASHIS_DICT.en[key];

  const shareSummary = [
    `🕉️ ${kundli.name ? `${kundli.name}'s Kundli` : 'Janam Kundli'} (Naamakaran)`,
    `Moon Rashi: ${kundli.rashi ? rashiName(kundli.rashi.key) : '—'}`,
    `Nakshatra: ${kundli.nakshatra?.name || '—'} (Pada ${kundli.nakshatra?.pada || '—'})`,
    kundli.nakshatra?.padaSyllable ? `Namaakshara: ${kundli.nakshatra.padaSyllable}` : '',
    kundli.ascendant ? `Lagna: ${rashiName(kundli.ascendant.key)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#cc5200] to-[#8a3700] rounded-3xl p-5 sm:p-6 text-white">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-1">
              <span aria-hidden="true">🕉️</span> {kundli.name ? `${kundli.name}'s Kundli` : t('kundliHeader')}
            </h1>
            <p className="text-orange-100 text-sm">
              {t('bornOn')}:{' '}
              {new Date(kundli.dob + 'T12:00').toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
              {kundli.place && ` · ${kundli.place}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ShareButton
              title={kundli.name ? `${kundli.name}'s Kundli` : 'Janam Kundli'}
              text={shareSummary}
              variant="dark"
              label="Share"
            />
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 py-2 rounded-full bg-white/20 text-white text-sm font-bold hover:bg-white/30 cursor-pointer border border-white/25"
            >
              ← {t('backBtn')}
            </button>
          </div>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            ['🌙', t('moonRashi'), kundli.rashi ? kundli.rashi.emoji + ' ' + rashiName(kundli.rashi.key) : '—'],
            ['⭐', t('nakshatra'), kundli.nakshatra?.name],
            ['⬆️', t('lagna'), kundli.ascendant ? rashiName(kundli.ascendant.key) : '—'],
            ['☀️', t('sunSign'), kundli.sunSign ? kundli.sunSign.emoji + ' ' + rashiName(kundli.sunSign.key) : '—'],
          ].map(([icon, label, value]) => (
            <div key={label} className="bg-white/15 rounded-2xl p-3 text-center backdrop-blur-sm">
              <div className="text-xl mb-1" aria-hidden="true">{icon}</div>
              <div className="text-orange-100 text-xs">{label}</div>
              <div className="font-extrabold text-sm mt-0.5 text-white">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 bg-orange-50 p-1 rounded-2xl" role="tablist" aria-label="Kundli sections">
        {([
          ['chart', `🗺️ ${t('tabChart')}`],
          ['dasha', `📅 ${t('tabDasha')}`],
          ['details', `✨ ${t('tabDetails')}`],
        ] as const).map(([type, label]) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={activeTab === type}
            onClick={() => setActiveTab(type)}
            className={`flex-1 min-h-[44px] py-2 px-2 sm:px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              activeTab === type ? 'bg-white text-[#9e3c00] shadow-sm' : 'text-gray-600 hover:text-[#9e3c00]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chart tab */}
      {activeTab === 'chart' && (
        <div>
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
            {t('chartTitle')}
          </h2>
          <SouthIndianChart planets={kundli.planets} rashiName={rashiName} lang={lang} />
          {!kundli.ascendant && (
            <p className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              ⚠️ {t('chartWarning')}
            </p>
          )}

          {/* Planetary Degrees Table */}
          {kundli.planets && kundli.planets.length > 0 && (
            <div className="mt-8 bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden">
              <h3 className="font-extrabold text-lg text-[#9e3c00] p-4 bg-orange-50 border-b border-orange-100">
                {t('tableTitle')}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-bold">
                    <tr>
                      <th className="px-4 py-3">{t('colPlanet')}</th>
                      <th className="px-4 py-3">{t('colSign')}</th>
                      <th className="px-4 py-3">{t('colDegree')}</th>
                      <th className="px-4 py-3">{t('colHouse')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {kundli.planets.map((p: any) => (
                      <tr key={p.name} className="hover:bg-orange-50/50 transition-colors">
                        <td className="px-4 py-3 font-bold text-gray-800 whitespace-nowrap">
                          <span aria-hidden="true">{PLANET_EMOJIS[p.name] || ''}</span>{' '}{t(p.name)}
                        </td>
                        <td className="px-4 py-3 text-gray-700">{p.signIndex ? rashiName(RASHI_KEYS[p.signIndex]) : p.sign}</td>
                        <td className="px-4 py-3 font-mono text-[#9e3c00]">{p.degree.toFixed(2)}°</td>
                        <td className="px-4 py-3 text-gray-700">{p.house}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dasha tab */}
      {activeTab === 'dasha' && (
        <div>
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">
            {t('dashaTitle')}
          </h2>
          <div className="space-y-3">
            {(kundli.dasha || []).map((d: any, i: number) => {
              const totalYears = (kundli.dasha || []).reduce((s: number, x: any) => s + (x.years || 0), 0);
              const pct = totalYears > 0 ? Math.round(((d.years || 0) / totalYears) * 100) : 10;
              return (
                <div key={i} className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
                  <div className="flex justify-between items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: d.color }} />
                      <span className="font-extrabold text-gray-900">{t(d.planet)} Dasha</span>
                    </div>
                    <span className="text-sm font-bold text-[#9e3c00] whitespace-nowrap">{d.startYear} – {d.endYear}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: d.color }} />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{d.years} {t('yearsSuffix')}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Details tab */}
      {activeTab === 'details' && (
        <div className="space-y-5">
          {/* Nakshatra details */}
          <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
            <h3 className="font-extrabold text-lg text-[#9e3c00] mb-4">
              ⭐ {t('detailsNakshatra')}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                [t('nakshatra'), kundli.nakshatra?.name],
                [t('lblSanskrit'), kundli.nakshatra?.sanskrit],
                [t('lblPada'), kundli.nakshatra?.pada],
                [t('lblLetter'), kundli.nakshatra?.padaSyllable],
                [t('lblLord'), kundli.nakshatra?.name ? (kundli.dasha?.[0]?.planet ? t(kundli.dasha[0].planet) : '—') : '—'],
                [t('lblDeity'), kundli.nakshatra?.deity],
                [t('lblSymbol'), kundli.nakshatra?.symbol],
              ].map(([label, val]) => (
                <div key={label} className="border-b border-gray-100 pb-2">
                  <div className="text-xs text-gray-600">{label}</div>
                  <div className="font-bold text-gray-900">{val || '—'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Lucky attributes */}
          <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
            <h3 className="font-extrabold text-lg text-[#9e3c00] mb-4">
              🍀 {t('detailsLucky')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
              {[
                ['🎨', t('lblColor'), kundli.rashi?.luckyColor],
                ['📅', t('lblDay'), kundli.rashi?.luckyDay],
                ['🔢', t('lblNum'), kundli.rashi?.luckyNumber],
                ['🌟', t('lblElement'), kundli.rashi?.element],
                ['🪐', t('lblRuling'), kundli.rashi?.lord],
                ['✨', t('lblQuality'), kundli.rashi?.quality],
              ].map(([icon, label, val]) => (
                <div key={label} className="bg-orange-50 rounded-xl p-3">
                  <div className="text-2xl" aria-hidden="true">{icon}</div>
                  <div className="text-xs text-gray-600 mt-1">{label}</div>
                  <div className="font-bold text-[#9e3c00] text-sm">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Manglik Dosha */}
          <div className={`rounded-2xl p-6 border shadow-sm ${kundli.manglikDosha === false ? 'bg-green-50 border-green-200' : kundli.manglikDosha === true ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
            <h3 className={`font-extrabold text-lg mb-2 ${kundli.manglikDosha === false ? 'text-green-800' : kundli.manglikDosha === true ? 'text-amber-800' : 'text-gray-700'}`}>
              {t('manglikTitle')}
            </h3>
            {kundli.ascendant ? (
              <>
                <div className={`inline-block font-bold px-3 py-1 rounded-lg text-sm mb-3 ${kundli.manglikDosha ? 'bg-amber-100 text-amber-900' : 'bg-green-100 text-green-900'}`}>
                  {kundli.manglikDosha ? `⚠️ ${t('manglikYes')}` : `✅ ${t('manglikNo')}`}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {kundli.manglikDosha ? t('manglikDescYes') : t('manglikDescNo')}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-600">
                {t('manglikUnknown')}
              </p>
            )}
          </div>

          {/* Privacy note */}
          <p className="text-xs text-gray-600 text-center leading-relaxed">
            🔒 {t('privacyFooter')}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onBack}
        className="w-full min-h-[48px] py-3 bg-gray-100 text-gray-800 rounded-2xl font-bold hover:bg-gray-200 transition-colors cursor-pointer"
      >
        ← {t('btnAnother')}
      </button>
    </div>
  );
}

// ========== RESPONSIVE SVG SOUTH INDIAN BIRTH CHART WITH TAP-TO-INSPECT ==========
function SouthIndianChart({
  planets,
  rashiName,
  lang,
}: {
  planets: any[] | undefined;
  rashiName: (k: string) => string;
  lang: string;
}) {
  const t = useTranslation(lang);
  const [selectedSignIndex, setSelectedSignIndex] = useState<number>(() => {
    const asc = planets?.find((p) => p.name === 'Ascendant');
    return asc?.signIndex || planets?.[0]?.signIndex || 1;
  });

  if (!planets || planets.length === 0) {
    return (
      <div className="bg-orange-50 rounded-2xl p-8 text-center text-gray-600 border border-orange-100">
        <p className="text-lg mb-2 font-bold">Birth chart requires birth time and place.</p>
        <p className="text-sm">Please go back and enter the time and city of birth for the full chart.</p>
      </div>
    );
  }

  const selectedRashiKey = RASHI_KEYS[selectedSignIndex] || 'mesha';
  const selectedPlanets = planets.filter((p) => p.signIndex === selectedSignIndex);
  const selectedHouse = selectedPlanets[0]?.house;

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-600 m-0">
        Tap or click any sign box to inspect planetary degrees below.
      </p>

      <div className="rounded-2xl overflow-hidden border-2 border-orange-200 bg-white shadow-sm max-w-[460px] mx-auto">
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label="South Indian style Vedic birth chart"
          className="w-full h-auto block select-none"
        >
          {/* Center box */}
          <rect x={100} y={100} width={200} height={200} fill="#fff7ed" stroke="#fdba74" strokeWidth={2} />
          <text x={200} y={185} textAnchor="middle" fontSize="28" aria-hidden="true">🕉️</text>
          <text x={200} y={215} textAnchor="middle" fontSize="13" fontWeight="800" fill="#9e3c00">
            South Indian Chart
          </text>
          <text x={200} y={235} textAnchor="middle" fontSize="11" fontWeight="600" fill="#5a2200">
            {rashiName(selectedRashiKey)} selected
          </text>

          {/* 12 Outer Zodiac Sign Boxes */}
          {SOUTH_INDIAN_BOXES.map(({ row, col, signIndex }) => {
            const x = col * 100;
            const y = row * 100;
            const rKey = RASHI_KEYS[signIndex];
            const boxPlanets = planets.filter((p) => p.signIndex === signIndex);
            const hasAsc = boxPlanets.some((p) => p.name === 'Ascendant');
            const isSelected = selectedSignIndex === signIndex;

            return (
              <g
                key={signIndex}
                role="button"
                tabIndex={0}
                aria-label={`${rashiName(rKey)}: ${
                  boxPlanets.length > 0
                    ? boxPlanets.map((p) => (p.name === 'Ascendant' ? 'Ascendant' : p.name)).join(', ')
                    : 'No planets'
                }`}
                onClick={() => setSelectedSignIndex(signIndex)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedSignIndex(signIndex);
                  }
                }}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <rect
                  x={x + 1}
                  y={y + 1}
                  width={98}
                  height={98}
                  fill={isSelected ? '#ffedd5' : hasAsc ? '#fef3c7' : '#fffaf5'}
                  stroke={isSelected ? '#9e3c00' : '#fb923c'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                {/* Sign name */}
                <text
                  x={x + 8}
                  y={y + 19}
                  fontSize="11.5"
                  fontWeight="700"
                  fill="#5a2200"
                >
                  {rashiName(rKey).slice(0, 11)}
                </text>
                {/* Thin divider */}
                <line x1={x + 6} y1={y + 25} x2={x + 94} y2={y + 25} stroke="#fed7aa" strokeWidth={1} />
                {/* Planet codes laid out cleanly in 2 columns */}
                {boxPlanets.slice(0, 6).map((p, idx) => {
                  const pCol = idx % 2;
                  const pRow = Math.floor(idx / 2);
                  const label = p.name === 'Ascendant' ? 'ASC' : p.name.substring(0, 3).toUpperCase();
                  return (
                    <g key={p.name}>
                      <rect
                        x={x + 8 + pCol * 43}
                        y={y + 32 + pRow * 21}
                        width={40}
                        height={17}
                        rx={4}
                        fill={p.name === 'Ascendant' ? '#9e3c00' : '#ffffff'}
                        stroke={p.name === 'Ascendant' ? '#9e3c00' : '#fdba74'}
                        strokeWidth={1}
                      />
                      <text
                        x={x + 28 + pCol * 43}
                        y={y + 44 + pRow * 21}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill={p.name === 'Ascendant' ? '#ffffff' : '#3d0c02'}
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
                {boxPlanets.length > 6 && (
                  <text x={x + 50} y={y + 92} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9e3c00">
                    +{boxPlanets.length - 6} more
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Tap-to-inspect sign & house details panel (great on small mobile screens) */}
      <div
        aria-live="polite"
        className="bg-orange-50/90 border border-orange-200 rounded-2xl p-4 max-w-[460px] mx-auto"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-base font-extrabold text-[#9e3c00] m-0">
            {rashiName(selectedRashiKey)} ({selectedSignIndex})
          </h3>
          {selectedHouse ? (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-orange-200 text-[#5a2200]">
              House {selectedHouse}
            </span>
          ) : null}
        </div>
        {selectedPlanets.length === 0 ? (
          <p className="text-sm text-gray-600 m-0">
            No planets placed in {rashiName(selectedRashiKey)}.
          </p>
        ) : (
          <ul className="space-y-1.5 list-none p-0 m-0">
            {selectedPlanets.map((p: any) => (
              <li
                key={p.name}
                className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-orange-100 text-sm"
              >
                <span className="font-bold text-[#3d0c02]">
                  <span aria-hidden="true">{PLANET_EMOJIS[p.name] || ''}</span>{' '}
                  {t(p.name)}
                </span>
                <span className="font-mono text-xs font-bold text-[#9e3c00]">
                  {typeof p.degree === 'number' ? `${p.degree.toFixed(2)}°` : '—'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
