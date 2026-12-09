// Polyfill URL.parse for older browser environments (like older Android WebViews)
if (typeof URL.parse !== "function") {
  URL.parse = function (url: string | URL, base?: string | URL) {
    try {
      return new URL(url, base);
    } catch {
      return null;
    }
  };
}

import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import PatientServicesPreview from "./preview/PatientServicesPreview.tsx";
import { installMemoryPressureHandler } from "./app/lib/memoryPressure";
import { registerServiceWorker } from "./app/lib/updateCheck";
import { installScrollReveal } from "./app/utils/scrollReveal";
import { startRemoteLink } from "./app/lib/remoteLink";
import { startMomentsFeed } from "./app/lib/momentsFeed";
import { logVisit } from "./app/lib/visitLog";
import "./styles/index.css";
/* The login attract reel is used both at the gate (above ThemeProvider) and
   inside the app for a rewatch, so its stylesheet loads with the shell. */
import "./app/components/attract/attract.css";

// Respond to native low-memory signals by dropping non-essential caches.
installMemoryPressureHandler();

// Scrollbars appear only while an element is being scrolled.
installScrollReveal();

// Back button logic moved to App.tsx for better control

// Standalone UI-review routes. Only the exact preview path is diverted; every
// other path renders the unchanged App, so normal app routing is untouched.
const path = window.location.pathname.replace(/\/+$/, "");
const Root = path === "/preview/patient-services" ? PatientServicesPreview : App;

createRoot(document.getElementById("root")!).render(<Root />);

// Remote control link to the admin portal (POC; off unless its env vars are set).
startRemoteLink();
startMomentsFeed();
// One anonymous-session visit row (count + location) for the admin portal.
logVisit();

// Register the service worker, and watch for the build under it changing.
registerServiceWorker();
