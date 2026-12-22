import { useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import CookieConsentContext from '../context/CookieConsentContext';
import analytics from '../utils/analytics';

const AnalyticsTracker = () => {
  const location = useLocation();
  const { analyticsAllowed, hasDecision } = useContext(CookieConsentContext);

  useEffect(() => {
    if (analyticsAllowed) {
      analytics.enableAnalytics();
    } else if (hasDecision) {
      analytics.disableAnalytics();
    }
  }, [analyticsAllowed, hasDecision]);

  useEffect(() => {
    if (analyticsAllowed) {
      analytics.trackPageView(location.pathname + location.search);
    }
  }, [analyticsAllowed, location.pathname, location.search]);

  return analyticsAllowed ? <Analytics /> : null;
};

export default AnalyticsTracker;
