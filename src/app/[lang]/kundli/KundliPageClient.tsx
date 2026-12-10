'use client';

import { useState } from 'react';
import AdUnit from '@/components/AdUnit';
import { useAppContext } from '@/context/AppContext';
import { useTranslation } from '@/lib/dictionaries';
import { computeClientKundli, type AstrologyContext } from '@/lib/kundli';

export type { AstrologyContext };

// South Indian style birth chart house layout (12 houses in grid)
const SOUTH_INDIAN_LAYOUT = [
  // [row, col, house] — top-left to bottom-right, 4x4 grid, corners + edges
  [0,0,12],[0,1,1],[0,2,2],[0,3,3],
  [1,0,11],[1,3,4],
  [2,0,10],[2,3,5],
  [3,0,9],[3,1,8],[3,2,7],[3,3,6],
];

const PLANET_EMOJIS: Record<string,string> = {
  Sun:'☀️', Moon:'🌙', Mars:'♂️', Mercury:'☿', Jupiter:'♃',
  Venus:'♀️', Saturn:'♄', Rahu:'🌑', Ketu:'🌕', Ascendant:'⬆️',
};

const RASHIS_DICT: Record<string, Record<string, string>> = {
  en: { mesha:'Mesha', vrishabha:'Vrishabha', mithuna:'Mithuna', karka:'Karka', simha:'Simha', kanya:'Kanya', tula:'Tula', vrishchika:'Vrishchika', dhanu:'Dhanu', makara:'Makara', kumbha:'Kumbha', meena:'Meena' },
  hi: { mesha:'मेष', vrishabha:'वृषभ', mithuna:'मिथुन', karka:'कर्क', simha:'सिंह', kanya:'कन्या', tula:'तुला', vrishchika:'वृश्चिक', dhanu:'धनु', makara:'मकर', kumbha:'कुंभ', meena:'मीन' },
  ta: { mesha:'மேஷம்', vrishabha:'ரிஷபம்', mithuna:'மிதுனம்', karka:'கடகம்', simha:'சிம்மம்', kanya:'கன்னி', tula:'துலாம்', vrishchika:'விருச்சிகம்', dhanu:'தனுசு', makara:'மகரம்', kumbha:'கும்பம்', meena:'மீனம்' },
  te: { mesha:'మేష', vrishabha:'వృషభ', mithuna:'మిథున', karka:'కర్కాటక', simha:'సింహ', kanya:'కన్య', tula:'తుల', vrishchika:'వృశ్చిక', dhanu:'ధను', makara:'మకర', kumbha:'కుంభ', meena:'మీన' }
};

