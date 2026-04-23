
import React from 'react';
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const NoPhysicalOfficeServices: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Building2 className="h-12 w-12 mb-4 text-muted-foreground opacity-50" />
      <h3 className="text-lg font-semibold mb-2">No Physical Office Services</h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        You don't have any active physical office services. Browse our options to find the perfect workspace for your business.
      </p>
      <Button className="mt-2" asChild>
        <Link to="/office-solutions">
          Browse Office Solutions
        </Link>
      </Button>
    </div>
  );
};

export default NoPhysicalOfficeServices;
