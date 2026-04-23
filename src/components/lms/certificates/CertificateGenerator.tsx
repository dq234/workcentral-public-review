
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Award, Download, Eye, Upload } from 'lucide-react';

interface CertificateTemplate {
  id: string;
  name: string;
  preview: string;
  isDefault: boolean;
}

const CertificateGenerator: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('default');
  const [certificateData, setCertificateData] = useState({
    recipientName: 'John Doe',
    courseName: 'Advanced React Development',
    completionDate: new Date().toLocaleDateString(),
    instructorName: 'Jane Smith',
    organizationName: 'Recraft Academy'
  });

  const templates: CertificateTemplate[] = [
    {
      id: 'default',
      name: 'Classic Certificate',
      preview: '/api/placeholder/400/300',
      isDefault: true
    },
    {
      id: 'modern',
      name: 'Modern Design',
      preview: '/api/placeholder/400/300',
      isDefault: false
    },
    {
      id: 'minimal',
      name: 'Minimal Style',
      preview: '/api/placeholder/400/300',
      isDefault: false
    }
  ];

  const generateCertificate = () => {
    // This would integrate with PDF generation service
    console.log('Generating certificate with data:', certificateData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Certificate Generator</h2>
        <p className="text-muted-foreground">
          Create and customize certificates for course completion
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Template Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Certificate Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              {templates.map((template) => (
                <div 
                  key={template.id}
                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                    selectedTemplate === template.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">{template.name}</h3>
                    {template.isDefault && (
                      <Badge variant="secondary">Default</Badge>
                    )}
                  </div>
                  <div className="aspect-video bg-gray-100 rounded flex items-center justify-center">
                    <Award className="h-8 w-8 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
            
            <Button variant="outline" className="w-full">
              <Upload className="h-4 w-4 mr-2" />
              Upload Custom Template
            </Button>
          </CardContent>
        </Card>

        {/* Certificate Data */}
        <Card>
          <CardHeader>
            <CardTitle>Certificate Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recipientName">Recipient Name</Label>
              <Input
                id="recipientName"
                value={certificateData.recipientName}
                onChange={(e) => setCertificateData({
                  ...certificateData,
                  recipientName: e.target.value
                })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="courseName">Course Name</Label>
              <Input
                id="courseName"
                value={certificateData.courseName}
                onChange={(e) => setCertificateData({
                  ...certificateData,
                  courseName: e.target.value
                })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="completionDate">Completion Date</Label>
                <Input
                  id="completionDate"
                  type="date"
                  value={new Date(certificateData.completionDate).toISOString().split('T')[0]}
                  onChange={(e) => setCertificateData({
                    ...certificateData,
                    completionDate: new Date(e.target.value).toLocaleDateString()
                  })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="instructorName">Instructor Name</Label>
                <Input
                  id="instructorName"
                  value={certificateData.instructorName}
                  onChange={(e) => setCertificateData({
                    ...certificateData,
                    instructorName: e.target.value
                  })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization Name</Label>
              <Input
                id="organizationName"
                value={certificateData.organizationName}
                onChange={(e) => setCertificateData({
                  ...certificateData,
                  organizationName: e.target.value
                })}
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button onClick={generateCertificate}>
                <Download className="h-4 w-4 mr-2" />
                Generate PDF
              </Button>
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certificate Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Certificate Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-[4/3] bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center p-8 text-center">
            <div className="mb-6">
              <Award className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Certificate of Completion</h2>
            </div>
            
            <div className="space-y-2 text-gray-700">
              <p className="text-lg">This is to certify that</p>
              <p className="text-2xl font-bold text-indigo-600">{certificateData.recipientName}</p>
              <p className="text-lg">has successfully completed</p>
              <p className="text-xl font-semibold">{certificateData.courseName}</p>
              <p className="text-base">on {certificateData.completionDate}</p>
            </div>
            
            <div className="mt-8 flex justify-between w-full max-w-md text-sm text-gray-600">
              <div className="text-center">
                <div className="border-t border-gray-400 pt-1">
                  <p>{certificateData.instructorName}</p>
                  <p>Instructor</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 pt-1">
                  <p>{certificateData.organizationName}</p>
                  <p>Organization</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CertificateGenerator;
