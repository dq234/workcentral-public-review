import React from 'react';
import PerformanceReviewComponent from './PerformanceReview';

// Wrapper component for backward compatibility
const PerformanceReviewWorkflow: React.FC = () => {
  return <PerformanceReviewComponent />;
};

export default PerformanceReviewWorkflow;