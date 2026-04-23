
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Laptop, Clock, PlusCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import ServiceItem from '../ServiceItem';
import ServicePlaceholder from '../ServicePlaceholder';

interface DigitalTool {
  id: string;
  name: string;
  category: string;
  status: string;
  created_at: string;
  description?: string;
}

interface DigitalToolsTabProps {
  digitalTools: DigitalTool[] | null;
  isLoading: boolean;
}

const DigitalToolsTab: React.FC<DigitalToolsTabProps> = ({
  digitalTools,
  isLoading
}) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading digital tools...</p>
        </div>
      </div>
    );
  }

  if (!digitalTools || digitalTools.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Digital Tools & Integrations</h2>
            <p className="text-muted-foreground">Enhance your productivity with our digital workspace tools</p>
          </div>
          <Button onClick={() => navigate('/app/digital-tools')}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Explore Tools
          </Button>
        </div>
        
        <ServicePlaceholder
          title="Digital Workspace Tools"
          icon={<Laptop className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />}
          description="Access productivity tools, AI integrations, and digital solutions to streamline your business operations."
          ctaText="Explore Digital Tools"
          ctaLink="/app/digital-tools"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Digital Tools & Integrations</h2>
          <p className="text-muted-foreground">Manage your digital workspace tools and integrations</p>
        </div>
        <Button onClick={() => navigate('/app/digital-tools')}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Add More Tools
        </Button>
      </div>
      
      <div className="space-y-4">
        {digitalTools.map(tool => (
          <ServiceItem
            key={tool.id}
            id={tool.id}
            title={tool.name}
            status={tool.status}
            icon={Laptop}
            statusBadge={
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                tool.status === 'active' ? 'bg-green-100 text-green-800' : 
                tool.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-gray-100 text-gray-800'
              }`}>
                {tool.status.charAt(0).toUpperCase() + tool.status.slice(1)}
              </span>
            }
            createdDate={tool.created_at}
            metadata={{
              category: tool.category,
              description: tool.description
            }}
            primaryAction={{
              label: "Manage Tool",
              onClick: () => navigate(`/app/digital-tools-management/${tool.id}`)
            }}
            secondaryAction={{
              label: "Configure",
              onClick: () => navigate(`/app/digital-tools-management/${tool.id}`)
            }}
          >
            <p className="text-muted-foreground mb-4">
              {tool.description || `${tool.category} tool integrated on ${new Date(tool.created_at).toLocaleDateString()}`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <p className="text-muted-foreground">Category</p>
                <p className="font-medium capitalize">{tool.category}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <p className="font-medium capitalize">{tool.status}</p>
              </div>
            </div>
          </ServiceItem>
        ))}
      </div>
    </div>
  );
};

export default DigitalToolsTab;
