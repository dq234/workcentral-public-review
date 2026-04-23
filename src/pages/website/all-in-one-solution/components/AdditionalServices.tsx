
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Users, GraduationCap, CheckCircle2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface AdditionalServicesProps {
  onSelect: (services: any) => void;
}

export const AdditionalServices: React.FC<AdditionalServicesProps> = ({ onSelect }) => {
  const [selectedServices, setSelectedServices] = useState({
    recruitment: false,
    training: false
  });
  
  const [recruitmentPlan, setRecruitmentPlan] = useState('standard');
  const [trainingPlan, setTrainingPlan] = useState('basic');
  
  const handleToggleService = (service: keyof typeof selectedServices) => {
    setSelectedServices(prev => ({
      ...prev,
      [service]: !prev[service]
    }));
  };
  
  const handleContinue = () => {
    onSelect({
      recruitment: selectedServices.recruitment ? recruitmentPlan : false,
      training: selectedServices.training ? trainingPlan : false
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Additional Business Services</CardTitle>
          <CardDescription>
            Enhance your business with our professional recruitment and training services
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <Label htmlFor="recruitment-service" className="text-lg font-medium">
                  Recruitment Services
                </Label>
              </div>
              <Switch 
                id="recruitment-service" 
                checked={selectedServices.recruitment}
                onCheckedChange={() => handleToggleService('recruitment')}
              />
            </div>
            
            {selectedServices.recruitment && (
              <div className="pl-7">
                <RadioGroup 
                  value={recruitmentPlan} 
                  onValueChange={setRecruitmentPlan}
                  className="space-y-4 mt-2"
                >
                  <div className={`border rounded-lg p-4 ${recruitmentPlan === 'basic' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="basic" id="recruitment-basic" className="mt-1" />
                      <div>
                        <Label htmlFor="recruitment-basic" className="font-medium">Basic Recruitment</Label>
                        <p className="text-sm text-muted-foreground">Job posting and candidate sourcing services</p>
                        <div className="mt-2">
                          <span className="font-bold">₦50,000</span>
                          <span className="text-sm text-muted-foreground"> per position</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Job listing on our portal
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            CV screening and shortlisting
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Top candidate recommendations
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`border rounded-lg p-4 ${recruitmentPlan === 'standard' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="standard" id="recruitment-standard" className="mt-1" />
                      <div>
                        <div className="flex items-center">
                          <Label htmlFor="recruitment-standard" className="font-medium">Standard Recruitment</Label>
                          <span className="ml-2 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">Popular</span>
                        </div>
                        <p className="text-sm text-muted-foreground">Comprehensive recruitment and pre-screening</p>
                        <div className="mt-2">
                          <span className="font-bold">₦100,000</span>
                          <span className="text-sm text-muted-foreground"> per position</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            All Basic features
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Initial candidate interviews
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Skills assessment
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Background checks
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`border rounded-lg p-4 ${recruitmentPlan === 'executive' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="executive" id="recruitment-executive" className="mt-1" />
                      <div>
                        <Label htmlFor="recruitment-executive" className="font-medium">Executive Search</Label>
                        <p className="text-sm text-muted-foreground">Premium headhunting for executive positions</p>
                        <div className="mt-2">
                          <span className="font-bold">₦200,000</span>
                          <span className="text-sm text-muted-foreground"> per position</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            All Standard features
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Executive headhunting
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Comprehensive assessment center
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Personality profiling
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            3-month placement guarantee
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            )}
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <Label htmlFor="training-service" className="text-lg font-medium">
                  Training & Development
                </Label>
              </div>
              <Switch 
                id="training-service" 
                checked={selectedServices.training}
                onCheckedChange={() => handleToggleService('training')}
              />
            </div>
            
            {selectedServices.training && (
              <div className="pl-7">
                <RadioGroup 
                  value={trainingPlan} 
                  onValueChange={setTrainingPlan}
                  className="space-y-4 mt-2"
                >
                  <div className={`border rounded-lg p-4 ${trainingPlan === 'basic' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="basic" id="training-basic" className="mt-1" />
                      <div>
                        <Label htmlFor="training-basic" className="font-medium">Basic Training Package</Label>
                        <p className="text-sm text-muted-foreground">Essential business skills training</p>
                        <div className="mt-2">
                          <span className="font-bold">₦75,000</span>
                          <span className="text-sm text-muted-foreground"> per month</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Access to online courses
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Monthly webinars
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Learning materials
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`border rounded-lg p-4 ${trainingPlan === 'professional' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="professional" id="training-professional" className="mt-1" />
                      <div>
                        <div className="flex items-center">
                          <Label htmlFor="training-professional" className="font-medium">Professional Development</Label>
                          <span className="ml-2 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">Recommended</span>
                        </div>
                        <p className="text-sm text-muted-foreground">Comprehensive professional skills program</p>
                        <div className="mt-2">
                          <span className="font-bold">₦150,000</span>
                          <span className="text-sm text-muted-foreground"> per month</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            All Basic features
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            In-person workshops
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            One-on-one coaching
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Team training sessions
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`border rounded-lg p-4 ${trainingPlan === 'executive' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-start gap-2">
                      <RadioGroupItem value="executive" id="training-executive" className="mt-1" />
                      <div>
                        <Label htmlFor="training-executive" className="font-medium">Executive Development</Label>
                        <p className="text-sm text-muted-foreground">Advanced leadership and management training</p>
                        <div className="mt-2">
                          <span className="font-bold">₦250,000</span>
                          <span className="text-sm text-muted-foreground"> per month</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-sm">
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            All Professional features
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Executive coaching
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Industry-specific training
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Leadership retreats
                          </li>
                          <li className="flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-primary mr-2 shrink-0 mt-0.5" />
                            Custom curriculum development
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            onClick={handleContinue}
          >
            {selectedServices.recruitment || selectedServices.training 
              ? 'Continue With Selected Services' 
              : 'Skip Additional Services'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
