import React, { useState } from 'react';
import { 
  Users, 
  Target, 
  DollarSign, 
  Calendar, 
  FileText, 
  Building2, 
  Home,
  ArrowLeft,
  Menu,
  X,
  CheckCircle,
  HelpCircle,
  Phone,
  MessageSquare
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar';
import { Card, CardContent } from '@/components/ui/card';

interface NavigationItem {
  title: string;
  url: string;
  icon: React.ComponentType<any>;
  description?: string;
}

const navigationItems: NavigationItem[] = [
  {
    title: 'Home',
    url: '/',
    icon: Home,
    description: 'Back to homepage'
  },
  {
    title: 'Services',
    url: '/services',
    icon: Building2,
    description: 'Our business services'
  },
  {
    title: 'Recruitment',
    url: '/recruitment',
    icon: Users,
    description: 'Recruitment services'
  },
  {
    title: 'Contact',
    url: '/contact',
    icon: Phone,
    description: 'Get in touch'
  },
  {
    title: 'Help & FAQ',
    url: '/faq',
    icon: HelpCircle,
    description: 'Need assistance?'
  }
];

const helpItems: NavigationItem[] = [
  {
    title: 'Live Chat',
    url: '/chat',
    icon: MessageSquare,
    description: 'Chat with support'
  },
  {
    title: 'Contact Us',
    url: '/contact',
    icon: Phone,
    description: 'Call or email us'
  },
  {
    title: 'FAQ',
    url: '/faq',
    icon: HelpCircle,
    description: 'Common questions'
  }
];

function RecruitmentSidebar() {
  const location = useLocation();
  const { state } = useSidebar();
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 p-2">
          <img 
            src="/assets/images/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png" 
            alt="WorkCentral"
            className="h-8 w-8 object-contain"
          />
          {state === "expanded" && (
            <div>
              <h2 className="font-semibold text-sm">WorkCentral</h2>
              <p className="text-xs text-muted-foreground">Recruitment Portal</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={isActive(item.url)}
                    tooltip={state === "collapsed" ? item.title : undefined}
                  >
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{item.title}</span>
                        {state === "expanded" && item.description && (
                          <span className="text-xs text-muted-foreground">{item.description}</span>
                        )}
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {helpItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    tooltip={state === "collapsed" ? item.title : undefined}
                  >
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{item.title}</span>
                        {state === "expanded" && item.description && (
                          <span className="text-xs text-muted-foreground">{item.description}</span>
                        )}
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {state === "expanded" && (
          <SidebarGroup>
            <SidebarGroupLabel>Quick Actions</SidebarGroupLabel>
            <SidebarGroupContent>
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-3">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Need Help?</h4>
                    <p className="text-xs text-muted-foreground">
                      Our recruitment specialists are ready to assist you
                    </p>
                    <Button size="sm" className="w-full" asChild>
                      <Link to="/contact">Schedule Call</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t">
        {state === "expanded" && (
          <div className="p-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span>Secure & Confidential</span>
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}

interface EnhancedRecruitmentLayoutProps {
  children: React.ReactNode;
}

export function EnhancedRecruitmentLayout({ children }: EnhancedRecruitmentLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <RecruitmentSidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top Navigation Bar */}
          <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
            <div className="flex h-14 items-center px-4 gap-4">
              <SidebarTrigger />
              
              <div className="flex items-center gap-2">
                <div className="h-6 w-px bg-border" />
                <nav className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/" className="flex items-center gap-2">
                      <ArrowLeft className="h-3 w-3" />
                      Back to Home
                    </Link>
                  </Button>
                </nav>
              </div>

              <div className="flex-1" />
              
              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/contact">Contact Support</Link>
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

export default EnhancedRecruitmentLayout;