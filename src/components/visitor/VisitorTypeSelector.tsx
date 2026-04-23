import React from 'react';
import { motion } from 'framer-motion';
import { Handshake, Package, Briefcase, Wrench, Star, FileText, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

export type VisitorType = 'business' | 'delivery' | 'interview' | 'service_provider' | 'vip' | 'other' | 'member_arrival';

interface VisitorTypeSelectorProps {
  onSelect: (type: VisitorType) => void;
  selectedType?: VisitorType;
}

const VISITOR_TYPES = [
  { 
    value: 'business' as VisitorType, 
    label: 'Business Meeting', 
    icon: Handshake, 
    gradient: 'from-blue-500 to-blue-600',
    description: 'Client meetings, partnerships'
  },
  { 
    value: 'delivery' as VisitorType, 
    label: 'Delivery', 
    icon: Package, 
    gradient: 'from-orange-500 to-orange-600',
    description: 'Package drop-off or pickup'
  },
  { 
    value: 'interview' as VisitorType, 
    label: 'Interview', 
    icon: Briefcase, 
    gradient: 'from-purple-500 to-purple-600',
    description: 'Job interview or recruitment'
  },
  { 
    value: 'service_provider' as VisitorType, 
    label: 'Service Provider', 
    icon: Wrench, 
    gradient: 'from-green-500 to-green-600',
    description: 'Maintenance, IT, contractors'
  },
  { 
    value: 'member_arrival' as VisitorType, 
    label: 'Member Arrival', 
    icon: Users, 
    gradient: 'from-yellow-500 to-amber-600',
    description: 'Private Office, Coworking, Virtual Office'
  },
  { 
    value: 'other' as VisitorType, 
    label: 'Other', 
    icon: FileText, 
    gradient: 'from-gray-500 to-gray-600',
    description: 'General visit'
  },
];

export const VisitorTypeSelector: React.FC<VisitorTypeSelectorProps> = ({ onSelect, selectedType }) => {
  const navigate = useNavigate();

  const handleSelect = (type: VisitorType) => {
    // If Member Arrival is selected, navigate to the member kiosk
    if (type === 'member_arrival') {
      navigate('/kiosk/members');
      return;
    }
    
    // For all other types, proceed with normal selection
    onSelect(type);
  };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">What brings you here today?</h2>
        <p className="text-muted-foreground">Select the purpose of your visit</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {VISITOR_TYPES.map((type, index) => (
          <motion.div
            key={type.value}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
          >
            <Card
              className={`
                relative h-40 cursor-pointer transition-all duration-300 overflow-hidden
                ${selectedType === type.value 
                  ? 'ring-2 ring-primary shadow-xl scale-105' 
                  : 'hover:shadow-lg hover:scale-102 active:scale-95'
                }
              `}
              onClick={() => handleSelect(type.value)}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${type.gradient} opacity-10`} />
              <div className="relative h-full flex flex-col items-center justify-center gap-3 p-4">
                <div className={`
                  w-16 h-16 rounded-full bg-gradient-to-br ${type.gradient} 
                  flex items-center justify-center shadow-lg
                `}>
                  <type.icon className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">{type.label}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
