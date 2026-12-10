'use client';

import { useEffect, useRef } from 'react';

export type AdFormat = 'banner' | 'inArticle' | 'sidebar' | 'square';

interface AdUnitProps {
  format?: AdFormat;
  className?: string;
  slotId?: string; // Optional specific ad slot ID
}

const FORMAT_STYLES: Record<AdFormat, React.CSSProperties> = {
  banner:    { display: 'block', minHeight: '90px' },
  inArticle: { display: 'block', minHeight: '250px' },
  sidebar:   { display: 'block', minHeight: '600px' },
  square:    { display: 'block', minHeight: '250px', minWidth: '300px' },
};

export default function AdUnit({ format = 'banner', className = '', slotId }: AdUnitProps) {
  const adRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    try {
      if (adRef.current && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch {}
  }, []);

  return (
    <div className={`ad-unit ad-unit--${format} ${className} overflow-hidden`}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={FORMAT_STYLES[format]}
        data-ad-client="ca-pub-2961875335231273"
        data-ad-slot={slotId || 'auto'}
        data-ad-format={format === 'inArticle' ? 'fluid' : 'auto'}
        data-full-width-responsive="true"
      />
    </div>
  );
}
