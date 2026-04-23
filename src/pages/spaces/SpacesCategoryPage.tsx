import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CatalogueGrid from '@/components/catalogue/CatalogueGrid';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, Presentation, GraduationCap, Building2 } from 'lucide-react';

const SpacesCategoryPage: React.FC = () => {
  const { category } = useParams<{ category: string }>();

  if (!category) {
    return <div>Invalid category</div>;
  }

  const getCategoryInfo = () => {
    const categoryMap: Record<string, {
      title: string;
      description: string;
      icon: React.ComponentType<any>;
      features: string[];
    }> = {
      'coworking': {
        title: 'Coworking Spaces',
        description: 'Flexible shared workspaces perfect for freelancers, startups, and remote teams. Pay only for what you use with transparent hourly, daily, and monthly rates.',
        icon: Users,
        features: [
          'Hot desks and dedicated desks available',
          'High-speed WiFi and power outlets',
          'Access to meeting rooms and phone booths',
          'Coffee, printing, and office supplies',
          'Networking opportunities with other professionals',
          'Flexible access hours and booking options'
        ]
      },
      'meeting': {
        title: 'Meeting Rooms',
        description: 'Professional meeting spaces equipped with modern technology for productive discussions, client presentations, and team collaborations.',
        icon: Presentation,
        features: [
          'Professional meeting environments',
          'A/V equipment and projectors included',
          'Whiteboard and presentation tools',
          'Video conferencing capabilities',
          'Dedicated support staff',
          'Flexible hourly and daily bookings'
        ]
      },
      'training': {
        title: 'Training Rooms',
        description: 'Spacious venues designed for workshops, seminars, and large group training sessions with professional setups and catering options.',
        icon: GraduationCap,
        features: [
          'Large capacity training spaces',
          'Training-specific equipment and setup',
          'Breakout areas for group activities',
          'Catering and refreshment services',
          'Technical support throughout events',
          'Flexible room configurations'
        ]
      },
      'private_office': {
        title: 'Private Offices',
        description: 'Dedicated office suites for growing teams who need privacy, security, and a professional business address for long-term use.',
        icon: Building2,
        features: [
          'Fully furnished private office suites',
          'Professional business address',
          'Dedicated phone lines and mail handling',
          'Access to shared amenities and meeting rooms',
          'Scalable space for growing teams',
          'Long-term lease options with competitive rates'
        ]
      }
    };

    return categoryMap[category] || categoryMap['coworking'];
  };

  const categoryInfo = getCategoryInfo();
  const IconComponent = categoryInfo.icon;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{categoryInfo.title} | WorkCentral Lagos</title>
        <meta name="description" content={categoryInfo.description.slice(0, 155)} />
        <link rel="canonical" href={`https://workcentral.io/spaces/${category}`} />
      </Helmet>

      {/* Breadcrumb and Back Navigation */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/spaces" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Spaces
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link to="/spaces" className="hover:text-foreground">Spaces</Link>
              <span>/</span>
              <span className="text-foreground">{categoryInfo.title}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Header */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-primary/10 p-3 rounded-lg">
                <IconComponent className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  {categoryInfo.title}
                </h1>
                <Badge variant="secondary" className="text-sm">
                  Professional Workspaces
                </Badge>
              </div>
            </div>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-3xl">
              {categoryInfo.description}
            </p>

            {/* Key Features */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryInfo.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue Grid */}
      <CatalogueGrid category={category} />
    </div>
  );
};

export default SpacesCategoryPage;