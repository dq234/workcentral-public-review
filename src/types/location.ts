
export interface WorkspaceLocation {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  country: string;
  coordinates?: {
    lat: number;
    lng: number;
  } | null;
  description: string;
  amenities: string[];
  images: string[];
  contact_phone: string;
  contact_email: string;
  operating_hours: Record<string, { open: string; close: string }>;
  capacity: number;
  rating: number;
  featured: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  hours?: string; // Add missing property for mobile components
}

export interface WorkspaceService {
  id: string;
  name: string;
  service_type: 'meeting-room' | 'training-room' | 'coworking-space' | 'office-suite';
  location_id: string;
  capacity?: number;
  hourly_rate?: number;
  daily_rate?: number;
  weekly_rate?: number;
  monthly_rate?: number;
  amenities: string[];
  equipment: string[];
  images: string[];
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
  duration?: number; // Add missing property for mobile components
  price?: number; // Add missing property for mobile components
}
