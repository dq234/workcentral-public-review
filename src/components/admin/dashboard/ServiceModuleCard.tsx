
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export type ServiceModuleProps = {
  title: string;
  description: string;
  icon: React.ReactNode;
  link: string;
  count: string;
  color: string;
};

const ServiceModuleCard: React.FC<ServiceModuleProps> = ({ 
  title, 
  description, 
  icon, 
  link, 
  count, 
  color 
}) => {
  return (
    <Card className="hover:shadow-md transition-shadow duration-300 group overflow-hidden">
      <Link to={link} className="block h-full">
        <div className="absolute top-0 h-full w-1 bg-gradient-to-b from-primary/80 to-primary/20"></div>
        <CardHeader className="flex flex-row items-start justify-between pb-2">
          <CardTitle className="text-lg font-medium group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <div className={`h-12 w-12 rounded-lg ${color} flex items-center justify-center`}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="mb-3 line-clamp-2">{description}</CardDescription>
          <div className="text-sm font-medium text-primary">{count}</div>
        </CardContent>
        <CardFooter className="pt-0 opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
          <span className="text-xs text-primary flex items-center">
            Go to section <Zap className="h-3 w-3 ml-1" />
          </span>
        </CardFooter>
      </Link>
    </Card>
  );
};

export default ServiceModuleCard;
