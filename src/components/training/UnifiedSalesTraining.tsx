import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, PlayCircle, BookOpen, Users, Target, BarChart3 } from 'lucide-react';

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  completed: boolean;
  topics: string[];
}

export const UnifiedSalesTraining: React.FC = () => {
  const [activeModule, setActiveModule] = useState<string>('overview');
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());

  const trainingModules: TrainingModule[] = [
    {
      id: 'overview',
      title: 'Unified Sales System Overview',
      description: 'Introduction to the consolidated sales and CRM platform',
      duration: '15 min',
      difficulty: 'beginner',
      completed: false,
      topics: ['System Architecture', 'Key Components', 'Navigation']
    },
    {
      id: 'customer-management',
      title: 'Customer Management',
      description: 'Managing customers in the unified system',
      duration: '25 min',
      difficulty: 'beginner',
      completed: false,
      topics: ['Customer Profiles', 'Contact Management', 'Data Integration']
    },
    {
      id: 'pipeline-management',
      title: 'Sales Pipeline Management',
      description: 'Working with sales pipelines and deal tracking',
      duration: '30 min',
      difficulty: 'intermediate',
      completed: false,
      topics: ['Pipeline Stages', 'Deal Progression', 'Forecasting']
    },
    {
      id: 'lead-scoring',
      title: 'Lead Scoring & Qualification',
      description: 'Understanding automated lead qualification',
      duration: '20 min',
      difficulty: 'intermediate',
      completed: false,
      topics: ['Scoring Algorithms', 'Qualification Criteria', 'Lead Routing']
    },
    {
      id: 'analytics',
      title: 'Sales Analytics & Reporting',
      description: 'Leveraging analytics for sales insights',
      duration: '35 min',
      difficulty: 'advanced',
      completed: false,
      topics: ['Dashboard Usage', 'Report Generation', 'Performance Metrics']
    }
  ];

  const markModuleComplete = (moduleId: string) => {
    setCompletedModules(prev => new Set([...prev, moduleId]));
  };

  const completionPercentage = (completedModules.size / trainingModules.length) * 100;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Unified Sales System Training</h1>
        <p className="text-muted-foreground mb-4">
          Learn to use the consolidated sales and CRM platform effectively
        </p>
        <div className="flex items-center gap-4">
          <Progress value={completionPercentage} className="flex-1 max-w-md" />
          <span className="text-sm text-muted-foreground">
            {completedModules.size} of {trainingModules.length} modules completed
          </span>
        </div>
      </div>

      <Tabs value={activeModule} onValueChange={setActiveModule}>
        <TabsList className="grid w-full grid-cols-5">
          {trainingModules.map((module) => (
            <TabsTrigger key={module.id} value={module.id} className="text-xs">
              {completedModules.has(module.id) ? (
                <CheckCircle className="h-4 w-4 mr-1" />
              ) : (
                <PlayCircle className="h-4 w-4 mr-1" />
              )}
              {module.title.split(' ')[0]}
            </TabsTrigger>
          ))}
        </TabsList>

        {trainingModules.map((module) => (
          <TabsContent key={module.id} value={module.id}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    {module.title}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={module.difficulty === 'beginner' ? 'secondary' : 
                                  module.difficulty === 'intermediate' ? 'default' : 'destructive'}>
                      {module.difficulty}
                    </Badge>
                    <Badge variant="outline">{module.duration}</Badge>
                  </div>
                </div>
                <p className="text-muted-foreground">{module.description}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Topics Covered:</h3>
                  <div className="flex flex-wrap gap-2">
                    {module.topics.map((topic) => (
                      <Badge key={topic} variant="outline">{topic}</Badge>
                    ))}
                  </div>
                </div>

                {module.id === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Users className="h-4 w-4" />
                            <h4 className="font-semibold">Customer Management</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Centralized customer profiles with contact management and interaction history.
                          </p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Target className="h-4 w-4" />
                            <h4 className="font-semibold">Pipeline Management</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Visual pipeline tracking with automated stage progression and forecasting.
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}

                {module.id === 'analytics' && (
                  <div className="space-y-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <BarChart3 className="h-4 w-4" />
                          <h4 className="font-semibold">Key Metrics</h4>
                        </div>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• Conversion rates by stage</li>
                          <li>• Average deal size and cycle time</li>
                          <li>• Lead source performance</li>
                          <li>• Team performance metrics</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t">
                  <Button variant="outline" size="sm">
                    Previous Module
                  </Button>
                  <Button 
                    onClick={() => markModuleComplete(module.id)}
                    disabled={completedModules.has(module.id)}
                  >
                    {completedModules.has(module.id) ? 'Completed' : 'Mark Complete'}
                  </Button>
                  <Button variant="outline" size="sm">
                    Next Module
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};