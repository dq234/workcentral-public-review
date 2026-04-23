import { CoworkingSpace } from "@/types/workspace";

export const realCoworkingSpaces: CoworkingSpace[] = [
  // Lagos Locations
  {
    id: "ogunlana-coworking",
    name: "Ogunlana Hub Coworking",
    location: "Ogunlana Drive, Surulere, Lagos",
    location_id: "lagos-ogunlana",
    location_name: "Ogunlana Hub",
    capacity: 50,
    hourly_rate: 1500,
    daily_rate: 7500,
    weekly_rate: 30000,
    monthly_rate: 75000,
    price_per_day: 7500,
    price_per_week: 30000,
    price_per_month: 75000,
    amenities: [
      "High-speed WiFi",
      "Air Conditioning", 
      "Power Supply",
      "Printing Services",
      "Coffee/Tea",
      "Meeting Room Access",
      "Reception Services"
    ],
    images: ["/assets/images/placeholder.svg"],
    description: "Professional coworking space in the heart of Surulere with modern amenities and flexible workspace options.",
    operating_hours: "Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed",
    status: "available",
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  },
  {
    id: "alaka-coworking", 
    name: "Alaka Estate Coworking",
    location: "Alaka Estate, Surulere, Lagos",
    location_id: "lagos-alaka",
    location_name: "Alaka Estate Hub",
    capacity: 10,
    hourly_rate: 2250,
    daily_rate: 15000,
    weekly_rate: 67500,
    monthly_rate: 150000,
    price_per_day: 15000,
    price_per_week: 67500,
    price_per_month: 150000,
    amenities: [
      "High-speed WiFi",
      "Air Conditioning",
      "Premium Location",
      "Power Supply", 
      "Printing Services",
      "Coffee/Tea",
      "Meeting Room Access",
      "Reception Services",
      "Parking Space"
    ],
    images: ["/assets/images/placeholder.svg"],
    description: "Premium coworking space in Alaka Estate with excellent connectivity and professional atmosphere.",
    operating_hours: "Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed",
    status: "available",
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  },
  {
    id: "ilupeju-coworking",
    name: "Ilupeju Hub Coworking", 
    location: "Ilupeju, Lagos",
    location_id: "lagos-ilupeju",
    location_name: "Ilupeju Hub",
    capacity: 40,
    hourly_rate: 1500,
    daily_rate: 11250,
    weekly_rate: 52500,
    monthly_rate: 112500,
    price_per_day: 11250,
    price_per_week: 52500,
    price_per_month: 112500,
    amenities: [
      "High-speed WiFi",
      "Air Conditioning",
      "Strategic Location",
      "Power Supply",
      "Printing Services", 
      "Coffee/Tea",
      "Meeting Room Access",
      "Reception Services",
      "Parking Space"
    ],
    images: ["/assets/images/placeholder.svg"],
    description: "Accessible coworking space in Ilupeju with great connectivity to major Lagos areas.",
    operating_hours: "Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed",
    status: "available",
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  },
  {
    id: "lekki-coworking",
    name: "Lekki Phase 1 Hub",
    location: "Lekki Phase 1, Lagos", 
    location_id: "lagos-lekki",
    location_name: "Lekki Phase 1 Hub",
    capacity: 80,
    hourly_rate: 2250,
    daily_rate: 15000,
    weekly_rate: 60000,
    monthly_rate: 150000,
    price_per_day: 15000,
    price_per_week: 60000,
    price_per_month: 150000,
    amenities: [
      "High-speed WiFi",
      "Air Conditioning",
      "Premium Location",
      "Power Supply",
      "Printing Services",
      "Coffee/Tea", 
      "Meeting Room Access",
      "Reception Services",
      "Parking Space"
    ],
    images: ["/assets/images/placeholder.svg"],
    description: "Premium coworking space in the heart of Lekki business district.",
    operating_hours: "Currently Unavailable",
    status: "maintenance",
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  },

  // Port Harcourt Locations
  {
    id: "ph-hub-glass-house",
    name: "PH Hub Glass House",
    location: "Port Harcourt, Rivers State",
    location_id: "portharcourt-gra",
    location_name: "Glass House Hub",
    capacity: 20,
    daily_rate: 7500,
    weekly_rate: 75000,
    monthly_rate: 150000,
    price_per_day: 7500,
    price_per_week: 75000,
    price_per_month: 150000,
    amenities: [
      "High-speed WiFi",
      "Air Conditioning",
      "Premium Glass Architecture",
      "Power Supply",
      "Printing Services",
      "Coffee/Tea",
      "Meeting Room Access",
      "Reception Services",
      "Executive Environment"
    ],
    images: ["/assets/images/placeholder.svg"],
    description: "Premium glass house coworking space in Port Harcourt for executive professionals.",
    operating_hours: "Mon-Fri: 8AM-6PM, Sat: 10AM-4PM, Sun: Closed",
    status: "available",
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  }
];

export const getCoworkingSpacesByLocation = (locationId: string) => {
  if (locationId === 'all') return realCoworkingSpaces;
  return realCoworkingSpaces.filter(space => space.location_id === locationId);
};

export const getAvailableCoworkingSpaces = () => {
  return realCoworkingSpaces.filter(space => space.status === 'available');
};
