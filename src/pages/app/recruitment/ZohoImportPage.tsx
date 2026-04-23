import React from "react";
import { ZohoImportWizard } from "@/components/recruitment/import/ZohoImportWizard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ZohoImportPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Import from Zoho Recruit</h1>
          <p className="text-muted-foreground">
            Import your candidates and job openings from Zoho Recruit exports
          </p>
        </div>
      </div>

      <div className="max-w-2xl">
        <ZohoImportWizard />
      </div>
    </div>
  );
};

export default ZohoImportPage;
