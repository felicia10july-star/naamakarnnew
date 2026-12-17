import { computeClientKundli } from '@/lib/kundli';

export type ClientKundliOutput = ReturnType<typeof computeClientKundli>;

interface KundliInput {
  dob: string;
  time?: string;
  place?: string;
  birthTimeKnown: boolean;
}

let workerInstance: Worker | null = null;
let requestCounter = 0;
const pending = new Map<
  number,
  { resolve: (val: ClientKundliOutput) => void; reject: (err: Error) => void }
>();

function getWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
  if (workerInstance) return workerInstance;
  try {
    const worker = new Worker(new URL('../workers/kundli.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent<{ id: number; ok: boolean; result?: ClientKundliOutput; error?: string }>) => {
      const entry = pending.get(event.data.id);
      if (!entry) return;
      pending.delete(event.data.id);
      if (event.data.ok && event.data.result) {
        entry.resolve(event.data.result);
      } else {
        entry.reject(new Error(event.data.error || 'Kundli computation failed'));
      }
    };
    worker.onerror = () => {
      // Fall back gracefully if worker fails to load in restricted WebViews
      for (const [, entry] of pending) {
        entry.reject(new Error('Worker unavailable'));
      }
      pending.clear();
      workerInstance = null;
    };
    workerInstance = worker;
    return workerInstance;
  } catch {
    return null;
  }
}

/** Offloads Kundli ephemeris calculation to a Web Worker when available, with safe main-thread fallback. */
export async function computeKundliAsync(payload: KundliInput): Promise<ClientKundliOutput> {
  const worker = getWorker();
  if (worker) {
    try {
      return await new Promise<ClientKundliOutput>((resolve, reject) => {
        const id = ++requestCounter;
        pending.set(id, { resolve, reject });
        worker.postMessage({ id, payload });
      });
    } catch {
      // Graceful fallback to synchronous compute after yielding a paint frame
    }
  }
  await new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
  return computeClientKundli(payload);
}
