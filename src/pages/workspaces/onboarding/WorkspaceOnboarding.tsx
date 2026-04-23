
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Building, Users, Settings, Check } from 'lucide-react';

const WorkspaceOnboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [workspaceData, setWorkspaceData] = useState({
    name: '',
    description: '',
    industry: '',
    size: ''
  });

  const steps = [
    { id: 1, title: 'Workspace Details', icon: Building },
    { id: 2, title: 'Team Setup', icon: Users },
    { id: 3, title: 'Configuration', icon: Settings },
    { id: 4, title: 'Complete', icon: Check }
  ];

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to Bizavest</h1>
          <p className="text-gray-600">Let's set up your workspace in just a few steps</p>
        </div>

        <div className="mb-8">
          <Progress value={progress} className="mb-4" />
          <div className="flex justify-between">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`flex items-center gap-2 ${
                  step.id <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                <step.icon className="h-5 w-5" />
                <span className="text-sm font-medium hidden sm:inline">
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Step {currentStep}: {steps[currentStep - 1].title}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && "Tell us about your workspace"}
              {currentStep === 2 && "Set up your team"}
              {currentStep === 3 && "Configure your preferences"}
              {currentStep === 4 && "You're all set!"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentStep === 1 && (
              <>
                <Input
                  placeholder="Workspace Name"
                  value={workspaceData.name}
                  onChange={(e) => setWorkspaceData({...workspaceData, name: e.target.value})}
                />
                <Textarea
                  placeholder="Workspace Description"
                  value={workspaceData.description}
                  onChange={(e) => setWorkspaceData({...workspaceData, description: e.target.value})}
                />
                <Input
                  placeholder="Industry"
                  value={workspaceData.industry}
                  onChange={(e) => setWorkspaceData({...workspaceData, industry: e.target.value})}
                />
              </>
            )}

            {currentStep === 2 && (
              <div className="text-center py-8">
                <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Invite Team Members</h3>
                <p className="text-gray-600 mb-4">You can invite team members after setup</p>
              </div>
            )}

            {currentStep === 3 && (
              <div className="text-center py-8">
                <Settings className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Configure Settings</h3>
                <p className="text-gray-600 mb-4">Default settings will be applied for now</p>
              </div>
            )}

            {currentStep === 4 && (
              <div className="text-center py-8">
                <Check className="h-16 w-16 mx-auto mb-4 text-green-500" />
                <h3 className="text-lg font-medium mb-2">Workspace Created!</h3>
                <p className="text-gray-600 mb-4">Your workspace is ready to use</p>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                disabled={currentStep === steps.length}
              >
                {currentStep === steps.length ? 'Get Started' : 'Next'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WorkspaceOnboarding;
