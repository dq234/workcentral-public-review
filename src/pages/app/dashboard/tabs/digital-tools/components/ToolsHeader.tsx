
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

const ToolsHeader: React.FC = () => {
  return (
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-semibold">Your Digital Tools</h2>
      <Button asChild variant="outline" size="sm" className="gap-2 border-primary/20 hover:bg-primary/5 shadow-sm">
        <Link to="/app/digital-tools">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Tool
        </Link>
      </Button>
    </div>
  );
};

export default ToolsHeader;
