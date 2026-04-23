
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CategoryTabsProps {
  categories: Array<{ id: string; label: string }>;
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({ 
  categories, 
  activeCategory, 
  onCategoryChange 
}) => {
  return (
    <Tabs value={activeCategory} onValueChange={onCategoryChange} className="w-full">
      <ScrollArea className="w-full max-w-full pb-2">
        <TabsList className="w-max min-w-full rounded-none overflow-x-auto flex-nowrap p-0 bg-background/80 h-auto border-b border-muted">
          {categories.map(category => (
            <TabsTrigger 
              key={category.id} 
              value={category.id}
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-5 transition-all duration-200 hover:text-primary/80 font-medium whitespace-nowrap"
            >
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </ScrollArea>
    </Tabs>
  );
};

export default CategoryTabs;
