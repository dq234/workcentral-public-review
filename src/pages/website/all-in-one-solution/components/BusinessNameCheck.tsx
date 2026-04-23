
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Search, RefreshCw, Facebook, Twitter, Instagram, Check, X } from 'lucide-react';
import { checkBusinessName } from '@/pages/app/services/business-setup/services/businessNameService';
import { Separator } from '@/components/ui/separator';

interface BusinessNameCheckProps {
  onHasBusiness: (has: boolean) => void;
  onBusinessNameValidated: (name: string) => void;
}

export const BusinessNameCheck: React.FC<BusinessNameCheckProps> = ({ 
  onHasBusiness, 
  onBusinessNameValidated 
}) => {
  const [businessOption, setBusinessOption] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [nameCheckResult, setNameCheckResult] = useState<{
    isAvailable: boolean;
    message?: string;
    similarNames?: string[];
  } | null>(null);
  const [socialAvailability, setSocialAvailability] = useState<Record<string, boolean | null>>({
    facebook: null,
    twitter: null,
    instagram: null
  });

  const handleBusinessOptionChange = (option: string) => {
    setBusinessOption(option);
    onHasBusiness(option === 'has-business');
  };

  const handleCheckBusinessName = async () => {
    if (!businessName.trim()) return;
    
    setIsChecking(true);
    setNameCheckResult(null);
    setSocialAvailability({
      facebook: null,
      twitter: null,
      instagram: null
    });
    
    try {
      // Check business name availability with CAC
      const result = await checkBusinessName(businessName);
      setNameCheckResult(result);
      
      // If business name is available, check social media handle availability
      if (result.isAvailable) {
        // Simulate API calls to social media platforms
        await simulateCheckSocialMedia(businessName);
      }
    } catch (error) {
      console.error("Error checking business name:", error);
      setNameCheckResult({
        isAvailable: false,
        message: "An error occurred while checking the business name. Please try again."
      });
    } finally {
      setIsChecking(false);
    }
  };

  const simulateCheckSocialMedia = async (name: string) => {
    // This would be replaced with actual API calls to check social media handle availability
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate random availability
    const cleanName = name.toLowerCase().replace(/\s+/g, '');
    setSocialAvailability({
      facebook: Math.random() > 0.3,
      twitter: Math.random() > 0.5,
      instagram: Math.random() > 0.4
    });
  };

  const handleContinue = () => {
    if (nameCheckResult?.isAvailable) {
      onBusinessNameValidated(businessName);
    }
  };

  const socialIcons = {
    facebook: <Facebook className="h-5 w-5" />,
    twitter: <Twitter className="h-5 w-5" />,
    instagram: <Instagram className="h-5 w-5" />
  };

  return (
    <div className="max-w-3xl mx-auto">
      {!businessOption ? (
        <Card>
          <CardHeader>
            <CardTitle>Do you already have a registered business?</CardTitle>
            <CardDescription>
              Let us know if you already have a registered business or need to set one up.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center gap-4">
            <Button size="lg" onClick={() => handleBusinessOptionChange('has-business')}>
              Yes, I have a business
            </Button>
            <Button size="lg" variant="outline" onClick={() => handleBusinessOptionChange('needs-business')}>
              No, I need to register
            </Button>
          </CardFooter>
        </Card>
      ) : businessOption === 'has-business' ? (
        <Card>
          <CardHeader>
            <CardTitle>Enter your business details</CardTitle>
            <CardDescription>
              Since you already have a registered business, please provide your business details to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="business-name" className="block text-sm font-medium mb-1">
                Business Name
              </label>
              <Input 
                id="business-name" 
                placeholder="Enter your registered business name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="business-reg" className="block text-sm font-medium mb-1">
                Registration Number (Optional)
              </label>
              <Input 
                id="business-reg" 
                placeholder="RC123456 or BN123456"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => onBusinessNameValidated(businessName)}
            >
              Continue
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Check Business Name Availability</CardTitle>
              <CardDescription>
                Enter your preferred business name to check its availability for registration.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Horizon Technologies Ltd"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="flex-1"
                  disabled={isChecking}
                />
                <Button 
                  onClick={handleCheckBusinessName}
                  disabled={isChecking || !businessName.trim()}
                >
                  {isChecking ? (
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  Check
                </Button>
              </div>
            </CardContent>
          </Card>

          {nameCheckResult && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Name Check Results</CardTitle>
                  {nameCheckResult.isAvailable ? (
                    <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center">
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Available
                    </div>
                  ) : (
                    <div className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm flex items-center">
                      <X className="h-4 w-4 mr-1" />
                      Unavailable
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant={nameCheckResult.isAvailable ? "default" : "destructive"}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="ml-2">
                    {nameCheckResult.isAvailable 
                      ? "Good news!" 
                      : "Business name unavailable"}
                  </AlertTitle>
                  <AlertDescription className="ml-2">
                    {nameCheckResult.message}
                  </AlertDescription>
                </Alert>

                {nameCheckResult.similarNames && nameCheckResult.similarNames.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Similar registered names:</h4>
                    <ul className="space-y-1">
                      {nameCheckResult.similarNames.map((name, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground">
                          • {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {nameCheckResult.isAvailable && Object.values(socialAvailability).some(val => val !== null) && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Social Media Handle Availability:</h4>
                    <div className="space-y-2">
                      {Object.entries(socialAvailability).map(([platform, isAvailable]) => (
                        isAvailable !== null && (
                          <div key={platform} className="flex items-center gap-2">
                            {socialIcons[platform as keyof typeof socialIcons]}
                            <span className="text-sm">{platform.charAt(0).toUpperCase() + platform.slice(1)}:</span>
                            {isAvailable ? (
                              <span className="text-green-600 text-sm flex items-center">
                                <Check className="h-4 w-4 mr-1" /> Available
                              </span>
                            ) : (
                              <span className="text-red-500 text-sm flex items-center">
                                <X className="h-4 w-4 mr-1" /> Unavailable
                              </span>
                            )}
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
              {nameCheckResult.isAvailable && (
                <CardFooter>
                  <Button className="w-full" onClick={handleContinue}>
                    Reserve This Name & Continue
                  </Button>
                </CardFooter>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
