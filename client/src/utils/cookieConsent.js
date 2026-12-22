export const CONSENT_STORAGE_KEY = 'rkgn_cookie_consent';
export const CONSENT_COOKIE_NAME = 'rkgn_cookie_consent';
export const CONSENT_VERSION = '2026-12-22';
export const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

export function createConsentRecord(analytics) {
  return {
    version: CONSENT_VERSION,
    essential: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };
}

export function parseConsentRecord(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== CONSENT_VERSION ||
      parsed.essential !== true ||
      typeof parsed.analytics !== 'boolean'
    ) {
      return null;
    }
    return {
      version: parsed.version,
      essential: true,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return null;
  }
}

function parseConsentFromCookie(cookieString) {
  if (!cookieString || typeof cookieString !== 'string') return null;
  const prefix = `${CONSENT_COOKIE_NAME}=`;
  const entry = cookieString
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!entry) return null;

  let value;
  try {
    value = decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return null;
  }

  const params = new URLSearchParams(value);
  const version = params.get('v');
  const analyticsFlag = params.get('a');
  if (version !== CONSENT_VERSION || (analyticsFlag !== '0' && analyticsFlag !== '1')) {
    return null;
  }
  return {
    version,
    essential: true,
    analytics: analyticsFlag === '1',
    updatedAt: null,
  };
}

export function readCookieConsent({ storage, cookieString } = {}) {
  const targetStorage =
    storage !== undefined ? storage : typeof window !== 'undefined' ? window.localStorage : null;

  if (targetStorage) {
    try {
      const fromStorage = parseConsentRecord(targetStorage.getItem(CONSENT_STORAGE_KEY));
      if (fromStorage) return fromStorage;
    } catch {
      // Storage may be blocked in private or restricted browser contexts.
    }
  }

  const targetCookies =
    cookieString !== undefined
      ? cookieString
      : typeof document !== 'undefined'
        ? document.cookie
        : '';
  try {
    return parseConsentFromCookie(targetCookies);
  } catch {
    return null;
  }
}

export function writeCookieConsent(analytics, { storage, doc } = {}) {
  const record = createConsentRecord(analytics);
  const targetStorage =
    storage !== undefined ? storage : typeof window !== 'undefined' ? window.localStorage : null;

  if (targetStorage) {
    try {
      targetStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota or access errors and still try the cookie.
    }
  }

  const targetDoc = doc !== undefined ? doc : typeof document !== 'undefined' ? document : null;
  if (targetDoc) {
    try {
      const isHttps = targetDoc.location?.protocol === 'https:';
      const value = encodeURIComponent(`v=${CONSENT_VERSION}&a=${record.analytics ? 1 : 0}`);
      const secureAttr = isHttps ? '; Secure' : '';
      targetDoc.cookie = `${CONSENT_COOKIE_NAME}=${value}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secureAttr}`;
    } catch {
      // Ignore cookie write errors in restricted contexts.
    }
  }

  return record;
}

export function clearAnalyticsCookies(doc) {
  const targetDoc = doc !== undefined ? doc : typeof document !== 'undefined' ? document : null;
  if (!targetDoc) return;

  try {
    const rawCookies = targetDoc.cookie || '';
    const hostname = targetDoc.location?.hostname || '';
    const domains = [''];
    if (hostname && hostname !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      domains.push(hostname, `.${hostname}`);
    }

    rawCookies
      .split(';')
      .map((part) => part.trim().split('=')[0])
      .filter((name) => name === '_ga' || name.startsWith('_ga_'))
      .forEach((name) => {
        domains.forEach((domain) => {
          const domainAttr = domain ? `; Domain=${domain}` : '';
          targetDoc.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${domainAttr}`;
        });
      });
  } catch {
    // Ignore cookie deletion errors in restricted contexts.
  }
}
