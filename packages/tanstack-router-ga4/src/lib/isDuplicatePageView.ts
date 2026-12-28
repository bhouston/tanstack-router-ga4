/**
 * @ensures previous !== null || !result
 * @ensures !result || (previous !== null && previous.pathname === pathname && previous.measurementId === measurementId)
 * @ensures previous === null || previous.pathname !== pathname || previous.measurementId !== measurementId || result
 */
export function isDuplicatePageView(
  previous: { pathname: string; measurementId: string } | null,
  pathname: string,
  measurementId: string,
): boolean {
  return previous !== null && previous.pathname === pathname && previous.measurementId === measurementId;
}
