import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Award } from 'lucide-react';

const STORAGE_KEY = 'workcentral-award-banner-dismissed';

const AnnouncementBar: React.FC = () => {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const isDismissed = localStorage.getItem(STORAGE_KEY);
    if (!isDismissed) setDismissed(false);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(STORAGE_KEY, 'true');
  };

  if (dismissed) return null;

  return (
    <div className="relative z-50 bg-gradient-to-r from-warning/90 via-warning to-warning/90 text-foreground">
      <div className="container mx-auto px-4 py-2.5 flex items-center justify-center gap-3 text-sm">
        <Award className="h-4 w-4 shrink-0" />
        <p className="font-medium text-center">
          <span className="hidden sm:inline">WorkCentral recognized as </span>
          <strong>Workspace Solutions Company of the Year 2026 — West Africa</strong>
          <Link to="/press" className="ml-2 underline underline-offset-2 hover:opacity-80 font-semibold">
            Learn more →
          </Link>
        </p>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-foreground/10 transition-colors"
          aria-label="Dismiss announcement"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;
