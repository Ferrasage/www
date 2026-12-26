import { useEffect, useState } from 'react';
import { track } from '@vercel/analytics';

// Must share a site with ferrasage.com: browsers withhold SameSite=Lax login cookies from *.vercel.app.
const PROBE_URL = 'https://app.ferrasage.com/favicon.png';
const SITE_HOST = 'ferrasage.com';
const TIMEOUT_MS = 10_000; // The app's container may need to start.
const STORAGE_KEY = 'ferrasage:app-access';

// An image, not fetch(): the login redirect has no CORS headers. The image only loads when Vercel lets
// this browser through. The browser hides why it failed, so signed out, DNS and outage all look the same.
function probe(onResult) {
  const image = new Image();
  const finish = (result) => {
    clearTimeout(timer);
    image.onload = image.onerror = null;
    onResult(result);
  };
  const timer = setTimeout(() => finish('timeout'), TIMEOUT_MS);
  image.onload = () => finish('granted');
  image.onerror = () => finish('failed');
  image.referrerPolicy = 'no-referrer';
  image.src = `${PROBE_URL}?probe=${Date.now()}`;

  return () => {
    clearTimeout(timer);
    image.onload = image.onerror = null;
    image.src = '';
  };
}

// One event per result per tab, so reloads do not inflate the counts.
function report(result) {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === result) return;
    sessionStorage.setItem(STORAGE_KEY, result);
  } catch {
    // Storage can be blocked. Still report.
  }
  track('app_access_probe', { result });
}

/**
 * Can this browser open the private Ferrasage app (which holds Ferrasage Projects)?
 * Returns 'unknown' | 'granted' | 'failed' | 'timeout'. A hint for the UI, never access control.
 */
export function useAppAccess() {
  const [access, setAccess] = useState('unknown');

  useEffect(() => {
    if (window.location.hostname !== SITE_HOST) return;
    return probe((result) => {
      setAccess(result);
      report(result);
    });
  }, []);

  return access;
}
