import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import {
  Building2,
  Rocket,
  Users,
  BriefcaseBusiness,
  MapPin,
  Video,
  FileText,
  Laptop,
  MessageSquare,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface ServiceTypeSelectorStepProps {
  onServiceSelect: (serviceType: string) => void;
}

const serviceOptions = [
  {
    value: 'workspace_booking',
    label: 'Workspace Booking',
    description: 'Coworking spaces and flexible workspaces',
    icon: Building2,
    color: 'from-blue-500 to-purple-600'
  },
  {
    value: 'training_services',
    label: 'Training Services',
    description: 'Skills development and professional training',
    icon: Rocket,
    color: 'from-green-500 to-blue-600'
  },
  {
    value: 'recruitment_services',
    label: 'Recruitment Services',
    description: 'Hiring and talent acquisition support',
    icon: Users,
    color: 'from-purple-500 to-pink-600'
  },
  {
    value: 'private_office',
    label: 'Private Office',
    description: 'Dedicated private workspace',
    icon: BriefcaseBusiness,
    color: 'from-yellow-500 to-orange-600'
  },
  {
    value: 'virtual_office',
    label: 'Virtual Office',
    description: 'Business address and mail handling',
    icon: MapPin,
    color: 'from-cyan-500 to-blue-600'
  },
  {
    value: 'meeting_rooms',
    label: 'Meeting Rooms',
    description: 'Conference rooms and meeting facilities',
    icon: Video,
    color: 'from-indigo-500 to-purple-600'
  },
  {
    value: 'business_formation',
    label: 'Business Formation',
    description: 'Company registration and legal setup',
    icon: FileText,
    color: 'from-red-500 to-pink-600'
  },
  {
    value: 'digital_tools',
    label: 'Digital Tools',
    description: 'Software and digital services',
    icon: Laptop,
    color: 'from-teal-500 to-green-600'
  },
  {
    value: 'general_inquiry',
    label: 'General Inquiry',
    description: 'Other services or general feedback',
    icon: MessageSquare,
    color: 'from-gray-500 to-slate-600'
  }
];

export const ServiceTypeSelectorStep: React.FC<ServiceTypeSelectorStepProps> = ({
  onServiceSelect
}) => {
  const [selectedService, setSelectedService] = useState<string>('');

  const handleServiceSelect = (serviceValue: string) => {
    setSelectedService(serviceValue);
    onServiceSelect(serviceValue);
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Choose Your Service</span>
        </div>
        
        <h2 className="heading-3 text-foreground">
          Which service would you like to give feedback about?
        </h2>
        
        <p className="body-base text-muted-foreground max-w-lg mx-auto">
          Select the WorkCentral service you experienced to help us provide relevant questions
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {serviceOptions.map((service, index) => {
          const IconComponent = service.icon;
          const isSelected = selectedService === service.value;
          
          return (
            <motion.div
              key={service.value}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className={`relative cursor-pointer transition-all duration-300 h-full ${
                  isSelected
                    ? 'ring-2 ring-primary shadow-lg bg-primary/5'
                    : 'hover:shadow-md hover:border-primary/50'
                }`}
                onClick={() => handleServiceSelect(service.value)}
              >
                <div className="p-5 space-y-3">
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${service.color}`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-semibold text-foreground text-base">
                      {service.label}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-2 text-primary text-sm font-medium pt-2"
                    >
                      Selected
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};
