const loader = 'https://www.googletagmanager.com/gtag/js';

/**
 * @ensures !result || src.startsWith(loader)
 * @ensures !result || src === loader || src.startsWith(loader + '?') || src.startsWith(loader + '#')
 * @ensures src !== loader || result
 * @ensures !src.startsWith(loader + '?') || result
 * @ensures !src.startsWith(loader + '#') || result
 */
export function isGtagLoader(src: string): boolean {
  return src === loader || src.startsWith(loader + '?') || src.startsWith(loader + '#');
}

/**
 * @ensures result.startsWith(loader + '?id=')
 * @ensures !result.includes('&') && !result.includes('#') && !result.includes('+')
 * @ensures !/^[A-Za-z0-9_-]+$/.test(measurementId) || result === loader + '?id=' + measurementId
 * @ensures result.length >= (loader + '?id=').length + measurementId.length
 * @ensures result.length > measurementId.length
 * @ensures measurementId !== '' || result === loader + '?id='
 */
export function loaderUrl(measurementId: string): string {
  return `${loader}?id=${encodeURIComponent(measurementId)}`;
}

type PageViewParams = {
  readonly send_to: string;
  readonly page_path: string;
  readonly page_location: string;
  readonly page_title: string;
  readonly page_referrer: string | undefined;
};

/**
 * @ensures result.send_to === measurementId
 * @ensures result.page_path === pathname && result.page_location === href
 * @ensures result.page_title === title
 * @ensures referrer === '' ? result.page_referrer === undefined : result.page_referrer === referrer
 */
export function pageViewParams(
  measurementId: string,
  pathname: string,
  href: string,
  title: string,
  referrer: string,
): PageViewParams {
  return {
    send_to: measurementId,
    page_path: pathname,
    page_location: href,
    page_title: title,
    page_referrer: referrer || undefined,
  };
}
