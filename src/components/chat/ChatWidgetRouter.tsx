'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import AstroChatDrawer from './AstroChatDrawer';
import MilanChatWidget from './MilanChatWidget';

const MILAN_PAGE_PATTERN = /\/(milan|shilpa-aunty)(\/|$)/i;
const COUPLE_ROUTE_PATTERN =
  /\/(combine-parents-names|couple-name-generator|parents-name-combiner|baby-name-combiner|name-blender)(\/|$)/i;

/**
 * Renders completely separate, independent floating widgets across the website:
 * - On `/[lang]/milan`, Milan is rendered inline directly on the page (no overlapping floaters).
 * - On all other pages, **Milan** sits bottom-left and **Mrs. Sarla** sits bottom-right with
 *   independent state, storage, UI, and copy, coordinated so launchers, proactive bubbles, and
 *   open dialogs never overlap on mobile or tablet viewports.
 */
export default function ChatWidgetRouter() {
  const pathname = usePathname() || '';
  const [openWidget, setOpenWidget] = useState<'milan' | 'sarla' | null>(null);

  if (MILAN_PAGE_PATTERN.test(pathname)) {
    return null;
  }

  const isCoupleRoute = COUPLE_ROUTE_PATTERN.test(pathname);

  return (
    <>
      <MilanChatWidget
        mode="floating"
        controlledOpen={openWidget === 'milan'}
        onOpenChange={(open) =>
          setOpenWidget((prev) => (open ? 'milan' : prev === 'milan' ? null : prev))
        }
        hideMobileBubble={!isCoupleRoute}
        hideLauncherWhenOtherOpen={openWidget !== null && openWidget !== 'milan'}
      />
      <AstroChatDrawer
        controlledOpen={openWidget === 'sarla'}
        onOpenChange={(open) =>
          setOpenWidget((prev) => (open ? 'sarla' : prev === 'sarla' ? null : prev))
        }
        hideMobileBubble={isCoupleRoute}
        hideLauncherWhenOtherOpen={openWidget !== null && openWidget !== 'sarla'}
      />
    </>
  );
}
