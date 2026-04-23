
import React from 'react';

const ErrorState: React.FC = () => {
  return (
    <div className="p-6 bg-destructive/10 rounded-lg">
      <h2 className="text-xl font-bold text-destructive mb-2">Error loading contacts</h2>
      <p className="text-destructive/80">
        There was a problem loading your contacts. Please try again later or contact support.
      </p>
    </div>
  );
};

export default ErrorState;
