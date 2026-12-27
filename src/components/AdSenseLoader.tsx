'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

/**
 * Loads Google AdSense on standard Naamakaran routes, omitting it on /shilpa-aunty (18+ route).
 */
export default function AdSenseLoader() {
  const pathname = usePathname() || '';
  if (/\/shilpa-aunty(\/|$)/i.test(pathname)) {
    return null;
  }

  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2961875335231273"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
