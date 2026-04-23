
import React from 'react';
import { Mail } from 'lucide-react';

const EmptyMailState: React.FC = () => {
  return (
    <div className="text-center py-8">
      <Mail className="h-12 w-12 mx-auto text-muted-foreground opacity-30 mb-3" />
      <h4 className="text-lg font-medium">No mail found</h4>
      <p className="text-muted-foreground">There are no mail items in this category</p>
    </div>
  );
};

export default EmptyMailState;
