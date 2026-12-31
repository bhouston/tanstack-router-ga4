declare global {
  type Gtag = {
    (command: 'js', date: Date): void;
    (command: 'config', measurementId: string, config?: Record<string, unknown>): void;
    (command: 'get', measurementId: string, fieldName: string, callback?: (value?: string) => void): void;
    (command: 'set', params: Record<string, unknown>): void;
    (command: 'event', eventName: string, params?: Record<string, unknown>): void;
    (command: 'consent', mode: 'default' | 'update', params: Record<string, unknown>): void;
  };

  interface Window {
    dataLayer: unknown[];
    gtag?: Gtag;
  }
}

/** @ensures window.dataLayer.length > 0 */
// oxlint-disable-next-line prefer-rest-params -- GA4 requires the native Arguments object
function gtag() {
  window.dataLayer.push(arguments);
}

export function getGtag(): Window['gtag'] | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }

  // oxlint-disable-next-line typescript/no-unnecessary-condition, typescript/prefer-nullish-coalescing -- the page may not have created dataLayer yet
  window.dataLayer = window.dataLayer || [];
  window.gtag ??= gtag as unknown as Gtag;

  return window.gtag;
}
