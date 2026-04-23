import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Store, Star, Zap, TrendingUp, Briefcase, Users } from 'lucide-react';

export const ModuleMarketplacePanel: React.FC = () => {
  // Mock marketplace data
  const featuredModules = [
    {
      name: 'Advanced CRM Pro',
      description: 'Enhanced customer relationship management',
      price: '$49/month',
      rating: 4.8,
      category: 'Sales',
      icon: Users,
      popular: true,
      trial: true
    },
    {
      name: 'AI Business Intelligence',
      description: 'Automated insights and forecasting',
      price: '$99/month',
      rating: 4.9,
      category: 'Analytics',
      icon: TrendingUp,
      popular: false,
      trial: true
    },
    {
      name: 'Project Management Suite',
      description: 'Complete project lifecycle management',
      price: '$39/month',
      rating: 4.7,
      category: 'Productivity',
      icon: Briefcase,
      popular: false,
      trial: false
    }
  ];

  const categories = [
    { name: 'Sales & CRM', count: 12 },
    { name: 'Finance', count: 8 },
    { name: 'HR & Payroll', count: 6 },
    { name: 'Analytics', count: 10 },
    { name: 'Productivity', count: 15 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Store className="h-5 w-5 text-primary" />
          Module Marketplace
          <Badge variant="secondary" className="ml-auto">
            <Zap className="h-3 w-3 mr-1" />
            New
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Featured Modules */}
        <div className="space-y-3">
          <h4 className="font-medium">Featured Modules</h4>
          <div className="space-y-3">
            {featuredModules.map((module, index) => (
              <div key={index} className="p-4 rounded-lg border bg-card">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <module.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm">{module.name}</h3>
                          {module.popular && (
                            <Badge variant="secondary" className="text-xs">
                              Popular
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">{module.description}</p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            {module.rating}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {module.category}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">{module.price}</p>
                        {module.trial && (
                          <p className="text-xs text-green-600">Free trial</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {module.trial && (
                        <Button size="sm" variant="outline">
                          Start Trial
                        </Button>
                      )}
                      <Button size="sm">
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <h4 className="font-medium">Browse by Category</h4>
          <div className="grid grid-cols-1 gap-2">
            {categories.map((category, index) => (
              <button
                key={index}
                className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <span className="text-sm font-medium">{category.name}</span>
                <Badge variant="outline" className="text-xs">
                  {category.count} modules
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Browse All */}
        <Button className="w-full" variant="outline">
          <Store className="h-4 w-4 mr-2" />
          Browse All Modules
        </Button>
      </CardContent>
    </Card>
  );
};