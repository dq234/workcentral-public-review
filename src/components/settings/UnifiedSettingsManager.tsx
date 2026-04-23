import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  User, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Users, 
  HeadphonesIcon, 
  UserCheck, 
  Scale, 
  Megaphone, 
  Shield, 
  Plug, 
  CreditCard, 
  Palette,
  Search,
  Save,
  RotateCcw,
  Download,
  Upload
} from 'lucide-react';

import { PersonalSettings } from './categories/PersonalSettings';
import { WorkspaceSettings } from './categories/WorkspaceSettings';
import { FinanceSettings } from './categories/FinanceSettings';
import { SalesSettings } from './categories/SalesSettings';
import { CRMSettings } from './categories/CRMSettings';
import { SupportSettings } from './categories/SupportSettings';
import { HRSettings } from './categories/HRSettings';
import { LegalSettings } from './categories/LegalSettings';
import { MarketingSettings } from './categories/MarketingSettings';
import { SecuritySettings } from './categories/SecuritySettings';
import { IntegrationsSettings } from './categories/IntegrationsSettings';
import { BillingSettings } from './categories/BillingSettings';
import { BrandingSettings } from './categories/BrandingSettings';

export interface SettingsCategory {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  component: React.ComponentType<{ workspaceId?: string }>;
  scope: 'user' | 'workspace' | 'both';
}

const settingsCategories: SettingsCategory[] = [
  {
    id: 'personal',
    label: 'Personal',
    icon: User,
    description: 'Personal preferences and account settings',
    component: PersonalSettings,
    scope: 'user'
  },
  {
    id: 'workspace',
    label: 'Workspace',
    icon: Building2,
    description: 'Workspace-wide settings and configurations',
    component: WorkspaceSettings,
    scope: 'workspace'
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: DollarSign,
    description: 'Financial settings, invoicing, and payment configurations',
    component: FinanceSettings,
    scope: 'workspace'
  },
  {
    id: 'sales',
    label: 'Sales',
    icon: TrendingUp,
    description: 'Sales pipeline, quotas, and commission settings',
    component: SalesSettings,
    scope: 'workspace'
  },
  {
    id: 'crm',
    label: 'CRM',
    icon: Users,
    description: 'Customer relationship management settings',
    component: CRMSettings,
    scope: 'workspace'
  },
  {
    id: 'support',
    label: 'Support',
    icon: HeadphonesIcon,
    description: 'Customer support and ticket management settings',
    component: SupportSettings,
    scope: 'workspace'
  },
  {
    id: 'hr',
    label: 'HR',
    icon: UserCheck,
    description: 'Human resources and employee management settings',
    component: HRSettings,
    scope: 'workspace'
  },
  {
    id: 'legal',
    label: 'Legal',
    icon: Scale,
    description: 'Legal compliance and contract management settings',
    component: LegalSettings,
    scope: 'workspace'
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: Megaphone,
    description: 'Marketing campaigns and automation settings',
    component: MarketingSettings,
    scope: 'workspace'
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    description: 'Security policies and access control settings',
    component: SecuritySettings,
    scope: 'both'
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: Plug,
    description: 'Third-party integrations and API settings',
    component: IntegrationsSettings,
    scope: 'workspace'
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: CreditCard,
    description: 'Subscription and billing management',
    component: BillingSettings,
    scope: 'workspace'
  },
  {
    id: 'branding',
    label: 'Branding',
    icon: Palette,
    description: 'Brand colors, logos, and customization',
    component: BrandingSettings,
    scope: 'workspace'
  }
];

interface UnifiedSettingsManagerProps {
  workspaceId?: string;
  defaultCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export const UnifiedSettingsManager: React.FC<UnifiedSettingsManagerProps> = ({
  workspaceId,
  defaultCategory = 'personal',
  onCategoryChange
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(defaultCategory);

  // Filter categories based on search
  const filteredCategories = settingsCategories.filter(category =>
    category.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    onCategoryChange?.(category);
  };

  const currentCategory = settingsCategories.find(cat => cat.id === activeCategory);
  const CurrentCategoryComponent = currentCategory?.component;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your preferences and configurations
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {/* Search and Quick Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset All
              </Button>
              <Button size="sm">
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Categories</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {filteredCategories.map((category) => {
                  const Icon = category.icon;
                  const isActive = activeCategory === category.id;
                  
                  return (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50 ${
                        isActive ? 'bg-accent text-accent-foreground border-r-2 border-primary' : ''
                      }`}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{category.label}</span>
                          {category.scope === 'both' && (
                            <Badge variant="secondary" className="text-xs">
                              Mixed
                            </Badge>
                          )}
                          {category.scope === 'workspace' && (
                            <Badge variant="outline" className="text-xs">
                              Workspace
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {category.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                {currentCategory && <currentCategory.icon className="h-5 w-5 text-primary" />}
                <div>
                  <CardTitle>{currentCategory?.label} Settings</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {currentCategory?.description}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {CurrentCategoryComponent && (
                <CurrentCategoryComponent workspaceId={workspaceId} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};