import { computeClientKundli } from '@/lib/kundli';

interface KundliWorkerRequest {
  id: number;
  payload: {
    dob: string;
    time?: string;
    place?: string;
    birthTimeKnown: boolean;
  };
}

self.onmessage = (event: MessageEvent<KundliWorkerRequest>) => {
  const { id, payload } = event.data;
  try {
    const result = computeClientKundli(payload);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Kundli computation failed',
    });
  }
};
