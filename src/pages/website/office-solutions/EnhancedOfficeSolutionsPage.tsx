
import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { fetchOfficesSuites, fetchCoworkingSpaces, fetchMeetingRooms } from "@/services/workspace";
import { OfficeSuite, CoworkingSpace, MeetingRoom } from "@/types/workspace";
import { toast } from "sonner";
import { MapPin, Users, Star, Zap, Calendar, Building2 } from "lucide-react";

// Import enhanced components
import EnhancedSearchFilters from './components/EnhancedSearchFilters';
import QuickBookingPanel from './components/QuickBookingPanel';
import HeroSection from './components/HeroSection';
import OfficeTabContent from './components/OfficeTabContent';
import CoworkingTabContent from './components/CoworkingTabContent';
import MeetingRoomTabContent from './components/MeetingRoomTabContent';
import TrainingRoomTabContent from './components/TrainingRoomTabContent';
import LoadingState from './components/LoadingState';
import NoResultsMessage from './components/NoResultsMessage';
import CTASection from './components/CTASection';

const EnhancedOfficeSolutionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('meeting');
  const [loading, setLoading] = useState<boolean>(true);
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [capacity, setCapacity] = useState<number>(0);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<string>('');
  
  // State for different workspace types
  const [officeSuites, setOfficeSuites] = useState<OfficeSuite[]>([]);
  const [coworkingSpaces, setCoworkingSpaces] = useState<CoworkingSpace[]>([]);
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
  const [trainingRooms, setTrainingRooms] = useState<MeetingRoom[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Get URL params to set initial tab
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type');
    if (type) setActiveTab(type);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log("Fetching data with filters:", { locationFilter, priceRange, capacity, amenities });
        
        const [suitesData, coworkingData, allRoomsData] = await Promise.all([
          fetchOfficesSuites(locationFilter),
          fetchCoworkingSpaces(locationFilter),
          fetchMeetingRooms(undefined, locationFilter),
        ]);
        
        // Apply additional filters
        let filteredSuites = suitesData;
        let filteredCoworking = coworkingData;
        let filteredRooms = allRoomsData;

        // Apply capacity filter
        if (capacity > 0) {
          filteredRooms = filteredRooms.filter(room => room.capacity >= capacity);
        }

        // Apply amenities filter
        if (amenities.length > 0) {
          filteredRooms = filteredRooms.filter(room => 
            amenities.every(amenity => room.amenities.includes(amenity))
          );
          filteredCoworking = filteredCoworking.filter(space => 
            amenities.every(amenity => space.amenities.includes(amenity))
          );
        }

        // Apply price range filter for meeting rooms
        if (priceRange[0] > 0 || priceRange[1] < 100000) {
          filteredRooms = filteredRooms.filter(room => 
            room.hourly_rate >= priceRange[0] && room.hourly_rate <= priceRange[1]
          );
        }
        
        setOfficeSuites(filteredSuites);
        setCoworkingSpaces(filteredCoworking);
        
        // Filter rooms by type
        const meetingRoomsData = filteredRooms.filter(room => room.room_type === 'meeting');
        const trainingRoomsData = filteredRooms.filter(room => room.room_type === 'training');
        
        setMeetingRooms(meetingRoomsData);
        setTrainingRooms(trainingRoomsData);
      } catch (error) {
        console.error('Error loading workspace data:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError('Failed to load workspace data: ' + errorMessage);
        toast.error('Error loading data: ' + errorMessage);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [locationFilter, priceRange, capacity, amenities]);

  const handleClearFilters = () => {
    setLocationFilter('all');
    setPriceRange([0, 100000]);
    setCapacity(0);
    setAmenities([]);
    setDateFilter('');
  };

  if (error) {
    return (
      <div className="min-h-screen pb-16">
        <Helmet>
          <title>Office Solutions | WorkCentral - Error Loading</title>
        </Helmet>
        <HeroSection />
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Data</h2>
          <p className="text-gray-700">{error}</p>
          <Button 
            onClick={() => window.location.reload()}
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <Helmet>
        <title>Office Solutions | WorkCentral - Meeting Rooms, Offices & Coworking</title>
        <meta 
          name="description" 
          content="Book premium meeting rooms, private offices, and coworking spaces at WorkCentral. Professional spaces with modern amenities across Lagos locations." 
        />
        <meta 
          name="keywords" 
          content="meeting rooms, private offices, coworking spaces, conference rooms, training facilities, Lagos office rental" 
        />
      </Helmet>
      
      <HeroSection />
      
      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-lg">
              <div className="p-6">
                <EnhancedSearchFilters 
                  selectedLocation={locationFilter}
                  onLocationChange={setLocationFilter}
                  priceRange={priceRange}
                  onPriceRangeChange={setPriceRange}
                  capacity={capacity}
                  onCapacityChange={setCapacity}
                  amenities={amenities}
                  onAmenitiesChange={setAmenities}
                  dateFilter={dateFilter}
                  onDateFilterChange={setDateFilter}
                  onClearFilters={handleClearFilters}
                />
                
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
                  <TabsList className="mb-6 w-full grid grid-cols-4">
                    <TabsTrigger value="meeting" className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span className="hidden sm:inline">Meeting</span>
                      <Badge variant="secondary" className="hidden md:inline">{meetingRooms.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="training" className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Training</span>
                      <Badge variant="secondary" className="hidden md:inline">{trainingRooms.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="office" className="flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      <span className="hidden sm:inline">Offices</span>
                      <Badge variant="secondary" className="hidden md:inline">{officeSuites.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="coworking" className="flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      <span className="hidden sm:inline">Coworking</span>
                      <Badge variant="secondary" className="hidden md:inline">{coworkingSpaces.length}</Badge>
                    </TabsTrigger>
                  </TabsList>
                  
                  <div className="mt-4">
                    {loading ? (
                      <LoadingState />
                    ) : (
                      <>
                        <TabsContent value="meeting">
                          {meetingRooms.length > 0 ? (
                            <MeetingRoomTabContent rooms={meetingRooms} />
                          ) : (
                            <NoResultsMessage type="meeting rooms" />
                          )}
                        </TabsContent>
                        
                        <TabsContent value="training">
                          {trainingRooms.length > 0 ? (
                            <TrainingRoomTabContent rooms={trainingRooms} />
                          ) : (
                            <NoResultsMessage type="training rooms" />
                          )}
                        </TabsContent>
                        
                        <TabsContent value="office">
                          {officeSuites.length > 0 ? (
                            <OfficeTabContent offices={officeSuites} />
                          ) : (
                            <NoResultsMessage type="private offices" />
                          )}
                        </TabsContent>
                        
                        <TabsContent value="coworking">
                          {coworkingSpaces.length > 0 ? (
                            <CoworkingTabContent spaces={coworkingSpaces} />
                          ) : (
                            <NoResultsMessage type="coworking spaces" />
                          )}
                        </TabsContent>
                      </>
                    )}
                  </div>
                </Tabs>
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-6">
              <QuickBookingPanel />
            </div>
          </div>
        </div>
      </div>
      
      <CTASection />
    </div>
  );
};

export default EnhancedOfficeSolutionsPage;
