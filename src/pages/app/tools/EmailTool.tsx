import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { ToolEmptyState } from '@/components/tools/ToolEmptyState';
import { useImportExport } from '@/hooks/useImportExport';
import { EnhancedEmailManager } from './email/EnhancedEmailManager';
import { Mail } from 'lucide-react';

const EmailTool: React.FC = () => {
  const [hasData, setHasData] = useState(true); // Would check real data
  const { handleImport, handleExport } = useImportExport({
    onImportComplete: (data) => {
      console.log('Imported email data:', data);
      setHasData(true);
    }
  });

  const handleCreateFirst = () => {
    // Navigate to compose new email
    console.log('Composing first email');
  };

  if (!hasData) {
    return (
      <ToolPageLayout
        toolId="email"
        title="Email Management"
        description="Professional email marketing and communication"
        onImport={() => handleImport('csv')}
        onExport={() => handleExport([], 'email-data', 'csv')}
      >
        <ToolEmptyState
          title="No emails yet"
          description="Start your email marketing by composing your first email or importing existing email lists."
          actionLabel="Compose First Email"
          onAction={handleCreateFirst}
          onImport={() => handleImport('csv')}
          icon={Mail}
        />
      </ToolPageLayout>
    );
  }

  return (
    <ToolPageLayout
      toolId="email"
      title="Email Management"
      description="Professional email marketing and communication"
      onImport={() => handleImport('csv')}
      onExport={() => handleExport([], 'email-data', 'csv')}
    >
      <EnhancedEmailManager />
    </ToolPageLayout>
  );
};

export default EmailTool;
