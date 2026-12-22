import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSENT_COOKIE_NAME,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  parseConsentRecord,
  readCookieConsent,
  writeCookieConsent,
} from './cookieConsent.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
  };
}

function createMockDoc(initialCookie = '', protocol = 'https:') {
  const state = {
    lastCookieWrite: '',
    cookie: initialCookie,
    location: { protocol, hostname: 'rkgn.vercel.app' },
  };
  return Object.defineProperty(state, 'cookie', {
    get() {
      return initialCookie;
    },
    set(val) {
      state.lastCookieWrite = val;
      initialCookie = val.split(';')[0];
    },
  });
}

describe('cookieConsent utilities', () => {
  it('parses valid consent records and rejects invalid or outdated values', () => {
    const valid = JSON.stringify({
      version: CONSENT_VERSION,
      essential: true,
      analytics: true,
      updatedAt: '2026-12-22T10:00:00.000Z',
    });
    assert.deepEqual(parseConsentRecord(valid), {
      version: CONSENT_VERSION,
      essential: true,
      analytics: true,
      updatedAt: '2026-12-22T10:00:00.000Z',
    });

    assert.equal(parseConsentRecord('not-json'), null);
    assert.equal(
      parseConsentRecord(JSON.stringify({ version: '2020-01-01', essential: true, analytics: true })),
      null
    );
    assert.equal(
      parseConsentRecord(JSON.stringify({ version: CONSENT_VERSION, essential: true })),
      null
    );
    assert.equal(
      parseConsentRecord(JSON.stringify({ version: CONSENT_VERSION, essential: false, analytics: true })),
      null
    );
  });

  it('writes and reads consent round-trip via storage and cookie', () => {
    const storage = createMemoryStorage();
    const doc = createMockDoc('', 'https:');

    const saved = writeCookieConsent(true, { storage, doc });
    assert.equal(saved.version, CONSENT_VERSION);
    assert.equal(saved.essential, true);
    assert.equal(saved.analytics, true);
    assert.match(doc.lastCookieWrite, new RegExp(`^${CONSENT_COOKIE_NAME}=`));
    assert.match(doc.lastCookieWrite, /SameSite=Lax/);
    assert.match(doc.lastCookieWrite, /Secure/);

    const readBack = readCookieConsent({ storage, cookieString: '' });
    assert.equal(readBack.analytics, true);
    assert.equal(readBack.version, CONSENT_VERSION);

    const rejected = writeCookieConsent(false, { storage, doc });
    assert.equal(rejected.analytics, false);
    assert.equal(JSON.parse(storage.getItem(CONSENT_STORAGE_KEY)).analytics, false);
  });

  it('falls back to cookie when storage is empty or throws', () => {
    const throwingStorage = {
      getItem() {
        throw new Error('blocked');
      },
    };
    const encoded = encodeURIComponent(`v=${CONSENT_VERSION}&a=1`);
    const result = readCookieConsent({
      storage: throwingStorage,
      cookieString: `other=foo; ${CONSENT_COOKIE_NAME}=${encoded}`,
    });
    assert.deepEqual(result, {
      version: CONSENT_VERSION,
      essential: true,
      analytics: true,
      updatedAt: null,
    });

    const empty = readCookieConsent({
      storage: createMemoryStorage(),
      cookieString: `${CONSENT_COOKIE_NAME}=${encodeURIComponent('v=old&a=1')}`,
    });
    assert.equal(empty, null);
  });
});
