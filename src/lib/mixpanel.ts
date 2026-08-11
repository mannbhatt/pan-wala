import mixpanel from "mixpanel-browser";

// Initialize with token from environment variables
const MIXPANEL_TOKEN = import.meta.env['VITE_MIXPANEL_TOKEN'] || "";

// Only initialize if we're in the browser
if (typeof window !== "undefined" && MIXPANEL_TOKEN) {
  mixpanel.init(MIXPANEL_TOKEN, {
    debug: import.meta.env.DEV, // Enable debug mode only in development
    autocapture: true,
    record_sessions_percent: 100,
    persistence: "localStorage",
  });

  // Force Mixpanel to create a User Profile for anonymous listeners
  // This ensures they show up in the "Users" tab
  const distinctId = mixpanel.get_distinct_id();
  mixpanel.identify(distinctId);
  mixpanel.people.set_once({
    "First Seen": new Date().toISOString(),
    "User Type": "Anonymous Listener"
  });
}

export const trackEvent = (eventName: string, props?: Record<string, any>) => {
  mixpanel.track(eventName, props);
};

export const setMixpanelUser = (userId: string, props?: Record<string, any>) => {
  mixpanel.identify(userId);
  if (props) {
    mixpanel.people.set(props);
  }
};

export default mixpanel;
