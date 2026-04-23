
// Sample data for testing and production setup
export const sampleOfficeSuites = [
  {
    id: 'office-suite-1',
    name: 'Executive Suite A',
    suite_number: 'A101',
    description: 'Premium executive office suite with panoramic city views and modern amenities',
    location_name: 'Lagos Main Office',
    location_id: 'lagos-main',
    capacity: 8,
    size_sqft: 500,
    price_monthly: 250000,
    amenities: ['High-speed WiFi', 'Conference table', 'Whiteboard', 'Air conditioning', 'Reception area'],
    features: ['Private bathroom', 'Kitchenette', 'Storage space', 'Reception area', '24/7 Access'],
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800'
    ],
    status: 'available'
  },
  {
    id: 'office-suite-2',
    name: 'Startup Suite B',
    suite_number: 'B205',
    description: 'Affordable office space perfect for growing startups and small teams',
    location_name: 'Ikeja Tech Hub',
    location_id: 'ikeja-tech',
    capacity: 4,
    size_sqft: 300,
    price_monthly: 150000,
    amenities: ['High-speed WiFi', 'Desk space', 'Shared conference room access', 'Printing'],
    features: ['Shared kitchen', 'Printing services', '24/7 access', 'Parking'],
    images: [
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800'
    ],
    status: 'available'
  },
  {
    id: 'office-suite-3',
    name: 'Corporate Suite C',
    suite_number: 'C301',
    description: 'Large corporate office with multiple rooms and dedicated facilities',
    location_name: 'Victoria Island Center',
    location_id: 'vi-center',
    capacity: 12,
    size_sqft: 800,
    price_monthly: 400000,
    amenities: ['High-speed WiFi', 'Multiple rooms', 'Conference facilities', 'Reception', 'Security'],
    features: ['Private entrance', 'Executive restroom', 'Pantry', 'Storage rooms', 'Parking spaces'],
    images: [
      'https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800',
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800'
    ],
    status: 'available'
  }
];

export const sampleMeetingRooms = [
  {
    id: 'startup-room',
    room_name: 'The Start Up Room',
    description: '30 Man Training Room at Alaka Estate, Surulere, Lagos. Large training space perfect for workshops and seminars.',
    location_name: 'Alaka Estate Hub',
    location_id: 'lagos-alaka',
    capacity: 30,
    hourly_rate: 30000,
    amenities: ['Air Conditioning', 'WiFi on request', 'Projector', 'Writing Board', '8 Restrooms'],
    equipment: ['75" Display', 'Wireless microphone', 'Speaker system', 'Laptop connectivity'],
    features: ['Natural lighting', 'Sound proof', 'Climate control', 'Catering setup'],
    images: [
      '/assets/images/rooms/startup-room/IMG_5867.jpeg',
      '/assets/images/rooms/startup-room/IMG_5870.jpeg',
      '/assets/images/rooms/startup-room/IMG_5877.jpeg',
      '/assets/images/rooms/startup-room/IMG_5875.jpeg'
    ],
    status: 'available',
    room_type: 'conference'
  },
  {
    id: 'meeting-room-2',
    room_name: 'Huddle Room Beta',
    description: 'Intimate meeting space perfect for small team discussions and quick meetings',
    location_name: 'Ikeja Tech Hub',
    location_id: 'ikeja-tech',
    capacity: 4,
    hourly_rate: 2500,
    amenities: ['TV screen', 'Whiteboard', 'Air conditioning', 'WiFi'],
    equipment: ['55" TV', 'HDMI cable', 'Markers', 'Note pads'],
    features: ['Quiet environment', 'Natural lighting', 'Comfortable seating'],
    images: [
      'https://images.unsplash.com/photo-1541746972996-4e0b0f93e586?w=800',
      'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800'
    ],
    status: 'available',
    room_type: 'huddle'
  },
  {
    id: 'meeting-room-3',
    room_name: 'Board Room Gamma',
    description: 'Executive boardroom for high-level meetings and presentations',
    location_name: 'Victoria Island Center',
    location_id: 'vi-center',
    capacity: 16,
    hourly_rate: 8000,
    amenities: ['Large display', 'Video conferencing', 'Executive seating', 'Catering', 'WiFi'],
    equipment: ['85" Interactive display', 'Conference phone', 'Document camera', 'Sound system'],
    features: ['Executive furniture', 'Premium lighting', 'Climate control', 'Privacy'],
    images: [
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800',
      'https://images.unsplash.com/photo-1582653291997-079a1c04e5a1?w=800'
    ],
    status: 'available',
    room_type: 'boardroom'
  }
];

export const sampleCoworkingSpaces = [
  {
    id: 'coworking-1',
    location_name: 'Lagos Main Office',
    location_id: 'lagos-main',
    description: 'Open workspace with hot desk options and collaborative environment',
    hourly_rate: 1500,
    daily_rate: 7500,
    weekly_rate: 37500,
    monthly_rate: 120000,
    amenities: ['High-speed WiFi', 'Printing', 'Coffee', 'Meeting rooms', 'Phone booths'],
    images: [
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800'
    ],
    status: 'available'
  },
  {
    id: 'coworking-2',
    location_name: 'Ikeja Tech Hub',
    location_id: 'ikeja-tech',
    description: 'Tech-focused coworking space with startup community and networking events',
    hourly_rate: 1200,
    daily_rate: 6000,
    weekly_rate: 30000,
    monthly_rate: 97500,
    amenities: ['High-speed WiFi', 'Dev tools', 'Event space', 'Mentorship', 'Networking'],
    images: [
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800',
      'https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800'
    ],
    status: 'available'
  },
  {
    id: 'coworking-3',
    location_name: 'Victoria Island Center',
    location_id: 'vi-center',
    description: 'Premium coworking space in business district with executive services',
    hourly_rate: 2250,
    daily_rate: 10500,
    weekly_rate: 52500,
    monthly_rate: 180000,
    amenities: ['Premium WiFi', 'Business services', 'Concierge', 'Executive lounge', 'Catering'],
    images: [
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'
    ],
    status: 'available'
  }
];

// Production database setup data
export const productionOfficeData = {
  locations: [
    {
      id: 'lagos-main',
      name: 'Lagos Main Office',
      address: '123 Business District, Lagos Island, Lagos',
      description: 'Our flagship location in the heart of Lagos business district'
    },
    {
      id: 'ikeja-tech',
      name: 'Ikeja Tech Hub',
      address: '456 Tech Avenue, Computer Village, Ikeja, Lagos',
      description: 'Technology-focused workspace in the vibrant tech community'
    },
    {
      id: 'vi-center',
      name: 'Victoria Island Center',
      address: '789 Corporate Plaza, Victoria Island, Lagos',
      description: 'Premium business center for executive and corporate needs'
    }
  ]
};
