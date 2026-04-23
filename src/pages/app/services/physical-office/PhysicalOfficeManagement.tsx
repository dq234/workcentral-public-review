
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Import components
import PhysicalOfficeHeader from './components/PhysicalOfficeHeader';
import OverviewTab from './components/tabs/OverviewTab';
import OfficeLeasesTab from './components/tabs/OfficeLeasesTab';
import BookingsTab from './components/tabs/BookingsTab';
import SettingsTab from './components/tabs/SettingsTab';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

// Create a new QueryClient instance
const queryClient = new QueryClient();

const PhysicalOfficeManagement: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Dummy office booking data
  const dummyOfficeBooking = {
    type: "Private Office",
    location: "Alaka Estate, Surulere",
    start_date: "2023-07-15",
    end_date: "2024-07-14",
    status: "active",
    capacity: 4,
    amenities: [
      "High-speed Internet",
      "Air Conditioning",
      "24/7 Access",
      "Meeting Room Credits",
      "Reception Services",
      "Office Furniture"
    ]
  };
  
  if (isLoading) {
    return <LoadingState />;
  }

  if (!user) {
    return <ErrorState 
      title="Authentication Required" 
      message="Please log in to access your physical office services." 
    />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <PhysicalOfficeHeader 
          title="Physical Office Management" 
          description="Manage your private offices, meeting rooms, and coworking space bookings in one place."
          officeBooking={dummyOfficeBooking}
        />
        
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="mt-8"
        >
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="office-leases">Office Leases</TabsTrigger>
            <TabsTrigger value="bookings">Room & Coworking Bookings</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <OverviewTab officeBooking={dummyOfficeBooking} />
          </TabsContent>
          
          <TabsContent value="office-leases">
            <OfficeLeasesTab />
          </TabsContent>
          
          <TabsContent value="bookings">
            <BookingsTab />
          </TabsContent>
          
          <TabsContent value="settings">
            <SettingsTab officeBooking={dummyOfficeBooking} />
          </TabsContent>
        </Tabs>
      </div>
    </QueryClientProvider>
  );
};

export default PhysicalOfficeManagement;
