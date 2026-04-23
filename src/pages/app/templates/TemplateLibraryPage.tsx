import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TemplateLibrary } from "@/components/templates/TemplateLibrary";
import { FolderOpen, Search, Star, Clock } from 'lucide-react';

const TemplateLibraryPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Template Library | WorkCentral</title>
        <meta name="description" content="Browse and manage your document template library" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FolderOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Template Library</h1>
              <p className="text-muted-foreground">
                Organize, search, and manage your document templates
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Search className="h-3 w-3" />
              Smart Search
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              Favorites
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Recent
            </Badge>
          </div>
        </div>

        {/* Template Library */}
        <TemplateLibrary />
      </div>
    </>
  );
};

export default TemplateLibraryPage;