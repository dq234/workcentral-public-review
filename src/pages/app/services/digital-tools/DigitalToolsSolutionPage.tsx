
import React from 'react';
import ToolsHeader from './components/solutions/ToolsHeader';
import CategoryTabs from './components/solutions/CategoryTabs';
import ToolsGrid from './components/solutions/ToolsGrid';
import { useToolsSubscription } from './hooks/useToolsSubscription';
import { toolCategories } from './data/tools-data';
import { Card, CardContent } from '@/components/ui/card';

const DigitalToolsSolutionPage: React.FC = () => {
  const { activeCategory, setActiveCategory, handleSubscribe } = useToolsSubscription();
  
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl animate-fade-in">
      <ToolsHeader />
      
      <Card className="mb-8 shadow-sm border-muted/40 bg-card/60 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-0">
          <CategoryTabs 
            categories={toolCategories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </CardContent>
      </Card>
      
      <ToolsGrid 
        activeCategory={activeCategory} 
        onSubscribe={handleSubscribe} 
      />
    </div>
  );
};

export default DigitalToolsSolutionPage;
