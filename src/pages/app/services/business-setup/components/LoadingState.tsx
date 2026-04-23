
import React from 'react';

const LoadingState: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-center items-center h-40">
        <p>Loading business setup details...</p>
      </div>
    </div>
  );
};

export default LoadingState;
