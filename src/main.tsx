// cache-bust v10 — force SW invalidation
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { initPWA } from "@/utils/pwa";

// Initialize PWA — let vite-plugin-pwa handle SW lifecycle cleanly
if ('serviceWorker' in navigator) {
  initPWA();
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

// Suppress common development/extension warnings and browser extension errors
if (import.meta.env.DEV) {
  const originalError = console.error;
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' && (
        (args[0].includes('postMessage') && args[0].includes('target origin')) ||
        args[0].includes('chrome.') ||
        args[0].includes('browser.') ||
        args[0].includes('Cannot read properties of undefined') ||
        args[0].includes('onChanged') ||
        args[0].includes('onUpdated') ||
        args[0].includes('onClicked') ||
        args[0].includes('onCreated') ||
        args[0].includes('Unrecognized feature')
      )
    ) {
      return; // Suppress common non-critical extension/browser warnings
    }
    originalError.apply(console, args);
  };

  // Also suppress global error events from extensions
  window.addEventListener('error', (e) => {
    if (
      e.filename && (
        e.filename.includes('utils.js') ||
        e.filename.includes('tabutils.js') ||
        e.filename.includes('contextmenu.js') ||
        e.filename.includes('download.js')
      ) && (
        e.message.includes('onChanged') ||
        e.message.includes('onUpdated') ||
        e.message.includes('onClicked') ||
        e.message.includes('onCreated')
      )
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </HelmetProvider>
  </StrictMode>,
);
