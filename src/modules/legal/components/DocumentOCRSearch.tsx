import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, FileText, Upload, Eye } from 'lucide-react';

const DocumentOCRSearch: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const searchResults = [
    {
      id: '1',
      fileName: 'Service_Agreement_2024.pdf',
      type: 'Contract',
      matches: ['termination clause', 'payment terms'],
      confidence: 95,
      lastModified: '2024-02-15'
    },
    {
      id: '2',
      fileName: 'Employment_Contract_John_Doe.pdf',
      type: 'HR Document',
      matches: ['non-compete clause'],
      confidence: 88,
      lastModified: '2024-02-10'
    },
    {
      id: '3',
      fileName: 'NDA_TechCorp_2024.pdf',
      type: 'Legal Agreement',
      matches: ['confidentiality terms'],
      confidence: 92,
      lastModified: '2024-02-08'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Document OCR Search</h3>
        <Button size="sm"><Upload className="h-4 w-4 mr-2" />Upload for OCR</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            AI-Powered Document Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search for clauses, terms, or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <Button>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            
            {searchResults.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Search Results ({searchResults.length})</h4>
                {searchResults.map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <h5 className="font-medium">{result.fileName}</h5>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{result.type}</Badge>
                          <span className="text-xs text-muted-foreground">
                            Confidence: {result.confidence}%
                          </span>
                        </div>
                        <div className="flex gap-1 mt-1">
                          {result.matches.map((match, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {match}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentOCRSearch;