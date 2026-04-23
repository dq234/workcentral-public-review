export interface LocationHub {
  id: string;
  workspaceLocationId: string; // UUID from workspace_locations table
  name: string;
  city: string;
  address: string;
  status: 'available' | 'coming-soon' | 'full' | 'maintenance' | 'unavailable';
  coordinates?: {
    lat: number;
    lng: number;
  };
  amenities: string[];
  operatingHours: string;
  businessHours?: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  contactInfo?: {
    phone: string;
    email: string;
  };
}

export const locationHubs: LocationHub[] = [
  // Lagos - Available Hubs (Alaka Estate first)
  {
    id: 'alaka-estate-surulere',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Alaka Estate Hub',
    city: 'Lagos',
    address: '#5, Alhaji Tokan St, Alaka Estate, Surulere, Lagos, Nigeria',
    status: 'available',
    coordinates: { lat: 6.5044, lng: 3.3650 },
    amenities: ['Parking', 'Security', 'Reception', 'WiFi', 'Air Conditioning', 'Power Backup'],
    operatingHours: 'Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed',
    businessHours: {
      weekdays: '8:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    },
    contactInfo: {
      phone: '+2347043303377 | +2342018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'lagos-ogunlana',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Ogunlana Hub',
    city: 'Lagos',
    address: '#8, Ayinde Giwa St, Off Ogunlana Dr, Surulere, Lagos, Nigeria',
    status: 'available',
    coordinates: { lat: 6.5027, lng: 3.3736 },
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security', 'Power Backup'],
    operatingHours: 'Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed',
    businessHours: {
      weekdays: '8:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    },
    contactInfo: {
      phone: '+2347043303377 | +2342018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'lagos-ilupeju',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440003',
    name: 'Ilupeju Hub',
    city: 'Lagos',
    address: '#9B, Tinubu Road, Ilupeju, Lagos, Nigeria',
    status: 'available',
    coordinates: { lat: 6.5500, lng: 3.3500 },
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security', 'Power Backup', 'Restaurant'],
    operatingHours: 'Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed',
    businessHours: {
      weekdays: '8:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    },
    contactInfo: {
      phone: '+2347043303377 | +2342018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  
  // Port Harcourt Locations
  {
    id: 'portharcourt-workcafe',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440010',
    name: 'PH WorkCafe',
    city: 'Port Harcourt',
    address: 'Port Harcourt, Rivers State, Nigeria',
    status: 'unavailable',
    coordinates: { lat: 4.8156, lng: 7.0498 },
    amenities: ['High-speed WiFi', 'Parking', 'Security', 'Power Backup'],
    operatingHours: 'Currently Unavailable',
    businessHours: {
      weekdays: '8:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    },
    contactInfo: {
      phone: '+2347043303377 | +2342018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'portharcourt-gra',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440012',
    name: 'Glass House Hub',
    city: 'Port Harcourt',
    address: 'Workcentral, Glass House, Rivers State ICT Department, Opposite Pleasure Park, Aba Express Way, Port Harcourt, Rivers State, Nigeria',
    status: 'available',
    coordinates: { lat: 4.8156, lng: 7.0498 },
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security', 'Power Backup', 'Premium Area'],
    operatingHours: 'Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed',
    businessHours: {
      weekdays: '8:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    },
    contactInfo: {
      phone: '+2347043303377 | +2342018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  
  // Abuja - Coming Soon
  {
    id: 'abuja-central',
    workspaceLocationId: '', // Not yet provisioned
    name: 'Abuja Hub',
    city: 'Abuja',
    address: 'Central Business District, Abuja FCT',
    status: 'coming-soon',
    coordinates: { lat: 9.0765, lng: 7.3986 },
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security', 'Power Backup'],
    operatingHours: 'Expanding'
  },
  
  // Kaduna - Coming Soon
  {
    id: 'kaduna-central',
    workspaceLocationId: '', // Not yet provisioned
    name: 'Kaduna Hub',
    city: 'Kaduna',
    address: 'Kaduna, Nigeria',
    status: 'coming-soon',
    coordinates: { lat: 10.5264, lng: 7.4388 },
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security', 'Power Backup'],
    operatingHours: 'Expanding'
  },
  
  // Lagos - Coming Soon/Full
  {
    id: 'lagos-vi',
    workspaceLocationId: 'f1d0a92d-b4f2-4a1d-bc84-43b765ae8a0b',
    name: 'Victoria Island',
    city: 'Lagos',
    address: 'Victoria Island, Lagos',
    status: 'coming-soon',
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security'],
    operatingHours: 'Expanding'
  },
  {
    id: 'lagos-lekki',
    workspaceLocationId: '550e8400-e29b-41d4-a716-446655440013',
    name: 'Lekki Phase 1',
    city: 'Lagos',
    address: 'Lekki Phase 1, Lagos',
    status: 'unavailable',
    amenities: ['High-speed WiFi', 'Parking', '24/7 Security'],
    operatingHours: 'Currently Unavailable'
  }
];

export const getAvailableLocations = () => {
  return locationHubs.filter(hub => hub.status === 'available');
};

export const getLocationsByCity = (city: string) => {
  return locationHubs.filter(hub => hub.city.toLowerCase() === city.toLowerCase());
};

export const getLocationById = (id: string) => {
  return locationHubs.find(hub => hub.id === id);
};

// Get all unique cities for the location selector
export const getUniqueCities = () => {
  const cities = [...new Set(locationHubs.map(hub => hub.city))];
  // Priority order: Lagos, Port Harcourt, Abuja, Kaduna, then others
  const priorityOrder = ['Lagos', 'Port Harcourt', 'Abuja', 'Kaduna'];
  return cities.sort((a, b) => {
    const aIndex = priorityOrder.indexOf(a);
    const bIndex = priorityOrder.indexOf(b);
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
};
