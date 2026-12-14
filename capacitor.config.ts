import type { CapacitorConfig } from "@capacitor/cli";

// The iPhone app is a native shell around the live site (Next.js server actions can't be bundled offline).
// When the site can't load (no signal), Capacitor shows native-shell/offline.html: SOS + all lessons.
export const START_PATH = "cove";
export const LIVE_URL = "https://cloudbreak-seven.vercel.app";

const config: CapacitorConfig = {
  appId: "app.mistio.cloudbreak", // permanent once the app is on the App Store
  appName: "Cloudbreak",
  webDir: "native-shell",
  // Lets server logs tell app traffic from website traffic. (Client code uses Capacitor.isNativePlatform().)
  appendUserAgent: "CloudbreakApp",
  backgroundColor: "#fbfcff",
  server: {
    url: LIVE_URL,
    appStartPath: START_PATH,
    errorPath: "offline.html",
  },
  ios: {
    // viewport-fit=cover and the app bars already reserve the device safe areas.
    contentInset: "never",
  },
  plugins: {
    LocalNotifications: {
      iconColor: "#1CB0F6",
    },
  },
};

export default config;
