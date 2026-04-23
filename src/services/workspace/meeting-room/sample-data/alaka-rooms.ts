
import { MeetingRoom } from "@/types/workspace";
import { ResourceGallery } from "@/types/media";

// Sample meeting rooms for Alaka Estate, Surulere
export const alakaRooms: MeetingRoom[] = [
  {
    id: "alaka-meeting-1",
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
    images: ["/assets/images/64ab3d7d-4179-44e9-89f2-7a673d2fd663.png"],
    status: "available",
    availability: {}
  },
  {
    id: "alaka-meeting-2",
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
    id: "alaka-training-1",
    name: "The Knowledge Room",
    room_name: "The Knowledge Room",
    room_type: "training",
    capacity: 100,
    hourly_rate: 40000,
    description: "Sophisticated executive meeting room with advanced AV capabilities. Perfect for high-level meetings, presentations, and knowledge sharing sessions.",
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
      "/assets/images/rooms/knowledge-room/IMG_5959.jpeg",
      "/assets/images/rooms/knowledge-room/IMG_5958.jpeg",
      "/assets/images/rooms/knowledge-room/IMG_5961.jpeg",
      "/assets/images/rooms/knowledge-room/deeb5414.jpeg"
    ],
    gallery: {
      items: [
        { type: 'image', url: '/assets/images/rooms/knowledge-room/IMG_5959.jpeg', order: 0 },
        { type: 'image', url: '/assets/images/rooms/knowledge-room/IMG_5958.jpeg', order: 1 },
        { type: 'image', url: '/assets/images/rooms/knowledge-room/IMG_5961.jpeg', order: 2 },
        { type: 'image', url: '/assets/images/rooms/knowledge-room/deeb5414.jpeg', order: 3 },
        { type: 'video', url: 'https://hlfjigpwjrxxjowzealr.supabase.co/storage/v1/object/public/room-media/videos/knowledge-room/IMG_3851.mov', order: 4 },
      ],
      hero_index: 0,
    },
    status: "available",
    availability: {}
  }
];
