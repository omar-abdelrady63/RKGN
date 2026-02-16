import ReactGA from "react-ga4";

const initializeAnalytics = () => {
    const measurementId = import.meta.env.VITE_GOOGLE_ANALYTICS_ID;
    if (measurementId) {
        ReactGA.initialize(measurementId);
    } else {
        console.warn("Google Analytics Measurement ID is missing.");
    }
};

const trackPageView = (path) => {
    ReactGA.send({ hitType: "pageview", page: path });
};

export default { initializeAnalytics, trackPageView };
