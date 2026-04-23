/**
 * Step 0: Product Type Selector for Unified Booking Wizard
 * Allows user to choose between Coworking, Meeting Room, Training Room, or Private Office
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users2, 
  Presentation, 
  Building2, 
  Laptop,
  ArrowRight,
  Check,
  Zap,
  Clock,
  Star
} from 'lucide-react';

export type WorkspaceProductType = 'coworking' | 'meeting-room' | 'training-room' | 'private-office';

interface ProductOption {
  id: WorkspaceProductType;
  name: string;
  description: string;
  icon: React.ReactNode;
  highlights: string[];
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
}

const productOptions: ProductOption[] = [
  {
    id: 'coworking',
    name: 'Coworking Access',
    description: 'Flexible desk access with hour, day, week or monthly passes',
    icon: <Laptop className="h-8 w-8" />,
    highlights: ['Flexible passes', 'Multiple hubs', 'Community access'],
    badge: 'Most Popular',
    badgeVariant: 'default',
  },
  {
    id: 'meeting-room',
    name: 'Meeting Room',
    description: 'Professional meeting spaces with AV equipment and catering',
    icon: <Users2 className="h-8 w-8" />,
    highlights: ['2-20 capacity', 'AV included', 'Hourly booking'],
  },
  {
    id: 'training-room',
    name: 'Training Room',
    description: 'Large format rooms for workshops, training and events',
    icon: <Presentation className="h-8 w-8" />,
    highlights: ['20-100 capacity', 'Projector & mics', 'Full day rates'],
  },
  {
    id: 'private-office',
    name: 'Private Office',
    description: 'Dedicated office spaces for teams with flexible lease terms',
    icon: <Building2 className="h-8 w-8" />,
    highlights: ['Dedicated space', 'Monthly lease', 'Fully serviced'],
    badge: 'Teams',
    badgeVariant: 'secondary',
  },
];

interface WorkspaceProductSelectorProps {
  onSelect: (productType: WorkspaceProductType) => void;
  selectedProduct?: WorkspaceProductType;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export const WorkspaceProductSelector: React.FC<WorkspaceProductSelectorProps> = ({
  onSelect,
  selectedProduct
}) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          What do you need?
        </h2>
        <p className="text-muted-foreground">
          Select the type of workspace that fits your requirements
        </p>
      </div>

      <motion.div 
        className="grid md:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {productOptions.map((product) => {
          const isSelected = selectedProduct === product.id;
          
          return (
            <motion.div key={product.id} variants={itemVariants}>
              <Card 
                className={`group cursor-pointer transition-all duration-300 h-full
                  ${isSelected 
                    ? 'ring-2 ring-primary border-primary shadow-lg' 
                    : 'hover:border-primary/50 hover:shadow-md'
                  }
                `}
                onClick={() => onSelect(product.id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl transition-colors ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-primary/10 text-primary group-hover:bg-primary/20'
                    }`}>
                      {product.icon}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {product.badge && (
                        <Badge variant={product.badgeVariant || 'default'} className="text-xs">
                          {product.badge}
                        </Badge>
                      )}
                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-4 w-4 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4">
                    {product.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2">
                    {product.highlights.map((highlight, idx) => (
                      <Badge 
                        key={idx} 
                        variant="outline" 
                        className="text-xs font-normal"
                      >
                        {highlight}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className={`mt-4 flex items-center text-sm font-medium transition-all ${
                    isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'
                  }`}>
                    <span>{isSelected ? 'Selected' : 'Select'}</span>
                    <ArrowRight className={`h-4 w-4 ml-1 transition-transform ${
                      isSelected ? '' : 'group-hover:translate-x-1'
                    }`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default WorkspaceProductSelector;
