
import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, ArrowRight } from 'lucide-react';

const AddToolCard: React.FC = () => {
  return (
    <Link 
      to="/app/digital-tools" 
      className="border border-dashed border-muted-foreground/30 rounded-lg flex flex-col items-center justify-center p-6 text-muted-foreground hover:border-primary/30 hover:text-primary transition-all duration-200 hover:bg-primary/5"
    >
      <PlusCircle className="mb-2 h-8 w-8" />
      <span className="font-medium">Explore More Tools</span>
      <div className="flex items-center mt-1 text-xs">
        <span>View all available tools</span>
        <ArrowRight className="ml-1 h-3 w-3" />
      </div>
    </Link>
  );
};

export default AddToolCard;
