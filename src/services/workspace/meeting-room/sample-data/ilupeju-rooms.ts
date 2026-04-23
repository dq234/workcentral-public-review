
import { MeetingRoom } from "@/types/workspace";

// Sample meeting rooms for Ilupeju
export const ilupejuRooms: MeetingRoom[] = [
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
    images: ["/assets/images/placeholder.svg"],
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
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  }
];
