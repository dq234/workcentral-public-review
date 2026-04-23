
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import WorkspaceCard from './WorkspaceCard';
import { OfficeSpace, TrainingRoom } from '../types';

interface WorkspaceListProps {
  selectedSpaceType: string;
  setSelectedSpaceType: (type: string) => void;
  filteredOffices: OfficeSpace[];
  filteredTrainingRooms: TrainingRoom[];
  formatPrice: (price: number) => string;
  handleStartBooking: (space: OfficeSpace | TrainingRoom, spaceType: 'office' | 'training') => void;
  resetFilters: () => void;
}

const WorkspaceList: React.FC<WorkspaceListProps> = ({
  selectedSpaceType,
  setSelectedSpaceType,
  filteredOffices,
  filteredTrainingRooms,
  formatPrice,
  handleStartBooking,
  resetFilters,
}) => {
  const privateOffices = filteredOffices.filter(office => !office.id.includes('shared'));
  const sharedWorkspaces = filteredOffices.filter(office => office.id.includes('shared'));

  const NoResultsMessage = ({ type, onReset }: { type: string, onReset: () => void }) => (
    <div className="text-center py-12 bg-white rounded-lg shadow">
      <h3 className="text-xl font-medium mb-2">No {type} match your filters</h3>
      <p className="text-muted-foreground mb-4">Try adjusting your search criteria or browse all locations</p>
      <Button onClick={onReset}>
        View All {type}
      </Button>
    </div>
  );

  return (
    <Tabs value={selectedSpaceType} onValueChange={setSelectedSpaceType} className="w-full">
      <TabsList className="w-full max-w-md mx-auto grid grid-cols-3 mb-8">
        <TabsTrigger value="private-office">Private Offices</TabsTrigger>
        <TabsTrigger value="shared-workspace">Shared Workspaces</TabsTrigger>
        <TabsTrigger value="training-room">Meeting & Training Rooms</TabsTrigger>
      </TabsList>

      {/* Private Offices Content */}
      <TabsContent value="private-office">
        {privateOffices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {privateOffices.map((office) => (
              <WorkspaceCard
                key={office.id}
                space={office}
                spaceType="office"
                onBookNow={handleStartBooking}
                formatPrice={formatPrice}
              />
            ))}
          </div>
        ) : (
          <NoResultsMessage type="private offices" onReset={resetFilters} />
        )}
      </TabsContent>

      {/* Shared Workspaces Content */}
      <TabsContent value="shared-workspace">
        {sharedWorkspaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sharedWorkspaces.map((office) => (
              <WorkspaceCard
                key={office.id}
                space={office}
                spaceType="office"
                onBookNow={handleStartBooking}
                formatPrice={formatPrice}
              />
            ))}
          </div>
        ) : (
          <NoResultsMessage type="shared workspaces" onReset={resetFilters} />
        )}
      </TabsContent>

      {/* Training Rooms Content */}
      <TabsContent value="training-room">
        <div className="mb-6 p-4 bg-primary/5 rounded-lg">
          <h3 className="text-xl font-semibold mb-2">Professional Meeting & Training Spaces</h3>
          <p className="text-muted-foreground">
            Our fully-equipped meeting and training rooms are designed for productivity and professionalism. 
            Available on flexible booking terms with hourly, half-day, and full-day rates.
          </p>
        </div>

        {filteredTrainingRooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrainingRooms.map((room) => (
              <WorkspaceCard
                key={room.id}
                space={room}
                spaceType="training"
                onBookNow={handleStartBooking}
                formatPrice={formatPrice}
              />
            ))}
          </div>
        ) : (
          <NoResultsMessage type="training rooms" onReset={resetFilters} />
        )}
      </TabsContent>
    </Tabs>
  );
};

export default WorkspaceList;
