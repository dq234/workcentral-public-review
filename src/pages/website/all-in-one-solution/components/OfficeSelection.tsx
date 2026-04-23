import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building, MapPin, Check, Clock } from 'lucide-react';

interface OfficeSelectionProps {
  onSelect: (office: any) => void;
}

export const OfficeSelection: React.FC<OfficeSelectionProps> = ({ onSelect }) => {
  const [selectedOfficeType, setSelectedOfficeType] = useState('virtual');
  const [selectedOffice, setSelectedOffice] = useState<any>(null);
  
  const virtualOffices = [
    {
      id: 'vo-standard',
      name: 'Standard Virtual Office',
      location: 'Lagos - Victoria Island',
      price: 50000,
      duration: 'Quarterly',
      features: [
        'Professional business address',
        'Mail handling & forwarding',
        'Receptionist services',
        'Use of address on business cards',
        '2 free meeting room hours per month'
      ]
    },
    {
      id: 'vo-premium',
      name: 'Premium Virtual Office',
      location: 'Lagos - Ikoyi',
      price: 75000,
      duration: 'Quarterly',
      features: [
        'Premium business address',
        'Mail handling & forwarding',
        'Dedicated phone number',
        'Call answering & forwarding',
        '5 free meeting room hours per month',
        'Access to business lounge',
      ]
    },
    {
      id: 'vo-executive',
      name: 'Executive Virtual Office',
      location: 'Abuja - Central Business District',
      price: 90000,
      duration: 'Quarterly',
      features: [
        'Prestigious address',
        'Premium mail handling services',
        'Dedicated phone line with personalized greeting',
        'Call screening & forwarding',
        '10 free meeting room hours per month',
        'Unlimited business lounge access',
        'Complimentary refreshments'
      ]
    }
  ];
  
  const physicalOffices = [
    {
      id: 'po-desk',
      name: 'Dedicated Desk',
      location: 'Lagos - Victoria Island',
      price: 120000,
      duration: 'Monthly',
      features: [
        'Personal desk in shared space',
        'High-speed internet',
        '24/7 access',
        'Use of meeting rooms (10hr/month)',
        'Business address services',
        'Free refreshments'
      ]
    },
    {
      id: 'po-small',
      name: 'Small Private Office (1-3 People)',
      location: 'Lagos - Victoria Island',
      price: 250000,
      duration: 'Monthly',
      features: [
        'Enclosed private office',
        'Furnishings included',
        'High-speed internet',
        '24/7 access',
        'Use of meeting rooms (15hr/month)',
        'Business address services',
        'Free refreshments',
        'Dedicated phone line'
      ]
    },
    {
      id: 'po-medium',
      name: 'Medium Private Office (4-6 People)',
      location: 'Lagos - Ikoyi',
      price: 450000,
      duration: 'Monthly',
      features: [
        'Enclosed private office',
        'Furnishings included',
        'High-speed internet',
        '24/7 access',
        'Use of meeting rooms (25hr/month)',
        'Business address services',
        'Free refreshments & coffee',
        'Dedicated phone line',
        'Daily cleaning services'
      ]
    }
  ];

  const handleSelectOffice = (office: any) => {
    setSelectedOffice(office);
  };

  const handleContinue = () => {
    if (selectedOffice) {
      onSelect({
        ...selectedOffice,
        type: selectedOfficeType
      });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Choose Your Office Solution</CardTitle>
          <CardDescription>
            Select the type of office space that best fits your business needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="virtual" value={selectedOfficeType} onValueChange={setSelectedOfficeType}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="virtual" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                Virtual Office
              </TabsTrigger>
              <TabsTrigger value="physical" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                Physical Office
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="virtual" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {virtualOffices.map((office) => (
                  <Card 
                    key={office.id} 
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedOffice?.id === office.id ? 'border-primary ring-1 ring-primary' : ''
                    }`}
                    onClick={() => handleSelectOffice(office)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{office.name}</CardTitle>
                        {selectedOffice?.id === office.id && (
                          <div className="bg-primary text-primary-foreground rounded-full p-1">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3 mr-1" />
                        {office.location}
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="mb-3">
                        <div className="text-2xl font-bold">₦{office.price.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {office.duration}
                        </div>
                      </div>
                      <div className="text-sm">
                        <ul className="space-y-1">
                          {office.features.slice(0, 4).map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <Check className="h-4 w-4 text-primary mr-1 shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                          {office.features.length > 4 && (
                            <li className="text-muted-foreground">
                              +{office.features.length - 4} more features
                            </li>
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="physical" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {physicalOffices.map((office) => (
                  <Card 
                    key={office.id} 
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedOffice?.id === office.id ? 'border-primary ring-1 ring-primary' : ''
                    }`}
                    onClick={() => handleSelectOffice(office)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{office.name}</CardTitle>
                        {selectedOffice?.id === office.id && (
                          <div className="bg-primary text-primary-foreground rounded-full p-1">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3 mr-1" />
                        {office.location}
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="mb-3">
                        <div className="text-2xl font-bold">₦{office.price.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {office.duration}
                        </div>
                      </div>
                      <div className="text-sm">
                        <ul className="space-y-1">
                          {office.features.slice(0, 4).map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <Check className="h-4 w-4 text-primary mr-1 shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                          {office.features.length > 4 && (
                            <li className="text-muted-foreground">
                              +{office.features.length - 4} more features
                            </li>
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            disabled={!selectedOffice}
            onClick={handleContinue}
          >
            Continue
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
