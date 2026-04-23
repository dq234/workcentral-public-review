
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Download, Mail, Calendar, FileText } from 'lucide-react';

const BusinessGuideDownload: React.FC = () => {
  const [purchaseReference, setPurchaseReference] = useState<string>('');
  const [purchasedProduct, setPurchasedProduct] = useState<string>('');

  useEffect(() => {
    const reference = localStorage.getItem('purchaseReference');
    const product = localStorage.getItem('purchasedProduct');
    
    if (reference && product) {
      setPurchaseReference(reference);
      setPurchasedProduct(product);
    }
  }, []);

  const downloadGuide = () => {
    // In a real implementation, this would download the actual PDF
    // For now, we'll create a placeholder action
    const link = document.createElement('a');
    link.href = '/business-guide-nigeria-workcentral.pdf'; // This would be the actual PDF file
    link.download = 'Complete-Business-Guide-Nigeria-Workcentral.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadTemplates = () => {
    // Download business templates
    const link = document.createElement('a');
    link.href = '/business-templates-nigeria.zip'; // This would be the actual templates zip
    link.download = 'Business-Templates-Nigeria.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Payment Successful! 🎉</h1>
          <p className="text-xl text-gray-600 mb-2">
            Thank you for purchasing {purchasedProduct === 'guide' ? 'The Complete Business Guide' : 
            purchasedProduct === 'masterclass' ? 'Quarterly Masterclass Subscription' : 
            'The Complete Business Package'}
          </p>
          <p className="text-sm text-gray-500">
            Transaction Reference: {purchaseReference}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Download Section */}
          {(purchasedProduct === 'guide' || purchasedProduct === 'bundle') && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Your Business Guide
                </CardTitle>
                <CardDescription>
                  Download your complete 200+ page business guide now
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={downloadGuide}
                  className="w-full"
                  size="lg"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Business Guide (PDF)
                </Button>
                
                <Button 
                  onClick={downloadTemplates}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Business Templates
                </Button>
                
                <div className="text-xs text-gray-500 text-center">
                  Files will be available for download for 30 days
                </div>
              </CardContent>
            </Card>
          )}

          {/* Masterclass Access */}
          {(purchasedProduct === 'masterclass' || purchasedProduct === 'bundle') && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Masterclass Access
                </CardTitle>
                <CardDescription>
                  Your quarterly masterclass subscription is now active
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Next Session</h3>
                  <p className="text-blue-800">March 15, 2024 - 2:00 PM WAT</p>
                  <p className="text-sm text-blue-700">
                    "Scaling Your Business: From Startup to Market Leader"
                  </p>
                </div>
                
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  Add to Calendar
                </Button>
                
                <div className="text-xs text-gray-500 text-center">
                  Session details will be sent to your email 24 hours before
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* What's Next */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              What's Next?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-blue-600">1</span>
                </div>
                <h3 className="font-semibold mb-2">Check Your Email</h3>
                <p className="text-sm text-gray-600">
                  We've sent you a confirmation email with additional resources and your purchase receipt.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-blue-600">2</span>
                </div>
                <h3 className="font-semibold mb-2">Join Our Community</h3>
                <p className="text-sm text-gray-600">
                  Connect with other entrepreneurs in our exclusive WhatsApp group for ongoing support.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-blue-600">3</span>
                </div>
                <h3 className="font-semibold mb-2">Get Support</h3>
                <p className="text-sm text-gray-600">
                  Need help? Our business consultants are available for questions about implementing the guide.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Support Information */}
        <div className="text-center mt-8">
          <h3 className="text-lg font-semibold mb-4">Need Help or Have Questions?</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="outline">
              <Mail className="h-4 w-4 mr-2" />
              Email Support
            </Button>
            <Button variant="outline">
              WhatsApp Support
            </Button>
            <Button variant="outline">
              Schedule Consultation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessGuideDownload;
