import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import analytics from '../utils/analytics';

const AnalyticsTracker = () => {
    const location = useLocation();

    useEffect(() => {
        analytics.initializeAnalytics();
    }, []);

    useEffect(() => {
        analytics.trackPageView(location.pathname + location.search);
    }, [location]);

    return null;
};

export default AnalyticsTracker;
