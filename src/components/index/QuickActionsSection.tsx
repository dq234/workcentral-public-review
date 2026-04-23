
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import QuickActionCard from './QuickActionCard';
import { Rocket, Users, Settings } from 'lucide-react';
import { User } from '@supabase/supabase-js';

interface QuickActionsSectionProps {
  user: User | null;
}

const QuickActionsSection = ({ user }: QuickActionsSectionProps) => {
  const navigate = useNavigate();
  
  const handleActionClick = (path: string, requiresAuth: boolean, message: string) => {
    if (user || !requiresAuth) {
      navigate(path);
    } else {
      toast.info(message);
      navigate("/auth");
    }
  };
  
  const actions = [
    {
      title: "Launch New Project",
      description: "Start a new project and invite your team members",
      icon: <Rocket className="h-5 w-5 text-primary" />,
      buttonText: "Create Project",
      delay: 150,
      onClick: () => handleActionClick(
        "/app/tools/project-management", 
        true, 
        "Please sign in to create a project"
      )
    },
    {
      title: "Invite Team Members",
      description: "Add your team to collaborate effectively",
      icon: <Users className="h-5 w-5 text-primary" />,
      buttonText: "Manage Team",
      delay: 300,
      onClick: () => handleActionClick(
        "/app/dashboard", 
        true, 
        "Please sign in to manage team"
      )
    },
    {
      title: "Configure Workspace",
      description: "Customize your workspace settings and preferences",
      icon: <Settings className="h-5 w-5 text-primary" />,
      buttonText: "Settings",
      delay: 450,
      onClick: () => handleActionClick(
        "/app/settings", 
        true, 
        "Please sign in to access settings"
      )
    },
    {
      title: "Member Community",
      description: "Connect with other members, join events, and manage your workspace community experience",
      icon: <Users className="h-5 w-5 text-primary" />,
      buttonText: "Join Community",
      delay: 600,
      onClick: () => handleActionClick(
        "/app/community", 
        true, 
        "Please sign in to access the member community"
      )
    }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {actions.map((action, index) => (
        <QuickActionCard
          key={index}
          icon={action.icon}
          title={action.title}
          description={action.description}
          buttonText={action.buttonText}
          delay={action.delay}
          onClick={action.onClick}
        />
      ))}
    </div>
  );
};

export default QuickActionsSection;
