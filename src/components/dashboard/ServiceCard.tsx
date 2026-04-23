
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

interface ServiceCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  count: number;
  status: 'active' | 'in-progress' | 'available';
  href: string;
  isAddCard?: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  icon,
  count,
  status,
  href,
  isAddCard = false
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          {!isAddCard && (
            <Badge className={getStatusColor()}>
              {status === 'active' ? 'Active' : status === 'in-progress' ? 'In Progress' : 'Available'}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="mb-4">{description}</CardDescription>
        {!isAddCard && (
          <div className="text-2xl font-bold mb-2">{count}</div>
        )}
        <Button asChild variant={isAddCard ? "default" : "outline"} className="w-full">
          <Link to={href}>
            {isAddCard ? 'Add Service' : 'View Details'}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};
