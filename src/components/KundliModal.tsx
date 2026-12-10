'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAppContext } from '@/context/AppContext';
import { getAstrologyContextFromDOB } from '@/lib/astro';

interface Props {
  dob: string;
  onClose: () => void;
  onSubmit: (result: any) => void;
}

export default function KundliModal({ dob, onClose, onSubmit }: Props) {
  const { setAstrologyContext } = useAppContext();
  const [localDob, setLocalDob] = useState(dob);
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyConsent) { setError('Please agree to the privacy policy to continue.'); return; }
    if (!place.trim()) { setError('Please enter a place of birth.'); return; }
    setLoading(true);
    setError('');

    try {
      const birthTimeKnown = !timeUnknown && Boolean(time.trim());
      const { result: astro, context } = getAstrologyContextFromDOB(
        localDob,
        birthTimeKnown ? time : undefined,
        birthTimeKnown ? place.trim() : undefined,
        birthTimeKnown
      );
      setAstrologyContext(context);

      onSubmit({
        status: 'success',
        dob: localDob,
        place: place || 'India',
        basic_data: {
          ascendant: !birthTimeKnown ? 'Requires exact time' : (astro.ascendant?.western ?? 'Unknown'),
          moon_sign: astro.rashi?.western ?? astro.rashi?.sanskrit ?? 'Unknown',
          nakshatra: astro.nakshatra?.name ?? 'Unknown',
          pada: astro.pada ?? 1,
          pada_syllable: astro.padaSyllable ?? '—',
          interpretation: `Moon in ${astro.rashi?.western ?? 'Unknown'} Rashi, Nakshatra ${astro.nakshatra?.name ?? 'Unknown'} (Pada ${astro.pada ?? 1}). Auspicious name syllable: "${astro.padaSyllable ?? '—'}". ${!birthTimeKnown ? 'Ascendant requires exact birth time.' : `Ascendant (Lagna): ${astro.ascendant?.western ?? 'Computed'}.`}`,
        },
        dasha: astro.dasha ?? [],
        astrologyContext: context,
      });
    } catch {
      setError('Failed to generate Kundli. Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card scale-in" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="close-btn">×</button>
        <h2 className="text-xl font-extrabold text-gray-900 mb-1">✨ Generate Basic Naming Chart</h2>
        <p className="text-sm text-gray-500 mb-4">Enter birth details to find the exact Nakshatra & Rashi for naming.</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group mb-4">
            <label className="k-label">Date of Birth</label>
            <input type="date" className="k-input" value={localDob} onChange={(e) => setLocalDob(e.target.value)} required />
          </div>

          <div className="flex gap-3 mb-2">
            <div className="flex-1">
              <label className="k-label">Time of Birth</label>
              <input type="time" className="k-input" value={time} onChange={(e) => setTime(e.target.value)}
                required={!timeUnknown} disabled={timeUnknown}
                style={timeUnknown ? { backgroundColor: '#f5f5f5', color: '#aaa' } : {}} />
            </div>
            <div className="flex-1">
              <label className="k-label">Place of Birth</label>
              <input type="text" placeholder="e.g. Mumbai" className="k-input" value={place}
                onChange={(e) => setPlace(e.target.value)} required />
            </div>
          </div>

          <div className="checkbox-row mb-3">
            <input type="checkbox" id="timeUnknown" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} />
            <label htmlFor="timeUnknown" className="checkbox-label">I don&apos;t know the exact time of birth</label>
          </div>

          <div className="checkbox-row consent-row mb-4">
            <input type="checkbox" id="privacyConsent" checked={privacyConsent} onChange={(e) => setPrivacyConsent(e.target.checked)} />
            <label htmlFor="privacyConsent" className="checkbox-label">
              I agree that my data is used solely to generate the birth chart and will not be stored.{' '}
              <span className="privacy-link">Privacy Policy</span>
            </label>
          </div>

          {error && <p className="text-red-500 text-sm mb-3 bg-red-50 p-2 rounded-lg">{error}</p>}

          <button type="submit" className="cta-btn mt-2" disabled={!privacyConsent || loading}
            style={!privacyConsent ? { opacity: 0.6, cursor: 'not-allowed' } : {}}>
            {loading ? '✨ Computing Chart...' : 'GENERATE NAMING CHART ✨'}
          </button>

          <p className="text-center text-xs text-gray-400 mt-3">
            For the full detailed chart with South Indian house grid,{' '}
            <Link href="/kundli" className="text-[#ff9933] underline font-bold">visit the Kundli page →</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
