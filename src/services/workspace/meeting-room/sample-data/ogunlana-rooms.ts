
import { MeetingRoom } from "@/types/workspace";

// Sample meeting rooms for Ogunlana Drive, Surulere
export const ogunlanaRooms: MeetingRoom[] = [
  {
    id: "ogunlana-meeting-1",
    name: "The Entrepreneur Room",
    room_name: "The Entrepreneur Room",
    room_type: "meeting",
    capacity: 6,
    hourly_rate: 7500,
    description: "6 Man Meeting And Training Room at Ogunlana Drive, Surulere",
    location: "Ogunlana Hub",
    location_id: "lagos-ogunlana",
    location_name: "Ogunlana Hub",
    features: [
      "Very Accessible Location in Surulere",
      "Good Quality Equipment- Projectors & Writing Board",
      "Comfortable Chairs",
      "Electricity Sockets strategically located around the rooms",
      "Uninterrupted power supply"
    ],
    amenities: [
      "Air Conditioning",
      "Dedicated Point of Contact",
      "Access to conveniences",
      "Wifi on request",
      "Coffee & Snacks on request",
      "Printing on request",
      "Food on request"
    ],
    equipment: ["Projectors", "Writing Board", "Chairs"],
    images: ["/assets/images/placeholder.svg"],
    status: "available",
    availability: {}
  }
];
