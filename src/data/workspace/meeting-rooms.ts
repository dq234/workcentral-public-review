import { MeetingRoom } from "@/types/workspace";

export const realMeetingRooms: MeetingRoom[] = [
  {
    id: "raising-star-room",
    name: "The Raising Star Room",
    room_name: "The Raising Star Room",
    room_type: "meeting",
    capacity: 8,
    hourly_rate: 15000,
    description: "8 Man Meeting Room at Alaka Estate, Surulere, Lagos. Very accessible location in Surulere with professional amenities.",
    location: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos",
    location_id: "lagos-alaka",
    location_name: "Alaka Estate Hub",
    features: [
      "Very Accessible Location in Surulere",
      "Air Conditioning",
      "Access to Wifi for the Host only",
      "Good Quality Equipment- Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables",
      "Access to 2 conveniences (1 for male| 1 for Female)",
      "Electricity Sockets strategically located around the rooms",
      "Parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi for Host",
      "Projector",
      "Writing Board",
      "Comfortable Seating",
      "Power Outlets",
      "Parking",
      "Restrooms"
    ],
    equipment: ["Projector", "Writing Board", "Conference Table", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  },
  {
    id: "entrepreneur-room",
    name: "The Entrepreneur Room",
    room_name: "The Entrepreneur Room",
    room_type: "meeting",
    capacity: 6,
    hourly_rate: 10000,
    description: "6 Man Meeting And Training Room at Ogunlana Drive, Surulere, Lagos. Perfect for small team meetings and training sessions.",
    location: "#8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere, Lagos",
    location_id: "lagos-ogunlana",
    location_name: "Ogunlana Hub",
    features: [
      "Very Accessible Location in Surulere",
      "Air Conditioning",
      "Good Quality Equipment- Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections)",
      "Access to conveniences",
      "Electricity Sockets strategically located around the rooms",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request",
      "Projector",
      "Writing Board"
    ],
    equipment: ["Projector", "Writing Board", "Conference Table", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  },
  {
    id: "ai-room",
    name: "The AI Room",
    room_name: "The AI Room", 
    room_type: "meeting",
    capacity: 10,
    hourly_rate: 10000,
    description: "10 Man Meeting & Training Room at Ilupeju, Lagos. Modern meeting space with flexible setup options.",
    location: "#9b, Tinubu Road, Ilupeju, Lagos",
    location_id: "lagos-ilupeju",
    location_name: "Ilupeju Hub",
    features: [
      "Very Accessible Location in Ilupeju",
      "Air Conditioning",
      "Good Quality Equipment- Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections)",
      "Access to conveniences",
      "Electricity Sockets strategically located around the rooms",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi on request",
      "Coffee & Snacks on request", 
      "Printing on request",
      "Food on request",
      "Projector",
      "Writing Board"
    ],
    equipment: ["Projector", "Writing Board", "Conference Table", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  }
];

export const realTrainingRooms: MeetingRoom[] = [
  {
    id: "consulting-room",
    name: "The Consulting Room",
    room_name: "The Consulting Room",
    room_type: "training",
    capacity: 10,
    hourly_rate: 15000,
    description: "10 Man Meeting Room at Ilupeju, Lagos. Professional consulting space with breakout capabilities.",
    location: "#9b, Tinubu Road, Ilupeju, Lagos",
    location_id: "lagos-ilupeju", 
    location_name: "Ilupeju Hub",
    features: [
      "Very Accessible Location in Ilupeju",
      "Air Conditioning",
      "Access to Wifi",
      "Good Quality Equipment- Projector",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break out into different sections)",
      "Access conveniences",
      "Electricity Sockets strategically located around the rooms",
      "Adequate parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi Access",
      "Projector",
      "Restrooms",
      "Parking",
      "Power Outlets",
      "Affordable printing on request",
      "Food and refreshments on request"
    ],
    equipment: ["Projector", "Tables", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  },
  {
    id: "startup-room",
    name: "The Start Up Room",
    room_name: "The Start Up Room",
    room_type: "training",
    capacity: 30,
    hourly_rate: 30000,
    description: "30 Man Training Room at Alaka Estate, Surulere, Lagos. Large training space perfect for workshops and seminars.",
    location: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos",
    location_id: "lagos-alaka",
    location_name: "Alaka Estate Hub",
    features: [
      "Very Accessible Location in Surulere",
      "Air Conditioning",
      "Good Quality Equipment- Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections)",
      "Access to 8 conveniences (4for male| 4for Female)",
      "Electricity Sockets strategically located around the rooms",
      "Parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request",
      "Projector",
      "Writing Board",
      "8 Restrooms"
    ],
    equipment: ["Projector", "Writing Board", "Tables", "Chairs"],
    images: [
      "/assets/images/rooms/startup-room/IMG_5867.jpeg",
      "/assets/images/rooms/startup-room/IMG_5870.jpeg",
      "/assets/images/rooms/startup-room/IMG_5877.jpeg",
      "/assets/images/rooms/startup-room/IMG_5875.jpeg"
    ],
    gallery: {
      items: [
        { type: 'image', url: '/assets/images/rooms/startup-room/IMG_5867.jpeg', order: 0 },
        { type: 'image', url: '/assets/images/rooms/startup-room/IMG_5870.jpeg', order: 1 },
        { type: 'image', url: '/assets/images/rooms/startup-room/IMG_5877.jpeg', order: 2 },
        { type: 'image', url: '/assets/images/rooms/startup-room/IMG_5875.jpeg', order: 3 },
        { type: 'video', url: 'https://hlfjigpwjrxxjowzealr.supabase.co/storage/v1/object/public/room-media/videos/startup-room/IMG_5872.mov', order: 4 },
      ],
      hero_index: 0,
    },
    status: "available",
    availability: {}
  },
  {
    id: "knowledge-room",
    name: "The Knowledge Room",
    room_name: "The Knowledge Room",
    room_type: "training",
    capacity: 65,
    hourly_rate: 40000,
    description: "65 Man Conference Room at Alaka Estate, Surulere, Lagos. Large conference facility for major events and training programs.",
    location: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos",
    location_id: "lagos-alaka",
    location_name: "Alaka Estate Hub",
    features: [
      "Very Accessible Location in Surulere",
      "Air Conditioning",
      "Good Quality Equipment- Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections)",
      "Access to 8 conveniences (4for male| 4for Female)",
      "Electricity Sockets strategically located around the rooms",
      "Parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request",
      "Projector",
      "Writing Board",
      "8 Restrooms"
    ],
    equipment: ["Projector", "Writing Board", "Tables", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  },
  {
    id: "harvest-room",
    name: "The Harvest Room",
    room_name: "The Harvest Room",
    room_type: "training",
    capacity: 30,
    hourly_rate: 30000,
    description: "30 Man Training Room at Ilupeju, Lagos. Strategically located training facility with excellent connectivity.",
    location: "#9b Tinubu Rd, Ilupeju, Lagos",
    location_id: "lagos-ilupeju",
    location_name: "Ilupeju Hub",
    features: [
      "Very Accessible Location close to Ikeja, Shomolu, Oshodi, Surulere, Mushin and Yaba",
      "Air Conditioning",
      "Good Quality Equipment- TV/Projectors & Writing Board",
      "Dedicated Point of Contact",
      "Comfortable Chairs and Tables for Delegates (Ability to break-out into different sections if required)",
      "Access to 6 conveniences (3 for male| 3 for Female)",
      "Electricity Sockets strategically located around the rooms",
      "Parking space",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "WiFi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request",
      "TV",
      "Projector",
      "Writing Board",
      "6 Restrooms"
    ],
    equipment: ["TV", "Projector", "Writing Board", "Tables", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  }
];

export const getAllMeetingRooms = () => {
  return [...realMeetingRooms, ...realTrainingRooms];
};

export const getMeetingRoomsByType = (roomType: 'meeting' | 'training') => {
  if (roomType === 'meeting') return realMeetingRooms;
  if (roomType === 'training') return realTrainingRooms;
  return [];
};

export const getMeetingRoomsByLocation = (locationId: string) => {
  const allRooms = getAllMeetingRooms();
  if (locationId === 'all') return allRooms;
  return allRooms.filter(room => room.location_id === locationId);
};
