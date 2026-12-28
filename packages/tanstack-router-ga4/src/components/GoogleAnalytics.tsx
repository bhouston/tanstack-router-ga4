import { isGtagLoader, loader, pageViewParams } from '../lib/pageView.js';
import { isDuplicatePageView } from '../lib/isDuplicatePageView.js';
import { ClientOnly, useLocation } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useIdleReady } from '../hooks/useIdleReady.js';
import { getGtag } from '../lib/getGtag.js';
import type { GoogleAnalyticsConfig, GoogleAnalyticsConsentParams } from '../types/googleAnalytics.js';

/** Options for the client-only GA4 component. Keep config objects stable across renders. */
export type GoogleAnalyticsProps = {
  /** Stream configuration. Automatic gtag page views are always disabled by this component. */
  config?: GoogleAnalyticsConfig;
  /** Initial consent commands, queued before stream configuration. Does not block script loading. */
  consentDefaults?: GoogleAnalyticsConsentParams;
  /** GA4 web stream measurement ID, such as `G-XXXXXXXXXX`. */
  measurementId: string;
  /** Wait for requestIdleCallback when available. Defaults to true; no idle timeout is set. */
  deferred?: boolean;
};

const GoogleAnalyticsInner = ({ config, consentDefaults, measurementId }: GoogleAnalyticsProps) => {
  const { pathname, href } = useLocation();
  const lastPageView = useRef<{ pathname: string; measurementId: string } | null>(null);

  // Initialize Google Analytics once: inject gtag script and set up dataLayer
  useEffect(() => {
    if (!measurementId) return;

    const gtag = getGtag();
    if (!gtag) return;

    // The gtag.js loader is shared across measurement IDs, so any existing loader script is reusable.
    const existingScript = [...document.scripts].some((script) => isGtagLoader(script.src));
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `${loader}?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }

    if (consentDefaults) {
      gtag('consent', 'default', consentDefaults);
    }

    // Disable automatic page_view so we can send manual page views on route change
    gtag('js', new Date());
    gtag('config', measurementId, {
      ...config,
      send_page_view: false,
    });
  }, [config, consentDefaults, measurementId]);

  // Track pathname changes while retaining the full destination URL in each event.
  useEffect(() => {
    if (!measurementId) {
      lastPageView.current = null;
      return;
    }
    if (isDuplicatePageView(lastPageView.current, pathname, measurementId)) return;
    lastPageView.current = { pathname, measurementId };

    // The browser URL can still refer to the previous route during navigation.
    const destination = new URL(href, window.location.origin).href;
    getGtag()?.(
      'event',
      'page_view',
      pageViewParams(measurementId, pathname, destination, document.title, document.referrer),
    );
  }, [href, pathname, measurementId]);

  return null;
};

const DeferredGoogleAnalyticsInner = (props: GoogleAnalyticsProps) => {
  const isIdle = useIdleReady();
  if (!isIdle) return null;
  return <GoogleAnalyticsInner {...props} />;
};

/**
 * Initializes GA4 on the client and sends page views on pathname changes.
 *
 * Mount once inside a TanStack Router root. Search/hash-only changes do not trigger page views.
 * The component renders nothing during SSR and reuses an existing gtag loader script.
 *
 * @param props - See {@link GoogleAnalyticsProps}. `deferred` defaults to `true`.
 * @returns A client-only element that renders nothing visible.
 *
 * @example
 * ```tsx
 * <GoogleAnalytics measurementId="G-XXXXXXXXXX" deferred={false} />
 * ```
 */
export const GoogleAnalytics = (props: GoogleAnalyticsProps) => (
  <ClientOnly fallback={null}>
    {props.deferred === false ? <GoogleAnalyticsInner {...props} /> : <DeferredGoogleAnalyticsInner {...props} />}
  </ClientOnly>
);
