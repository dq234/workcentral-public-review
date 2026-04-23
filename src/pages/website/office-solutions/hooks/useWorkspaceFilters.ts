
import { useState } from 'react';
import { privateOffices, sharedWorkspaces, trainingRooms } from '../data/workspaces';
import { OfficeSpace, TrainingRoom } from '../types';

export const useWorkspaceFilters = () => {
  // States for filtering and displaying workspaces
  const [selectedSpaceType, setSelectedSpaceType] = useState<string>("private-office");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>("all");
  const [selectedCapacity, setSelectedCapacity] = useState<string>("all");
  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);
  
  // Filter offices based on search and filter criteria
  const filteredOffices = [...privateOffices, ...sharedWorkspaces].filter(office => {
    // Text search
    const matchesSearch = searchQuery === "" || 
      office.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      office.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Location filter
    const matchesLocation = selectedLocation === "all" || 
      office.location.toLowerCase().includes(selectedLocation.toLowerCase());
    
    // Price filter (uses monthly price for office spaces)
    const matchesPriceRange = selectedPriceRange === "all" || 
      (selectedPriceRange === "under-300k" && office.price.monthly < 300000) ||
      (selectedPriceRange === "300k-450k" && office.price.monthly >= 300000 && office.price.monthly <= 450000) ||
      (selectedPriceRange === "above-450k" && office.price.monthly > 450000);
    
    // Capacity filter
    const capacityNumber = parseInt(office.capacity.match(/\d+/)?.[0] || "0");
    const matchesCapacity = selectedCapacity === "all" || 
      (selectedCapacity === "1-2" && capacityNumber <= 2) ||
      (selectedCapacity === "3-4" && capacityNumber >= 3 && capacityNumber <= 4) ||
      (selectedCapacity === "5+" && capacityNumber >= 5);
    
    return matchesSearch && matchesLocation && matchesPriceRange && matchesCapacity;
  });
  
  // Filter training rooms based on search and filter criteria
  const filteredTrainingRooms = trainingRooms.filter(room => {
    // Text search
    const matchesSearch = searchQuery === "" || 
      room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Location filter
    const matchesLocation = selectedLocation === "all" || 
      room.location.toLowerCase().includes(selectedLocation.toLowerCase());
    
    // Capacity filter
    const capacityNumber = parseInt(room.capacity.match(/\d+/)?.[0] || "0");
    const matchesCapacity = selectedCapacity === "all" || 
      (selectedCapacity === "1-2" && capacityNumber <= 2) ||
      (selectedCapacity === "3-4" && capacityNumber >= 3 && capacityNumber <= 4) ||
      (selectedCapacity === "5+" && capacityNumber >= 5);
    
    return matchesSearch && matchesLocation && matchesCapacity;
  });
  
  // Reset the filters
  const resetFilters = () => {
    setSelectedPriceRange("all");
    setSelectedCapacity("all");
    setSelectedLocation("all");
    setSearchQuery("");
  };

  return {
    selectedSpaceType,
    setSelectedSpaceType,
    searchQuery,
    setSearchQuery,
    selectedLocation,
    setSelectedLocation,
    selectedPriceRange,
    setSelectedPriceRange,
    selectedCapacity,
    setSelectedCapacity,
    isFiltersOpen,
    setIsFiltersOpen,
    filteredOffices,
    filteredTrainingRooms,
    resetFilters
  };
};
