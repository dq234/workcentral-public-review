import React from 'react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface LazyDataConstantsProps {
  children: (data: {
    industries: typeof import('@/constants/recruitment/industries');
    skills: typeof import('@/constants/recruitment/skills');
    currencies: typeof import('@/constants/recruitment/currencies');
  }) => React.ReactNode;
}

const LazyDataConstants: React.FC<LazyDataConstantsProps> = ({ children }) => {
  const [dataLoaded, setDataLoaded] = React.useState(false);
  const [data, setData] = React.useState<any>(null);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [industries, skills, currencies] = await Promise.all([
          import('@/constants/recruitment/industries'),
          import('@/constants/recruitment/skills'),
          import('@/constants/recruitment/currencies')
        ]);
        
        setData({ industries, skills, currencies });
        setDataLoaded(true);
      } catch (error) {
        console.error('Failed to load constants:', error);
      }
    };

    // Use requestIdleCallback for non-blocking load
    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadData);
    } else {
      setTimeout(loadData, 0);
    }
  }, []);

  if (!dataLoaded || !data) {
    return <LoadingSpinner />;
  }

  return <>{children(data)}</>;
};

export default LazyDataConstants;