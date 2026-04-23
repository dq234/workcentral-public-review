
import { MeetingRoom } from "@/types/workspace";

// Authoritative room data source with correct pricing
export const rooms: MeetingRoom[] = [
  // Alaka Estate Hub rooms
  {
    id: "550e8400-e29b-41d4-a716-446655440010",
    name: "The Raising Star Room",
    room_name: "The Raising Star Room",
    room_type: "meeting",
    capacity: 8,
    hourly_rate: 15000,
    description: "A dynamic meeting space designed for emerging businesses and collaborative sessions. Perfect for small teams and startup meetings.",
    location: "Alaka Estate Hub",
    location_id: "alaka-estate-surulere",
    location_name: "Alaka Estate Hub",
    features: [
      "Modern Conference Table",
      "Comfortable Seating", 
      "Professional Ambiance",
      "Flexible Layout"
    ],
    amenities: [
      "WiFi",
      "Air Conditioning",
      "Power Outlets",
      "Natural Light",
      "Projector Ready",
      "Whiteboard"
    ],
    equipment: ["Projector", "Whiteboard", "Conference Table"],
    images: ["/lovable-uploads/64ab3d7d-4179-44e9-89f2-7a673d2fd663.png"],
    status: "available",
    availability: {}
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440011",
    name: "The Start Up Room",
    room_name: "The Start Up Room",
    room_type: "meeting",
    capacity: 40,
    hourly_rate: 30000,
    description: "Modern executive meeting room perfect for startups and business presentations. Features professional boardroom setup with high-end conference table and ergonomic chairs.",
    location: "Alaka Estate Hub",
    location_id: "alaka-estate-surulere",
    location_name: "Alaka Estate Hub",
    features: [
      "Executive Boardroom Table",
      "Ergonomic Chairs",
      "Professional Lighting",
      "Modern Interior"
    ],
    amenities: [
      "WiFi",
      "Air Conditioning", 
      "Power Outlets",
      "Natural Light",
      "Projector Ready",
      "Whiteboard"
    ],
    equipment: ["Projector", "Whiteboard", "Executive Table"],
    images: [
      "/assets/images/rooms/startup-room/IMG_5867.jpeg",
      "/assets/images/rooms/startup-room/IMG_5870.jpeg",
      "/assets/images/rooms/startup-room/IMG_5877.jpeg",
      "/assets/images/rooms/startup-room/IMG_5875.jpeg"
    ],
    status: "available",
    availability: {}
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440012",
    name: "The Knowledge Room",
    room_name: "The Knowledge Room",
    room_type: "training",
    capacity: 100,
    hourly_rate: 40000,
    description: "Sophisticated training room with advanced AV capabilities. Perfect for workshops, seminars, and knowledge sharing sessions with large groups.",
    location: "Alaka Estate Hub",
    location_id: "alaka-estate-surulere",
    location_name: "Alaka Estate Hub",
    features: [
      "Premium Conference Table",
      "Executive Chairs",
      "Professional AV Setup",
      "Pull-down Screen"
    ],
    amenities: [
      "WiFi",
      "Air Conditioning",
      "Projector",
      "Pull-down Screen",
      "Power Outlets",
      "Natural Light"
    ],
    equipment: ["Projector", "Pull-down Screen", "AV System"],
    images: [
      "/lovable-uploads/1485a5ed-91bf-458f-9103-eef3db8e6524.png",
      "/lovable-uploads/02dc35d3-c55a-477f-896b-4bac9c83531a.png"
    ],
    status: "available",
    availability: {}
  },
  // Ilupeju Hub rooms
  {
    id: "consulting-room-ilupeju",
    name: "The Consulting Room",
    room_name: "The Consulting Room",
    room_type: "meeting",
    capacity: 10,
    hourly_rate: 15000,
    description: "10 Man Meeting Room at Ilupeju, Lagos",
    location: "Ilupeju Hub",
    location_id: "lagos-ilupeju",
    location_name: "Ilupeju Hub",
    features: [
      "Very Accessible Location in Ilupeju",
      "Good Quality Equipment- Projector",
      "Comfortable Chairs and Tables for Delegates (Ability to break out into different sections)",
      "Electricity Sockets strategically located around the rooms",
      "Adequate parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "Access to Wifi",
      "Dedicated Point of Contact",
      "Access conveniences",
      "Affordable printing on request",
      "Food and refreshments on request"
    ],
    equipment: ["Projector", "Tables", "Chairs"],
    images: ["/lovable-uploads/placeholder.svg"],
    status: "available",
    availability: {}
  },
  {
    id: "harvest-hall-ilupeju",
    name: "The Harvest Hall",
    room_name: "The Harvest Hall",
    room_type: "training",
    capacity: 30,
    hourly_rate: 30000,
    description: "30 Man Training Room at Ilupeju, Lagos",
    location: "Ilupeju Hub",
    location_id: "lagos-ilupeju",
    location_name: "Ilupeju Hub",
    features: [
      "Very Accessible Location close to Ikeja, Shomolu, Oshodi, Surulere, Mushin and Yaba",
      "Good Quality Equipment- TV/Projectors & Writing Board",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections if required)",
      "Electricity Sockets strategically located around the rooms",
      "Parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "Dedicated Point of Contact",
      "Access to 6 conveniences (3 for male, 3 for Female)",
      "Wifi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request"
    ],
    equipment: ["TV", "Projectors", "Writing Board"],
    images: ["/lovable-uploads/placeholder.svg"],
    status: "available",
    availability: {}
  }
];

// Helper functions
export const getRoomById = (id: string): MeetingRoom | undefined => {
  return rooms.find(room => room.id === id);
};

export const getRoomsByLocation = (locationId: string): MeetingRoom[] => {
  return rooms.filter(room => room.location_id === locationId);
};

export const getRoomsByType = (roomType: 'meeting' | 'training'): MeetingRoom[] => {
  return rooms.filter(room => room.room_type === roomType);
};

export const getAvailableRooms = (): MeetingRoom[] => {
  return rooms.filter(room => room.status === 'available');
};
