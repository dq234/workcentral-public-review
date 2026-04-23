
import { useState, useEffect } from 'react';

export interface Seat {
  id: string;
  seat_number: string;
  seat_type: 'hot_desk' | 'dedicated_desk' | 'private_office';
  row: number;
  column: number;
  type: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  price: number;
  amenities: string[];
  accessibility: boolean;
  powerOutlet: boolean;
  monitor: boolean;
  naturalLight: boolean;
  nearCoffee: boolean;
  quietZone: boolean;
  position?: any;
  preferences?: any;
}

export interface SeatFilters {
  seatType: string[];
  amenities: string[];
  priceRange: [number, number];
  location: string[];
  availability: string;
  accessibility: boolean;
}

interface UseSeatSelectionProps {
  spaceId: string;
  maxSeats?: number;
  onSeatSelect: (seats: Seat[]) => void;
}

export const useSeatSelection = ({ spaceId, maxSeats = 1, onSeatSelect }: UseSeatSelectionProps) => {
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [availableSeats, setAvailableSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SeatFilters>({
    seatType: [],
    amenities: [],
    priceRange: [0, 100],
    location: [],
    availability: 'available',
    accessibility: false
  });

  // coworking_seats table not yet created — start empty
  useEffect(() => {
    setAvailableSeats([]);
    setLoading(false);
  }, [spaceId]);

  const selectSeat = (seat: Seat) => {
    if (seat.status !== 'available') return;

    setSelectedSeats(prev => {
      let newSelection: Seat[];
      
      const isAlreadySelected = prev.find(s => s.id === seat.id);
      
      if (isAlreadySelected) {
        newSelection = prev.filter(s => s.id !== seat.id);
      } else if (prev.length < maxSeats) {
        newSelection = [...prev, seat];
      } else {
        newSelection = [seat];
      }
      
      onSeatSelect(newSelection);
      return newSelection;
    });
  };

  const clearSelection = () => {
    setSelectedSeats([]);
    onSeatSelect([]);
  };

  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const getAvailableAmenities = () => {
    const amenities = new Set<string>();
    availableSeats.forEach(seat => {
      seat.amenities.forEach(amenity => amenities.add(amenity));
    });
    return Array.from(amenities);
  };

  return {
    selectedSeats,
    availableSeats,
    loading,
    filters,
    totalPrice,
    selectSeat,
    clearSelection,
    setFilters,
    getAvailableAmenities
  };
};
