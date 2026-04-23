import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { 
  Rocket, 
  Users, 
  Building, 
  Briefcase, 
  GraduationCap, 
  Heart,
  Code,
  Palette,
  ShoppingCart,
  TrendingUp,
  Star,
  Clock
} from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";

interface WorkspaceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'business' | 'tech' | 'creative' | 'education' | 'nonprofit';
  icon: React.ReactNode;
  features: string[];
  modules: string[];
  setup_time: string;
  popularity: number;
  preview_image?: string;
}

const templates: WorkspaceTemplate[] = [
  {
    id: 'startup-accelerator',
    name: 'Startup Accelerator',
    description: 'Perfect for fast-growing startups with focus on product development and fundraising',
    category: 'business',
    icon: <Rocket className="h-5 w-5" />,
    features: ['Product roadmap', 'Investor relations', 'Team scaling', 'Metrics tracking'],
    modules: ['tasks', 'analytics', 'documents', 'crm'],
    setup_time: '5 minutes',
    popularity: 95
  },
  {
    id: 'software-team',
    name: 'Software Development Team',
    description: 'Optimized for development teams with agile workflows and code collaboration',
    category: 'tech',
    icon: <Code className="h-5 w-5" />,
    features: ['Sprint planning', 'Code reviews', 'Bug tracking', 'Release management'],
    modules: ['tasks', 'documents', 'integrations'],
    setup_time: '7 minutes',
    popularity: 92
  },
  {
    id: 'creative-agency',
    name: 'Creative Agency',
    description: 'Designed for creative teams with project portfolios and client management',
    category: 'creative',
    icon: <Palette className="h-5 w-5" />,
    features: ['Portfolio showcase', 'Client feedback', 'Creative briefs', 'Asset management'],
    modules: ['documents', 'crm', 'marketplace'],
    setup_time: '6 minutes',
    popularity: 88
  },
  {
    id: 'enterprise-team',
    name: 'Enterprise Team',
    description: 'Large-scale enterprise setup with advanced security and compliance',
    category: 'business',
    icon: <Building className="h-5 w-5" />,
    features: ['Advanced security', 'Compliance tracking', 'Department management', 'Audit logs'],
    modules: ['tasks', 'documents', 'analytics', 'helpdesk'],
    setup_time: '10 minutes',
    popularity: 84
  },
  {
    id: 'consulting-firm',
    name: 'Consulting Firm',
    description: 'Professional services workspace with client project management',
    category: 'business',
    icon: <Briefcase className="h-5 w-5" />,
    features: ['Client portals', 'Time tracking', 'Proposal management', 'Knowledge base'],
    modules: ['crm', 'documents', 'analytics'],
    setup_time: '8 minutes',
    popularity: 79
  },
  {
    id: 'ecommerce-team',
    name: 'E-commerce Team',
    description: 'Retail and e-commerce focused with inventory and sales management',
    category: 'business',
    icon: <ShoppingCart className="h-5 w-5" />,
    features: ['Inventory tracking', 'Sales analytics', 'Customer support', 'Marketing campaigns'],
    modules: ['analytics', 'crm', 'helpdesk'],
    setup_time: '6 minutes',
    popularity: 86
  },
  {
    id: 'educational-institution',
    name: 'Educational Institution',
    description: 'Academic workspace for schools and training organizations',
    category: 'education',
    icon: <GraduationCap className="h-5 w-5" />,
    features: ['Course management', 'Student tracking', 'Assessment tools', 'Parent communication'],
    modules: ['documents', 'analytics', 'helpdesk'],
    setup_time: '9 minutes',
    popularity: 73
  },
  {
    id: 'nonprofit-organization',
    name: 'Nonprofit Organization',
    description: 'Mission-driven workspace with volunteer and donor management',
    category: 'nonprofit',
    icon: <Heart className="h-5 w-5" />,
    features: ['Volunteer coordination', 'Donation tracking', 'Event management', 'Impact reporting'],
    modules: ['crm', 'analytics', 'documents'],
    setup_time: '7 minutes',
    popularity: 67
  }
];

export const WorkspaceTemplates = () => {
  const { createWorkspace } = useWorkspace();
  const [selectedTemplate, setSelectedTemplate] = useState<WorkspaceTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: 'All Templates', count: templates.length },
    { id: 'business', name: 'Business', count: templates.filter(t => t.category === 'business').length },
    { id: 'tech', name: 'Technology', count: templates.filter(t => t.category === 'tech').length },
    { id: 'creative', name: 'Creative', count: templates.filter(t => t.category === 'creative').length },
    { id: 'education', name: 'Education', count: templates.filter(t => t.category === 'education').length },
    { id: 'nonprofit', name: 'Nonprofit', count: templates.filter(t => t.category === 'nonprofit').length },
  ];

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  const createFromTemplate = async (template: WorkspaceTemplate, workspaceName: string) => {
    setIsCreating(true);
    try {
      await createWorkspace.mutateAsync({
        name: workspaceName,
        description: `${template.description} - Created from ${template.name} template`
      });
      
      toast.success(`Workspace created from ${template.name} template!`);
      setSelectedTemplate(null);
    } catch (error) {
      console.error("Error creating workspace from template:", error);
      toast.error("Failed to create workspace from template");
    } finally {
      setIsCreating(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'business': return <Briefcase className="h-4 w-4" />;
      case 'tech': return <Code className="h-4 w-4" />;
      case 'creative': return <Palette className="h-4 w-4" />;
      case 'education': return <GraduationCap className="h-4 w-4" />;
      case 'nonprofit': return <Heart className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Workspace Templates
          </CardTitle>
          <CardDescription>
            Get started quickly with pre-configured workspace templates tailored to your industry
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id} className="flex items-center gap-2 text-xs">
              {getCategoryIcon(category.id)}
              <span className="hidden sm:inline">{category.name}</span>
              <Badge variant="secondary" className="text-xs">
                {category.count}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates
            .sort((a, b) => b.popularity - a.popularity)
            .map((template) => (
            <Card key={template.id} className="relative hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {template.icon}
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-muted-foreground">{template.popularity}%</span>
                  </div>
                </div>
                <Badge variant="outline" className="w-fit capitalize">
                  {template.category}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-3 w-3" />
                    <span>Setup time: {template.setup_time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="h-3 w-3" />
                    <span>Popularity: {template.popularity}%</span>
                    <Progress value={template.popularity} className="h-1 flex-1" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Key Features:</h4>
                  <div className="flex flex-wrap gap-1">
                    {template.features.slice(0, 3).map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {template.features.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.features.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        Preview
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          {template.icon}
                          {template.name} Template
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-muted-foreground">{template.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">Features Included:</h4>
                            <div className="space-y-1">
                              {template.features.map((feature) => (
                                <div key={feature} className="flex items-center gap-2 text-sm">
                                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full" />
                                  {feature}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Modules Enabled:</h4>
                            <div className="space-y-1">
                              {template.modules.map((module) => (
                                <Badge key={module} variant="outline" className="mr-1 mb-1">
                                  {module}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <Button 
                          onClick={() => {
                            const workspaceName = prompt(`Enter name for your new ${template.name} workspace:`);
                            if (workspaceName) {
                              createFromTemplate(template, workspaceName);
                            }
                          }}
                          disabled={isCreating}
                          className="w-full"
                        >
                          {isCreating ? "Creating..." : "Use This Template"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => {
                      const workspaceName = prompt(`Enter name for your new ${template.name} workspace:`);
                      if (workspaceName) {
                        createFromTemplate(template, workspaceName);
                      }
                    }}
                    disabled={isCreating}
                  >
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Tabs>
    </div>
  );
};