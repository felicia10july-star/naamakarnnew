'use client';

import { usePathname } from 'next/navigation';
import AstroChatDrawer from './AstroChatDrawer';
import MilanChatWidget from './MilanChatWidget';

const MILAN_PAGE_PATTERN = /\/milan(\/|$)/i;

/**
 * Renders completely separate, independent floating widgets across the website:
 * - On `/[lang]/milan`, Milan is rendered inline directly on the page (no overlapping floaters).
 * - On all other pages, **Milan** sits bottom-left and **Mrs. Sarla** sits bottom-right with
 *   completely independent state, storage, UI, and copy.
 */
export default function ChatWidgetRouter() {
  const pathname = usePathname() || '';

  if (MILAN_PAGE_PATTERN.test(pathname)) {
    return null;
  }

  return (
    <>
      <MilanChatWidget mode="floating" />
      <AstroChatDrawer />
    </>
  );
}
