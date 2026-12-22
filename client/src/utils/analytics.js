import ReactGA from 'react-ga4';
import { clearAnalyticsCookies } from './cookieConsent';

const DEFAULT_MEASUREMENT_ID = 'G-X5MCCED40Q';

let initialized = false;
let enabled = false;

const getMeasurementId = () => import.meta.env.VITE_GOOGLE_ANALYTICS_ID || DEFAULT_MEASUREMENT_ID;

const enableAnalytics = () => {
  const measurementId = getMeasurementId();
  if (!measurementId) {
    enabled = false;
    return false;
  }

  if (typeof window !== 'undefined') {
    window[`ga-disable-${measurementId}`] = false;
  }

  if (!initialized) {
    ReactGA.initialize(measurementId);
    initialized = true;
  }

  enabled = true;
  return true;
};

const disableAnalytics = () => {
  enabled = false;
  const measurementId = getMeasurementId();
  if (measurementId && typeof window !== 'undefined') {
    window[`ga-disable-${measurementId}`] = true;
  }
  clearAnalyticsCookies();
};

const trackPageView = (path) => {
  if (!enabled || !initialized) return;
  ReactGA.send({ hitType: 'pageview', page: path });
};

export default {
  initializeAnalytics: enableAnalytics,
  enableAnalytics,
  disableAnalytics,
  trackPageView,
};
