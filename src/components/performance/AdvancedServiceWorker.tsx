// Service Worker registration is now handled exclusively by VitePWA
// This component is kept for backwards compatibility but does nothing

import React from 'react';

export const AdvancedServiceWorker: React.FC = () => {
  // VitePWA handles all service worker registration via registerType: 'autoUpdate'
  // No manual registration needed - prevents duplicate SW conflicts
  return null;
};
