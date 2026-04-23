
import React from 'react';
import { Building2, Users, Presentation } from 'lucide-react';

interface WorkspaceTypeOverviewProps {
  setSelectedSpaceType: (type: string) => void;
}

const WorkspaceTypeOverview: React.FC<WorkspaceTypeOverviewProps> = ({ setSelectedSpaceType }) => {
  const types = [
    {
      icon: <Building2 className="h-8 w-8 text-primary" />,
      title: "Private Offices",
      description: "Dedicated private offices for teams of all sizes with flexible terms.",
      onClick: () => setSelectedSpaceType("private-office")
    },
    {
      icon: <Users className="h-8 w-8 text-primary" />,
      title: "Shared Workspaces",
      description: "Collaborative coworking spaces with hot desks and dedicated desks.",
      onClick: () => setSelectedSpaceType("shared-workspace")
    },
    {
      icon: <Presentation className="h-8 w-8 text-primary" />,
      title: "Meeting & Training Rooms",
      description: "Fully equipped rooms for meetings, presentations and workshops.",
      onClick: () => setSelectedSpaceType("training-room")
    }
  ];

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {types.map((type, index) => (
            <div 
              key={index} 
              className="p-6 border rounded-lg bg-card shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={type.onClick}
            >
              <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                {type.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{type.title}</h3>
              <p className="text-muted-foreground">{type.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkspaceTypeOverview;
