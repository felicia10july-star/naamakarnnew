'use client';

import { usePathname } from 'next/navigation';
import AstroChatDrawer from './AstroChatDrawer';
import MilanChatWidget from './MilanChatWidget';

const MILAN_PAGE_PATTERN = /\/milan(\/|$)/i;
const COUPLE_ROUTE_PATTERN =
  /\/(combine-parents-names|couple-name-generator|parents-name-combiner|baby-name-combiner|name-blender)(\/|$)/i;

/**
 * Decouples the two independent guides by route with zero shared switcher or cross-mentions:
 * - `/[lang]/milan` renders Milan inline directly on the page (no floating overlay).
 * - Couple / love routes render Milan's independent floating widget alone.
 * - All other routes render Mrs. Sarla's independent floating widget alone.
 */
export default function ChatWidgetRouter() {
  const pathname = usePathname() || '';

  if (MILAN_PAGE_PATTERN.test(pathname)) {
    return null;
  }
  if (COUPLE_ROUTE_PATTERN.test(pathname)) {
    return <MilanChatWidget mode="floating" />;
  }
  return <AstroChatDrawer />;
}
