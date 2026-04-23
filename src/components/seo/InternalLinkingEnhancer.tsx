
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ExternalLink } from 'lucide-react';

interface InternalLink {
  anchor: string;
  href: string;
  context: string;
  priority: 'high' | 'medium' | 'low';
  category: 'location' | 'service' | 'process' | 'related';
}

interface InternalLinkingEnhancerProps {
  currentPath: string;
  content?: string;
}

export const InternalLinkingEnhancer: React.FC<InternalLinkingEnhancerProps> = ({ 
  currentPath, 
  content 
}) => {
  
  // Strategic internal linking map for SEO
  const linkingStrategy: Record<string, InternalLink[]> = {
    '/virtual-office-lagos': [
      {
        anchor: 'company registration in Lagos',
        href: '/company-registration-nigeria',
        context: 'Need to register your company first?',
        priority: 'high',
        category: 'process'
      },
      {
        anchor: 'meeting rooms in Lagos',
        href: '/meeting-rooms-lagos',
        context: 'Complement your virtual office with physical meeting spaces',
        priority: 'medium',
        category: 'service'
      },
      {
        anchor: 'virtual office in Abuja',
        href: '/virtual-office-abuja',
        context: 'Also available in Nigeria\'s capital',
        priority: 'medium',
        category: 'location'
      },
      {
        anchor: 'business setup services',
        href: '/business-setup',
        context: 'Complete business setup beyond just virtual office',
        priority: 'high',
        category: 'service'
      }
    ],
    
    '/company-registration-nigeria': [
      {
        anchor: 'virtual office Lagos',
        href: '/virtual-office-lagos',
        context: 'Get a professional business address in Lagos',
        priority: 'high',
        category: 'service'
      },
      {
        anchor: 'business name registration',
        href: '/business-name-registration',
        context: 'First step in the registration process',
        priority: 'high',
        category: 'process'
      },
      {
        anchor: 'startup registration',
        href: '/startup-registration-nigeria',
        context: 'Specialized services for tech startups',
        priority: 'medium',
        category: 'service'
      },
      {
        anchor: 'CAC registration online',
        href: '/cac-registration-online',
        context: 'Online registration process',
        priority: 'high',
        category: 'process'
      }
    ],

    '/business-setup': [
      {
        anchor: 'virtual office services',
        href: '/virtual-office-lagos',
        context: 'Professional business address included',
        priority: 'high',
        category: 'service'
      },
      {
        anchor: 'company formation services',
        href: '/company-formation-services',
        context: 'Complete incorporation services',
        priority: 'high',
        category: 'process'
      },
      {
        anchor: 'business setup in Abuja',
        href: '/business-setup-abuja',
        context: 'Setup your business in FCT',
        priority: 'medium',
        category: 'location'
      }
    ]
  };

  const getCurrentPageLinks = (): InternalLink[] => {
    return linkingStrategy[currentPath] || [];
  };

  const links = getCurrentPageLinks();

  if (links.length === 0) return null;

  // Sort links by priority
  const sortedLinks = links.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });

  return (
    <div className="mt-8 p-6 bg-muted/30 rounded-lg">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        Related Services & Information
        <ExternalLink className="h-4 w-4" />
      </h3>
      
      <div className="grid gap-4">
        {sortedLinks.map((link, index) => (
          <div key={index} className="flex items-start gap-3 p-3 bg-background rounded-md hover:bg-primary/5 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Link 
                  to={link.href} 
                  className="font-medium text-primary hover:underline"
                >
                  {link.anchor}
                </Link>
                <Badge variant={link.priority === 'high' ? 'default' : 'secondary'} className="text-xs">
                  {link.category}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{link.context}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground mt-1" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default InternalLinkingEnhancer;
