import { createContext } from 'react';

const CookieConsentContext = createContext({
  consent: null,
  hasDecision: false,
  analyticsAllowed: false,
  acceptAll: () => {},
  rejectOptional: () => {},
  savePreferences: () => {},
  openPreferences: () => {},
});

export default CookieConsentContext;
