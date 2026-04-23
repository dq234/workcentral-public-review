export interface LocationInfo {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  status: 'full_operations' | 'skeletal';
  services: string[];
  contact: {
    phone?: string;
    whatsapp?: string;
    email?: string;
  };
  hours?: string;
  googleMapsUrl?: string;
}

export const LOCATIONS: LocationInfo[] = [
  {
    id: 'lagos-surulere',
    name: 'Alaka Estate Hub (HQ)',
    address: '5 Alhaji Tokan Street, Alaka Estate',
    city: 'Surulere, Lagos',
    country: 'Nigeria',
    status: 'full_operations',
    services: ['coworking', 'private_offices', 'virtual_office', 'meeting_rooms', 'training_rooms', 'business_setup'],
    hours: 'Mon-Fri: 8am-6pm, Sat: 10am-4pm',
    googleMapsUrl: 'https://maps.google.com/?q=5+Alhaji+Tokan+Street,+Alaka+Estate,+Surulere,+Lagos',
    contact: {
      phone: '+234 2018880236',
      whatsapp: '+234 9162157000',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'lagos-ogunlana',
    name: 'Ogunlana Drive Hub',
    address: '8 Ayinde Giwa Street, Off Ogunlana Drive',
    city: 'Surulere, Lagos',
    country: 'Nigeria',
    status: 'full_operations',
    services: ['coworking', 'private_offices', 'virtual_office', 'meeting_rooms'],
    hours: 'Mon-Fri: 8am-6pm, Sat: 10am-4pm',
    googleMapsUrl: 'https://maps.google.com/?q=8+Ayinde+Giwa+Street,+Off+Ogunlana+Drive,+Surulere,+Lagos',
    contact: {
      phone: '+234 2018880236',
      whatsapp: '+234 9162157000',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'lagos-ilupeju',
    name: 'Ilupeju Hub',
    address: '9B Tinubu Road',
    city: 'Ilupeju, Lagos',
    country: 'Nigeria',
    status: 'full_operations',
    services: ['coworking', 'virtual_office', 'meeting_rooms'],
    hours: 'Mon-Fri: 8am-6pm, Sat: 10am-4pm',
    googleMapsUrl: 'https://maps.google.com/?q=9B+Tinubu+Road,+Ilupeju,+Lagos',
    contact: {
      phone: '+234 2018880236',
      whatsapp: '+234 9162157000',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'port-harcourt',
    name: 'Port Harcourt Hub',
    address: 'Rivers State ICT Department, Opposite Pleasure Park, Aba Express Way',
    city: 'Port Harcourt, Rivers State',
    country: 'Nigeria',
    status: 'full_operations',
    services: ['coworking', 'virtual_office', 'meeting_rooms', 'business_setup'],
    hours: 'Mon-Fri: 8am-6pm',
    googleMapsUrl: 'https://maps.google.com/?q=Rivers+State+ICT+Department,+Aba+Express+Way,+Port+Harcourt',
    contact: {
      phone: '+234 2018880236',
      whatsapp: '+234 9162157000',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'abuja',
    name: 'Abuja',
    address: 'Central Business District',
    city: 'Abuja',
    country: 'Nigeria',
    status: 'skeletal',
    services: ['virtual_office', 'business_setup'],
    contact: {
      phone: '+234 2018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'kaduna',
    name: 'Kaduna',
    address: 'Kaduna',
    city: 'Kaduna',
    country: 'Nigeria',
    status: 'skeletal',
    services: ['virtual_office', 'business_setup'],
    contact: {
      phone: '+234 2018880236',
      email: 'bookings@workcentral.ng'
    }
  },
  {
    id: 'usa',
    name: 'United States',
    address: 'Delaware Corporate Services',
    city: 'Wilmington, DE',
    country: 'United States',
    status: 'skeletal',
    services: ['us_incorporation', 'business_advisory'],
    contact: {
      email: 'us@workcentral.io'
    }
  }
];

export const getLocationById = (id: string) => LOCATIONS.find(loc => loc.id === id);
export const getActiveLocations = () => LOCATIONS.filter(loc => loc.status === 'full_operations');
export const getAllLocations = () => LOCATIONS;
