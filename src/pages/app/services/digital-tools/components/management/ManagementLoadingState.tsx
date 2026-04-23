
import React from 'react';
import { Clock } from 'lucide-react';

const ManagementLoadingState: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="flex justify-center items-center h-60">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading digital tool data...</p>
        </div>
      </div>
    </div>
  );
};

export default ManagementLoadingState;