const RASHI_KEYS: Record<number, string> = {
  1: 'mesha', 2: 'vrishabha', 3: 'mithuna', 4: 'karka',
  5: 'simha', 6: 'kanya', 7: 'tula', 8: 'vrishchika',
  9: 'dhanu', 10: 'makara', 11: 'kumbha', 12: 'meena'
};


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
      const data = computeClientKundli({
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
        <h1 className="text-4xl md:text-5xl font-extrabold text-[#9e3c00] mb-2">
          🕉️ {t('kundliTitle')}
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          {t('kundliDesc')}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-[0_10px_40px_rgba(158,60,0,0.08)] border border-orange-50 max-w-xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="kundli-name" className="block text-sm font-bold text-gray-700 mb-1">
              {t('nameLabel')}
            </label>
            <input id="kundli-name" type="text" placeholder={t('namePlaceholder')}
              className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>

          {/* DOB */}
          <div>
            <label htmlFor="kundli-dob" className="block text-sm font-bold text-gray-700 mb-1">
              {t('dobLabel')} <span className="text-red-600">*</span>
            </label>
            <input id="kundli-dob" type="date" required
              className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} />
          </div>

          {/* Time */}
          <div>
            <label htmlFor="kundli-time" className="block text-sm font-bold text-gray-700 mb-1">
              {t('timeLabel')} <span className="text-gray-600 font-normal">{t('timeHint')}</span>
            </label>
            <input id="kundli-time" type="time" disabled={form.timeUnknown}
              className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none disabled:bg-gray-50 disabled:text-gray-500"
              value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
            <label htmlFor="kundli-time-unknown" className="flex items-center gap-2 mt-2 cursor-pointer">
              <input id="kundli-time-unknown" type="checkbox" checked={form.timeUnknown}
                onChange={e => setForm({...form, timeUnknown: e.target.checked})}
                className="rounded" />
              <span className="text-sm text-gray-600">{t('timeUnknown')}</span>
            </label>
          </div>

          {/* Place */}
          <div>
            <label htmlFor="kundli-place" className="block text-sm font-bold text-gray-700 mb-1">
              {t('placeLabel')} <span className="text-gray-600 font-normal">{t('placeHint')}</span>
            </label>
            <input id="kundli-place" type="text" placeholder={t('placePlaceholder')}
              className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#9e3c00] focus:ring-2 focus:ring-orange-100 outline-none"
              value={form.place} onChange={e => setForm({...form, place: e.target.value})} />
          </div>

          {/* Consent */}
          <label htmlFor="kundli-consent" className="flex items-start gap-2 cursor-pointer bg-orange-50 rounded-xl p-3">
            <input id="kundli-consent" type="checkbox" className="mt-1 rounded" checked={form.consent}
              onChange={e => setForm({...form, consent: e.target.checked})} />
            <span className="text-xs text-gray-700 leading-relaxed">
              {t('consentText')}
            </span>
          </label>

          {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">{t('errorConsent')}</p>}

          <button type="submit" disabled={loading || !form.consent}
            className="w-full py-4 bg-gradient-to-r from-[#c84300] to-[#9e3500] text-white rounded-xl font-extrabold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? `🕉️ ${t('generatingBtn')}` : `✨ ${t('generateBtn')}`}
          </button>
        </form>
      </div>

      {/* What you get section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
        {[
          ['🌙',t('featureMoon'),t('featureMoonDesc')],
          ['⭐',t('featureStar'),t('featureStarDesc')],
          ['⬆️',t('featureLagna'),t('featureLagnaDesc')],
          ['📅',t('featureDasha'),t('featureDashaDesc')],
        ].map(([e,t,d]) => (
          <div key={t} className="bg-white rounded-2xl p-4 text-center border border-orange-100 shadow-sm">
            <div className="text-3xl mb-2">{e}</div>
            <div className="font-bold text-sm text-[#9e3c00]">{t}</div>
            <div className="text-xs text-gray-600 mt-1">{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== KUNDLI RESULT COMPONENT ==========
function KundliResult({ kundli, lang, onBack }: {
  kundli: any; lang: string; onBack: ()=>void;
}) {
  const t = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'chart'|'dasha'|'details'>('chart');

  const rashiName = (key: string) => (RASHIS_DICT[lang] || RASHIS_DICT.en)[key] || RASHIS_DICT.en[key];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#cc5200] to-[#8a3700] rounded-3xl p-6 text-white">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-1">
              🕉️ {kundli.name ? `${kundli.name}'s Kundli` : t('kundliHeader')}
            </h1>
            <p className="text-orange-200 text-sm">
              {t('bornOn')}: {new Date(kundli.dob + 'T12:00').toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}
              {kundli.place && ` · ${kundli.place}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onBack}
              className="ml-2 px-4 py-1 rounded-full bg-white/20 text-white text-sm font-bold hover:bg-white/30">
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
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-orange-200 text-xs">{label}</div>
              <div className="font-extrabold text-sm mt-0.5 text-white">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 bg-orange-50 p-1 rounded-2xl">
        {([['chart',`🗺️ ${t('tabChart')}`],['dasha',`📅 ${t('tabDasha')}`],['details',`✨ ${t('tabDetails')}`]] as const).map(([type,label]) => (
          <button key={type} onClick={() => setActiveTab(type)}
            className={`flex-1 py-2 px-3 rounded-xl font-bold text-sm transition-all ${activeTab===type ? 'bg-white text-[#cc5200] shadow-sm' : 'text-gray-500 hover:text-[#cc5200]'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Chart tab */}
      {activeTab === 'chart' && (
        <div>
          <h2 className="text-xl font-extrabold text-[#cc5200] mb-4">
            {t('chartTitle')}
          </h2>
          <SouthIndianChart planets={kundli.planets} rashiName={rashiName} lang={lang} />
          {!kundli.ascendant && (
            <p className="mt-3 text-sm text-amber-600 bg-amber-50 rounded-xl p-3">
              ⚠️ {t('chartWarning')}
            </p>
          )}

          {/* Planetary Degrees Table */}
          {kundli.planets && kundli.planets.length > 0 && (
            <div className="mt-8 bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden">
              <h3 className="font-extrabold text-lg text-[#cc5200] p-4 bg-orange-50 border-b border-orange-100">
                {t('tableTitle')}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold">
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
                        <td className="px-4 py-3 font-bold text-gray-800">
                          {PLANET_EMOJIS[p.name] || ''} {t(p.name)}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{p.signIndex ? rashiName(RASHI_KEYS[p.signIndex]) : p.sign}</td>
                        <td className="px-4 py-3 font-mono text-[#cc5200]">{p.degree.toFixed(2)}°</td>
                        <td className="px-4 py-3 text-gray-500">{p.house}</td>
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
          <h2 className="text-xl font-extrabold text-[#cc5200] mb-4">
            {t('dashaTitle')}
          </h2>
          <div className="space-y-3">
            {(kundli.dasha || []).map((d: any, i: number) => {
              const totalYears = (kundli.dasha || []).reduce((s: number, x: any) => s + (x.years || 0), 0);
              const pct = totalYears > 0 ? Math.round(((d.years || 0) / totalYears) * 100) : 10;
              return (
                <div key={i} className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: d.color }} />
                      <span className="font-extrabold text-gray-900">{t(d.planet)} Dasha</span>
                    </div>
                    <span className="text-sm font-bold text-[#cc5200]">{d.startYear} – {d.endYear}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: d.color }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{d.years} {t('yearsSuffix')}</p>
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
            <h3 className="font-extrabold text-lg text-[#cc5200] mb-4">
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
                <div key={label} className="border-b border-gray-50 pb-2">
                  <div className="text-xs text-gray-400">{label}</div>
                  <div className="font-bold text-gray-800">{val || '—'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Lucky attributes */}
          <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
            <h3 className="font-extrabold text-lg text-[#cc5200] mb-4">
              🍀 {t('detailsLucky')}
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                ['🎨', t('lblColor'), kundli.rashi?.luckyColor],
                ['📅', t('lblDay'), kundli.rashi?.luckyDay],
                ['🔢', t('lblNum'), kundli.rashi?.luckyNumber],
                ['🌟', t('lblElement'), kundli.rashi?.element],
                ['🪐', t('lblRuling'), kundli.rashi?.lord],
                ['✨', t('lblQuality'), kundli.rashi?.quality],
              ].map(([icon, label, val]) => (
                <div key={label} className="bg-orange-50 rounded-xl p-3">
                  <div className="text-2xl">{icon}</div>
                  <div className="text-xs text-gray-500 mt-1">{label}</div>
                  <div className="font-bold text-[#cc5200] text-sm">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Manglik Dosha */}
          <div className={`rounded-2xl p-6 border shadow-sm ${kundli.manglikDosha === false ? 'bg-green-50 border-green-200' : kundli.manglikDosha === true ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
            <h3 className={`font-extrabold text-lg mb-2 ${kundli.manglikDosha === false ? 'text-green-700' : kundli.manglikDosha === true ? 'text-amber-700' : 'text-gray-600'}`}>
              {t('manglikTitle')}
            </h3>
            {kundli.ascendant ? (
              <>
                <div className={`inline-block font-bold px-3 py-1 rounded-lg text-sm mb-3 ${kundli.manglikDosha ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                  {kundli.manglikDosha
                    ? `⚠️ ${t('manglikYes')}`
                    : `✅ ${t('manglikNo')}`}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {kundli.manglikDosha ? t('manglikDescYes') : t('manglikDescNo')}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-500">
                {t('manglikUnknown')}
              </p>
            )}
          </div>


          {/* Privacy note */}
          <p className="text-xs text-gray-400 text-center leading-relaxed">
            🔒 {t('privacyFooter')}
          </p>
        </div>
      )}

      <button onClick={onBack}
        className="w-full py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-colors">
        ← {t('btnAnother')}
      </button>
    </div>
  );
}

// ========== SOUTH INDIAN BIRTH CHART ==========
function SouthIndianChart({ planets, rashiName, lang }: {
  planets: any[] | undefined;
  rashiName: (k:string) => string;
  lang: string;
}) {
  const t = useTranslation(lang);
  if (!planets || planets.length === 0) {
    return (
      <div className="bg-orange-50 rounded-2xl p-8 text-center text-gray-500 border border-orange-100">
        <p className="text-lg mb-2">Birth chart requires birth time and place.</p>
        <p className="text-sm">Please go back and enter the time and city of birth for the full chart.</p>
      </div>
    );
  }

  const cellClass = 'bg-orange-50 border border-orange-200 rounded-lg p-2 min-h-[90px] flex flex-col items-center justify-start text-center text-xs font-bold text-[#cc5200] relative overflow-hidden';
  const blankClass = 'bg-white border border-orange-100 rounded-lg';

  // In South Indian Chart, boxes represent fixed Zodiac Signs (1 = Aries, 12 = Pisces)
  const signGrid: Record<string,number> = {
    '0-0':12,'0-1':1,'0-2':2,'0-3':3,
    '1-0':11,'1-3':4,
    '2-0':10,'2-3':5,
    '3-0':9,'3-1':8,'3-2':7,'3-3':6,
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-orange-200 shadow-sm relative">
      <div className="grid grid-cols-4 gap-[2px] bg-orange-200 p-[2px]">
        {Array.from({length:4}).map((_,r) =>
          Array.from({length:4}).map((_,c) => {
            const key = `${r}-${c}`;
            const signIndex = signGrid[key];
            
            if (r >= 1 && r <= 2 && c >= 1 && c <= 2) {
              if (r === 1 && c === 1) {
                return (
                  <div key={key} className="col-span-2 row-span-2 bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] flex items-center justify-center p-4" style={{gridColumn:'2/4',gridRow:'2/4'}}>
                    <div className="text-center">
                      <div className="text-3xl mb-1">🕉️</div>
                      <div className="font-extrabold text-[#cc5200] text-sm">
                        {t('chartTitle')}
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            }
            if (!signIndex) return <div key={key} className={blankClass} />;
            
            const rashiKey = RASHI_KEYS[signIndex];
            // Find all planets in this sign
            const planetsInSign = planets.filter(p => p.signIndex === signIndex);
            
            return (
              <div key={key} className={cellClass}>
                <div className="text-[9px] text-gray-400 mb-1 w-full text-left uppercase border-b border-orange-100 pb-0.5">
                  {rashiName(rashiKey)}
                </div>
                <div className="flex flex-wrap justify-center gap-1 mt-1 w-full">
                  {planetsInSign.map((p, idx) => (
                    <div key={idx} className={`text-[10px] px-1 py-0.5 rounded shadow-sm ${p.name === 'Ascendant' ? 'bg-[#cc5200] text-white font-black' : 'bg-white border border-orange-100 text-gray-700'}`}>
                      {PLANET_EMOJIS[p.name] || ''} {p.name === 'Ascendant' ? 'ASC' : p.name.substring(0,2).toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
