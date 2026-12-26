import { useEffect, useState } from 'react';
import { track } from '@vercel/analytics';
import { APP_URL } from '../data/app';

const SITE_HOST = 'ferrasage.com';
// Browsers withhold SameSite=Lax login cookies from other sites, so the probe only works on a subdomain of ours.
const CAN_PROBE = new URL(APP_URL).hostname.endsWith(`.${SITE_HOST}`);
const TIMEOUT_MS = 10_000; // The app's container may need to start.
const STORAGE_KEY = 'ferrasage:app-access';
// ferrasage.com/?app-access=on shows what people with access see, from then on in this browser. "off" ends it.
const SWITCH = 'app-access';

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
  image.src = `${APP_URL}/favicon.png?probe=${Date.now()}`;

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

function switchedOn() {
  const asked = new URLSearchParams(window.location.search).get(SWITCH);
  try {
    if (asked === 'on') localStorage.setItem(STORAGE_KEY, 'on');
    if (asked === 'off') localStorage.removeItem(STORAGE_KEY);
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return asked === 'on'; // Storage can be blocked.
  }
}

/**
 * Can this browser open the private Ferrasage app (which holds Ferrasage Projects)?
 * Returns 'unknown' | 'granted' | 'failed' | 'timeout'. A hint for the UI, never access control.
 */
export function useAppAccess() {
  const [access, setAccess] = useState(() => (switchedOn() ? 'granted' : 'unknown'));

  useEffect(() => {
    if (!CAN_PROBE || window.location.hostname !== SITE_HOST || switchedOn()) return;
    return probe((result) => {
      setAccess(result);
      report(result);
    });
  }, []);

  return access;
}
