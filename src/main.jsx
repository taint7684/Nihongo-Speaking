import React from "react";
import { legacyStudy } from "./lib/features";
import { createRoot } from "react-dom/client";
import PreviousApp from "./App.jsx";
import Prototype from "./app/prototype";
import ErrorPage from "./app/error";
import { ErrorBoundary } from "./components/ErrorBoundary.jsx";
import "./index.css";
import "./styles.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      const worker =
        registration.installing || registration.waiting || registration.active;
      if (!worker) return;

      const reportState = () => {
        if (worker.state === "activated")
          window.dispatchEvent(new Event("pwa-ready"));
        if (worker.state === "redundant" && !registration.active) {
          window.dispatchEvent(new Event("pwa-error"));
        }
      };
      worker.addEventListener("statechange", reportState);
      reportState();
    } catch (error) {
      console.error("Could not register the offline app shell.", error);
      window.dispatchEvent(new Event("pwa-error"));
    }
  });
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary fallback={<ErrorPage />}>
      {location.pathname === "/mic-test" || (legacyStudy && location.search === "?legacy") ? (
        <PreviousApp />
      ) : (
        <Prototype />
      )}
    </ErrorBoundary>
  </React.StrictMode>,
);
