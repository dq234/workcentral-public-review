import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Calendar, DoorOpen, Wrench } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface GoalOption {
  icon: React.ElementType;
  label: string;
  description: string;
  getPath: (isAuthed: boolean) => string;
  preserveQuery: boolean;
}

const goals: GoalOption[] = [
  {
    icon: Building2,
    label: 'I need a business address',
    description: 'Virtual office with mail handling & registered address',
    getPath: () => '/services/virtual-office',
    preserveQuery: true,
  },
  {
    icon: Calendar,
    label: 'I want to book a space today',
    description: 'Meeting rooms, training halls & hot desks',
    getPath: () => '/book',
    preserveQuery: true,
  },
  {
    icon: DoorOpen,
    label: 'I want a private office',
    description: 'Dedicated office suites for your team',
    getPath: () => '/services/private-offices',
    preserveQuery: true,
  },
  {
    icon: Wrench,
    label: 'I need business tools',
    description: 'CRM, Accounting, HR & more',
    getPath: (isAuthed) =>
      isAuthed ? '/app/tools' : '/solutions/business-management-software',
    preserveQuery: true,
  },
];

const ServicesGoalSelector: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isAuthed = !!user;

  const handleSelect = (goal: GoalOption) => {
    const path = goal.getPath(isAuthed);
    // Preserve UTM / query params for marketing destinations only
    const query = goal.preserveQuery && !path.startsWith('/app') ? location.search : '';
    navigate(`${path}${query}`);
  };

  return (
    <section className="py-12 md:py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">What are you looking for?</h2>
          <p className="text-muted-foreground">Choose your goal and we'll point you in the right direction.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {goals.map((goal, i) => (
            <motion.button
              key={i}
              onClick={() => handleSelect(goal)}
              className="flex items-start gap-4 p-5 rounded-2xl border bg-card text-left shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="shrink-0 h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center">
                <goal.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <span className="font-semibold text-base leading-tight block mb-1">{goal.label}</span>
                <span className="text-sm text-muted-foreground">{goal.description}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesGoalSelector;
