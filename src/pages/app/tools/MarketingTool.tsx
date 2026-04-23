
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { ToolEmptyState } from '@/components/tools/ToolEmptyState';
import { useImportExport } from '@/hooks/useImportExport';
import EnhancedMarketingToolsTabs from './marketing/components/tabs/EnhancedMarketingToolsTabs';
import { Target } from 'lucide-react';

const MarketingTool: React.FC = () => {
  const [hasData, setHasData] = useState(true); // Would check real data
  const { handleImport, handleExport } = useImportExport({
    onImportComplete: (data) => {
      console.log('Imported marketing data:', data);
      setHasData(true);
    }
  });

  const handleCreateFirst = () => {
    // Navigate to create new campaign
    console.log('Creating first marketing campaign');
  };

  if (!hasData) {
    return (
      <ToolPageLayout
        toolId="marketing"
        title="Marketing Tools"
        description="Manage campaigns, automation, and marketing analytics"
        onImport={() => handleImport('csv')}
        onExport={() => handleExport([], 'marketing-data', 'csv')}
      >
        <ToolEmptyState
          title="No campaigns yet"
          description="Start your marketing journey by creating your first campaign or importing existing marketing data."
          actionLabel="Create First Campaign"
          onAction={handleCreateFirst}
          onImport={() => handleImport('csv')}
          icon={Target}
        />
      </ToolPageLayout>
    );
  }

  return (
    <ToolPageLayout
      toolId="marketing"
      title="Marketing Tools"
      description="Manage campaigns, automation, and marketing analytics"
      onImport={() => handleImport('csv')}
      onExport={() => handleExport([], 'marketing-data', 'csv')}
    >
      <EnhancedMarketingToolsTabs />
    </ToolPageLayout>
  );
};

export default MarketingTool;
