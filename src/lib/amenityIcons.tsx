import React from 'react';
import { 
  Wifi, 
  Monitor, 
  Coffee, 
  Wind, 
  Volume2, 
  Mic, 
  Zap, 
  Lock, 
  Clock, 
  Armchair,
  Car,
  Printer,
  Users,
  Tv,
  Projector,
  Utensils,
  Phone,
  Shield,
  Sun,
  Moon,
  BookOpen,
  LucideIcon
} from 'lucide-react';

export const AMENITY_ICONS: Record<string, LucideIcon> = {
  'WiFi': Wifi,
  'Wi-Fi': Wifi,
  'Internet': Wifi,
  'High-Speed Internet': Wifi,
  'Projector': Projector,
  'Projector & Screen': Projector,
  'Whiteboard': BookOpen,
  'Air Conditioning': Wind,
  'AC': Wind,
  'Coffee/Tea': Coffee,
  'Coffee': Coffee,
  'Refreshments': Coffee,
  'Sound System': Volume2,
  'Audio System': Volume2,
  'Microphone': Mic,
  'Power Outlets': Zap,
  'Power': Zap,
  'Locker Storage': Lock,
  'Lockers': Lock,
  'Storage': Lock,
  '24/7 Access': Clock,
  'Extended Hours': Moon,
  'Furnished': Armchair,
  'Parking': Car,
  'Dedicated Parking': Car,
  'Printing': Printer,
  'Printing Credits': Printer,
  'Reception': Users,
  'TV': Tv,
  'Display': Tv,
  'Catering': Utensils,
  'Lunch': Utensils,
  'Breakfast': Utensils,
  'Phone': Phone,
  'Security': Shield,
  'Natural Light': Sun,
};

export const DEFAULT_RESOURCE_IMAGES: Record<string, string> = {
  'training-room': 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=600&h=400&fit=crop',
  'meeting-room': 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop',
  'private-office': 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=600&h=400&fit=crop',
  'coworking': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop',
};

export const getAmenityIcon = (amenity: string): LucideIcon => {
  // Try exact match first
  if (AMENITY_ICONS[amenity]) {
    return AMENITY_ICONS[amenity];
  }
  
  // Try case-insensitive partial match
  const lowerAmenity = amenity.toLowerCase();
  for (const [key, icon] of Object.entries(AMENITY_ICONS)) {
    if (lowerAmenity.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerAmenity)) {
      return icon;
    }
  }
  
  // Default fallback
  return Zap;
};
