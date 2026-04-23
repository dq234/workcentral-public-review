
import { OfficeSpace, TrainingRoom } from '../types';
import suite100Img1 from "@/assets/suites/suite-100-1.png";
import suite100Img2 from "@/assets/suites/suite-100-2.png";
import suite100Img3 from "@/assets/suites/suite-100-3.png";
import suite100Img4 from "@/assets/suites/suite-100-4.png";
import suite101Img1 from "@/assets/suites/suite-101-1.png";

// Private Office Data
export const privateOffices: OfficeSpace[] = [
  // Lagos Locations - Alaka Estate Suites
  {
    id: "alaka-100",
    title: "Suite 100",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 500000,
      quarterly: 1350000,
      yearly: 5700000
    },
    capacity: "2-4 people",
    size: "25 sq.m",
    rating: 4.9,
    features: [
      "Furnished and dedicated private office space",
      "10 hrs meeting/conference room access monthly (120hrs/year)",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "Constant power supply",
      "Very fast internet",
      "Good cooling/air conditioning",
      "Receptionist/customer service personnel",
      "Office assistance",
      "Uniform security",
      "Conducive working environment",
      "Car park"
    ],
    available: true,
    imageUrl: suite100Img1
  },
  {
    id: "alaka-101",
    title: "Suite 101",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 370000,
      quarterly: 999000,
      yearly: 4218000
    },
    capacity: "2-3 people",
    size: "22 sq.m",
    rating: 4.8,
    features: [
      "Furnished private office with premium desk setup",
      "8 hrs meeting room access monthly",
      "Free accounting & CRM software",
      "Virtual office services",
      "24/7 power supply with backup",
      "High-speed fiber internet",
      "Central air conditioning",
      "Receptionist services",
      "Office assistance",
      "Professional security",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: suite101Img1
  },
  {
    id: "alaka-102",
    title: "Suite 102",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 450000,
      quarterly: 1215000,
      yearly: 5130000
    },
    capacity: "2-4 people",
    size: "20 sq.m",
    rating: 4.7,
    features: [
      "Furnished and dedicated private office space",
      "Virtual office services",
      "Constant power supply",
      "Very fast internet",
      "Good cooling/air conditioning",
      "Receptionist/customer service personnel",
      "Office assistance",
      "Uniform security",
      "Conducive working environment",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-103",
    title: "Suite 103",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 370000,
      quarterly: 999000,
      yearly: 4218000
    },
    capacity: "1-2 people",
    size: "18 sq.m",
    rating: 4.6,
    features: [
      "Compact private office with ergonomic furniture",
      "4 hrs meeting room access monthly",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Air conditioning",
      "Shared receptionist services",
      "Basic office assistance",
      "Security services",
      "Business address",
      "Shared parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-104",
    title: "Suite 104",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 450000,
      quarterly: 1215000,
      yearly: 5130000
    },
    capacity: "3-4 people",
    size: "24 sq.m",
    rating: 4.7,
    features: [
      "Furnished private office with modern decor",
      "6 hrs meeting room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office assistance",
      "24/7 security",
      "Professional business address",
      "Secure parking"
    ],
    available: false,
    availableFrom: "2024-01-15",
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-105",
    title: "Suite 105",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 370000,
      quarterly: 999000,
      yearly: 4218000
    },
    capacity: "4-6 people",
    size: "30 sq.m",
    rating: 4.9,
    features: [
      "Spacious corner office with premium furnishings",
      "12 hrs meeting room access monthly",
      "Complete business software suite",
      "Premium virtual office services",
      "Uninterrupted power with backup systems",
      "Ultra-fast fiber internet",
      "Zoned air conditioning",
      "Dedicated receptionist",
      "Priority office assistance",
      "Advanced security systems",
      "Prestigious business address",
      "Reserved parking spaces"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-106",
    title: "Suite 106",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 600000,
      quarterly: 1620000,
      yearly: 6840000
    },
    capacity: "2-3 people",
    size: "20 sq.m",
    rating: 4.6,
    features: [
      "Furnished private office",
      "5 hrs meeting room access monthly",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Air conditioning",
      "Reception services",
      "Basic office assistance",
      "Security services",
      "Business address",
      "Shared parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-107",
    title: "Suite 107",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 500000,
      quarterly: 1350000,
      yearly: 5700000
    },
    capacity: "3-5 people",
    size: "28 sq.m",
    rating: 4.8,
    features: [
      "Furnished executive office space",
      "8 hrs meeting room access monthly",
      "Free accounting & CRM software",
      "Virtual office services",
      "Constant power supply",
      "High-speed fiber internet",
      "Zoned air conditioning",
      "Professional reception services",
      "Priority office assistance",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking with dedicated spot"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-108",
    title: "Suite 108",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 700000,
      quarterly: 1890000,
      yearly: 7980000
    },
    capacity: "1-2 people",
    size: "16 sq.m",
    rating: 4.5,
    features: [
      "Compact private office",
      "4 hrs meeting room access monthly",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Air conditioning",
      "Shared reception services",
      "Basic office assistance",
      "Security services",
      "Business address",
      "Shared parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-109",
    title: "Suite 109",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 600000,
      quarterly: 1620000,
      yearly: 6840000
    },
    capacity: "2-4 people",
    size: "22 sq.m",
    rating: 4.7,
    features: [
      "Furnished private office",
      "6 hrs meeting room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Constant power supply",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office assistance",
      "24/7 security",
      "Professional business address",
      "Secure parking"
    ],
    available: false,
    availableFrom: "2024-02-01",
    imageUrl: "/placeholder.svg"
  },
  {
    id: "alaka-110",
    title: "Suite 110",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 600000,
      quarterly: 1620000,
      yearly: 6840000
    },
    capacity: "4-6 people",
    size: "32 sq.m",
    rating: 4.9,
    features: [
      "Premium corner office with city views",
      "12 hrs meeting room access monthly",
      "Complete business software suite",
      "Premium virtual office services",
      "Uninterrupted power with backup systems",
      "Ultra-fast fiber internet",
      "Zoned air conditioning",
      "Dedicated receptionist",
      "Priority office assistance",
      "Advanced security systems",
      "Prestigious business address",
      "Reserved parking spaces"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  
  // Ogunlana locations (Lagos)
  {
    id: "ogunlana-200",
    title: "Suite 200",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 300000,
      quarterly: 810000,
      yearly: 3420000
    },
    capacity: "3-5 people",
    size: "30 sq.m",
    rating: 4.8,
    features: [
      "Furnished and dedicated private office space",
      "8 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "Constant power supply",
      "Very fast internet",
      "Good cooling/air conditioning",
      "Receptionist/customer service personnel",
      "Office assistance",
      "Uniform security",
      "Conducive working environment",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ogunlana-201",
    title: "Suite 201",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 300000,
      quarterly: 810000,
      yearly: 3420000
    },
    capacity: "4-6 people",
    size: "35 sq.m",
    rating: 4.9,
    features: [
      "Furnished and dedicated private office space",
      "8 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "Constant power supply",
      "Very fast internet",
      "Good cooling/air conditioning",
      "Receptionist/customer service personnel",
      "Office assistance",
      "Uniform security",
      "Conducive working environment",
      "Car park"
    ],
    available: false,
    availableFrom: "2023-12-01",
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ogunlana-202",
    title: "Suite 202",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 300000,
      quarterly: 810000,
      yearly: 3420000
    },
    capacity: "2-3 people",
    size: "22 sq.m",
    rating: 4.7,
    features: [
      "Furnished mid-sized office",
      "5 hrs meeting room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Central air conditioning",
      "Reception services",
      "Office assistance",
      "Security services",
      "Business address",
      "Shared parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ogunlana-203",
    title: "Suite 203",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 250000,
      quarterly: 675000,
      yearly: 2850000
    },
    capacity: "3-4 people",
    size: "26 sq.m",
    rating: 4.8,
    features: [
      "Furnished private office with modern decor",
      "6 hrs meeting room access monthly",
      "Free accounting & CRM software",
      "Virtual office services",
      "Constant power supply",
      "High-speed fiber internet",
      "Zoned air conditioning",
      "Professional reception services",
      "Office assistance",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ogunlana-204",
    title: "Suite 204",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 450000,
      quarterly: 1215000,
      yearly: 5130000
    },
    capacity: "4-6 people",
    size: "32 sq.m",
    rating: 4.9,
    features: [
      "Executive corner office with window views",
      "10 hrs meeting room access monthly",
      "Complete business software suite",
      "Premium virtual office services",
      "Uninterrupted power with backup systems",
      "Ultra-fast fiber internet",
      "Independent air conditioning control",
      "Dedicated receptionist",
      "Priority office assistance",
      "Advanced security systems",
      "Prestigious business address",
      "Reserved parking spaces"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ogunlana-205",
    title: "Suite 205",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 390000,
      quarterly: 1053000,
      yearly: 4446000
    },
    capacity: "2-4 people",
    size: "24 sq.m",
    rating: 4.7,
    features: [
      "Furnished private office",
      "6 hrs meeting room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office assistance",
      "24/7 security",
      "Professional business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  
  // Ilupeju locations (Lagos)
  {
    id: "ilupeju-300",
    title: "Suite 300",
    location: "Ilupeju Hub, Lagos",
    address: "#9B Tinubu Road, Ilupeju, Lagos, Nigeria",
    price: {
      monthly: 550000,
      quarterly: 1485000,
      yearly: 6270000
    },
    capacity: "3-5 people",
    size: "28 sq.m",
    rating: 4.9,
    features: [
      "Furnished and dedicated private office space",
      "10 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "Constant power supply",
      "Very fast internet",
      "Good cooling/air conditioning",
      "Receptionist/customer service personnel",
      "Office assistance",
      "Uniform security",
      "Conducive working environment",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ilupeju-301",
    title: "Suite 301",
    location: "Ilupeju Hub, Lagos",
    address: "#9B Tinubu Road, Ilupeju, Lagos, Nigeria",
    price: {
      monthly: 450000,
      quarterly: 1215000,
      yearly: 5130000
    },
    capacity: "4-6 people",
    size: "32 sq.m",
    rating: 5.0,
    features: [
      "Premium executive office with panoramic views",
      "12 hrs meeting room access monthly",
      "Complete business software suite",
      "Premium virtual office services",
      "Uninterrupted power with triple backup",
      "Ultra-fast dedicated fiber internet",
      "Independent climate control",
      "Executive receptionist services",
      "Priority office assistance",
      "Advanced security with biometric access",
      "Prestigious business address",
      "Reserved covered parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ilupeju-302",
    title: "Suite 302",
    location: "Ilupeju Hub, Lagos",
    address: "#9B Tinubu Road, Ilupeju, Lagos, Nigeria",
    price: {
      monthly: 400000,
      quarterly: 1080000,
      yearly: 4560000
    },
    capacity: "2-4 people",
    size: "24 sq.m",
    rating: 4.7,
    features: [
      "Furnished private office",
      "6 hrs meeting room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office assistance",
      "24/7 security",
      "Professional business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ilupeju-303",
    title: "Suite 303",
    location: "Ilupeju Hub, Lagos",
    address: "#9B Tinubu Road, Ilupeju, Lagos, Nigeria",
    price: {
      monthly: 320000,
      quarterly: 864000,
      yearly: 3648000
    },
    capacity: "1-2 people",
    size: "18 sq.m",
    rating: 4.6,
    features: [
      "Compact private office",
      "4 hrs meeting room access monthly",
      "Virtual office services",
      "Reliable power supply",
      "High-speed internet",
      "Air conditioning",
      "Reception services",
      "Basic office assistance",
      "Security services",
      "Business address",
      "Shared parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ilupeju-304",
    title: "Suite 304",
    location: "Ilupeju Hub, Lagos",
    address: "#9B Tinubu Road, Ilupeju, Lagos, Nigeria",
    price: {
      monthly: 430000,
      quarterly: 1161000,
      yearly: 4902000
    },
    capacity: "3-5 people",
    size: "28 sq.m",
    rating: 4.8,
    features: [
      "Furnished executive office space",
      "8 hrs meeting room access monthly",
      "Free accounting & CRM software",
      "Virtual office services",
      "Constant power supply",
      "High-speed fiber internet",
      "Zoned air conditioning",
      "Professional reception services",
      "Priority office assistance",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking with dedicated spot"
    ],
    available: false,
    availableFrom: "2024-01-10",
    imageUrl: "/placeholder.svg"
  },
  
  // Abuja CBD Office Spaces
  {
    id: "abuja-cbd-100",
    title: "Premium Suite 101",
    location: "CBD, Abuja",
    address: "Plot 224 Central Business District, Abuja, FCT, Nigeria",
    price: {
      monthly: 600000,
      quarterly: 1620000,
      yearly: 6480000
    },
    capacity: "4-6 people",
    size: "35 sq.m",
    rating: 5.0,
    features: [
      "Furnished executive private office",
      "15 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "24/7 power supply with backup",
      "High-speed fiber internet",
      "Central air conditioning",
      "Executive receptionist services",
      "Premium office support staff",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "abuja-cbd-102",
    title: "Executive Suite 102",
    location: "CBD, Abuja",
    address: "Plot 224 Central Business District, Abuja, FCT, Nigeria",
    price: {
      monthly: 550000,
      quarterly: 1485000,
      yearly: 5940000
    },
    capacity: "3-4 people",
    size: "30 sq.m",
    rating: 4.9,
    features: [
      "Furnished private office space",
      "12 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "24/7 power supply",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office support staff",
      "24/7 security",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Abuja Wuse II Office Spaces
  {
    id: "abuja-wuse-200",
    title: "Suite 200",
    location: "Wuse II, Abuja",
    address: "24 Durban Street, Wuse II, Abuja, FCT, Nigeria",
    price: {
      monthly: 520000,
      quarterly: 1404000,
      yearly: 5616000
    },
    capacity: "3-5 people",
    size: "32 sq.m",
    rating: 4.8,
    features: [
      "Furnished private office space",
      "10 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "Constant power supply",
      "High-speed internet",
      "Air conditioning",
      "Receptionist services",
      "Office assistance",
      "Security services",
      "Premium business address",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "abuja-wuse-201",
    title: "Corner Suite 201",
    location: "Wuse II, Abuja",
    address: "24 Durban Street, Wuse II, Abuja, FCT, Nigeria",
    price: {
      monthly: 580000,
      quarterly: 1566000,
      yearly: 6264000
    },
    capacity: "4-6 people",
    size: "38 sq.m",
    rating: 4.9,
    features: [
      "Premium corner office with views",
      "12 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "24/7 power supply",
      "High-speed fiber internet",
      "Central air conditioning",
      "Professional reception services",
      "Office support staff",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Port Harcourt GRA Office Spaces
  {
    id: "ph-gra-100",
    title: "Executive Suite 100",
    location: "GRA, Port Harcourt",
    address: "12 Ikwerre Road, GRA Phase 2, Port Harcourt, Rivers State, Nigeria",
    price: {
      monthly: 480000,
      quarterly: 1296000,
      yearly: 5184000
    },
    capacity: "3-5 people",
    size: "30 sq.m",
    rating: 4.8,
    features: [
      "Fully furnished executive office",
      "10 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "24/7 power supply with backup",
      "High-speed internet",
      "Central air conditioning",
      "Professional reception services",
      "Office support staff",
      "24/7 security",
      "Premium business address",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ph-gra-101",
    title: "Premium Suite 101",
    location: "GRA, Port Harcourt",
    address: "12 Ikwerre Road, GRA Phase 2, Port Harcourt, Rivers State, Nigeria",
    price: {
      monthly: 520000,
      quarterly: 1404000,
      yearly: 5616000
    },
    capacity: "4-6 people",
    size: "35 sq.m",
    rating: 4.9,
    features: [
      "Premium furnished office space",
      "12 hrs meeting/conference room access monthly",
      "Free accounting, CRM & HR software",
      "Virtual office services",
      "24/7 power supply with backup",
      "High-speed fiber internet",
      "Central air conditioning",
      "Executive receptionist services",
      "Premium office support staff",
      "24/7 security with CCTV",
      "Premium business address",
      "Secure parking with dedicated spot"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Port Harcourt Trans Amadi Office Spaces
  {
    id: "ph-transamadi-200",
    title: "Suite 200",
    location: "Trans Amadi, Port Harcourt",
    address: "Plot 308 Trans Amadi Industrial Layout, Port Harcourt, Rivers State, Nigeria",
    price: {
      monthly: 450000,
      quarterly: 1215000,
      yearly: 4860000
    },
    capacity: "3-4 people",
    size: "28 sq.m",
    rating: 4.7,
    features: [
      "Furnished private office space",
      "8 hrs meeting/conference room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Constant power supply",
      "High-speed internet",
      "Air conditioning",
      "Receptionist services",
      "Office assistance",
      "Security services",
      "Business address",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "ph-transamadi-201",
    title: "Corner Suite 201",
    location: "Trans Amadi, Port Harcourt",
    address: "Plot 308 Trans Amadi Industrial Layout, Port Harcourt, Rivers State, Nigeria",
    price: {
      monthly: 490000,
      quarterly: 1323000,
      yearly: 5292000
    },
    capacity: "4-5 people",
    size: "32 sq.m",
    rating: 4.8,
    features: [
      "Corner office with views",
      "8 hrs meeting/conference room access monthly",
      "Free accounting software",
      "Virtual office services",
      "Constant power supply",
      "High-speed internet",
      "Air conditioning",
      "Receptionist services",
      "Office assistance",
      "Security services",
      "Business address",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  }
];

// Shared Workspace Data
export const sharedWorkspaces: OfficeSpace[] = [
  // Lagos Shared Workspaces
  {
    id: "shared-alaka-001",
    title: "Collaborative Space - Dedicated Desk",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      monthly: 150000,
      quarterly: 405000,
      yearly: 1620000
    },
    capacity: "1 person",
    size: "Dedicated desk in shared space",
    rating: 4.8,
    features: [
      "Dedicated desk in shared environment",
      "4 hrs meeting room access monthly",
      "High-speed internet access",
      "Access to communal areas",
      "Secure 24/7 access",
      "Printing facilities",
      "Coffee and refreshments",
      "Business address",
      "Networking opportunities",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "shared-ogunlana-002",
    title: "Hot Desk Membership",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      monthly: 80000,
      quarterly: 216000,
      yearly: 864000
    },
    capacity: "1 person",
    size: "Flexible desk space",
    rating: 4.7,
    features: [
      "Access to any available desk",
      "2 hrs meeting room access monthly",
      "Business hours access (8am-6pm)",
      "High-speed internet",
      "Access to communal areas",
      "Printing facilities",
      "Coffee and refreshments",
      "Networking events",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Abuja Shared Workspaces
  {
    id: "shared-cbd-003",
    title: "Premium Dedicated Desk",
    location: "CBD, Abuja",
    address: "Plot 224 Central Business District, Abuja, FCT, Nigeria",
    price: {
      monthly: 180000,
      quarterly: 486000,
      yearly: 1944000
    },
    capacity: "1 person",
    size: "Premium desk in shared space",
    rating: 4.9,
    features: [
      "Premium dedicated desk in executive space",
      "6 hrs meeting room access monthly",
      "24/7 access",
      "High-speed fiber internet",
      "Access to executive lounge",
      "Secure storage locker",
      "Premium business address",
      "Printing and admin services",
      "Complimentary refreshments",
      "Networking events",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "shared-wuse-004",
    title: "Flexible Desk",
    location: "Wuse II, Abuja",
    address: "24 Durban Street, Wuse II, Abuja, FCT, Nigeria",
    price: {
      monthly: 120000,
      quarterly: 324000,
      yearly: 1296000
    },
    capacity: "1 person",
    size: "Flexible desk space",
    rating: 4.6,
    features: [
      "Access to any available desk",
      "3 hrs meeting room access monthly",
      "Extended hours access (7am-8pm)",
      "High-speed internet",
      "Access to communal areas",
      "Printing facilities",
      "Coffee and refreshments",
      "Business address",
      "Networking opportunities",
      "Car park"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Port Harcourt Shared Workspaces
  {
    id: "shared-gra-005",
    title: "Executive Dedicated Desk",
    location: "GRA, Port Harcourt",
    address: "12 Ikwerre Road, GRA Phase 2, Port Harcourt, Rivers State, Nigeria",
    price: {
      monthly: 160000,
      quarterly: 432000,
      yearly: 1728000
    },
    capacity: "1 person",
    size: "Executive desk in shared space",
    rating: 4.8,
    features: [
      "Executive dedicated desk",
      "5 hrs meeting room access monthly",
      "24/7 access",
      "High-speed internet",
      "Access to premium lounge",
      "Secure storage locker",
      "Business address",
      "Printing facilities",
      "Complimentary refreshments",
      "Networking events",
      "Secure parking"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  }
];

// Training Room Data
export const trainingRooms: TrainingRoom[] = [
  // Lagos Training Rooms
  {
    id: "training-alaka-001",
    title: "Conference Room A",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      hourly: 20000,
      halfDay: 80000,
      fullDay: 150000
    },
    capacity: "20-25 people",
    size: "50 sq.m",
    rating: 4.8,
    features: [
      "Large conference table with chairs",
      "Projector and screen",
      "Video conferencing equipment",
      "Whiteboard and flip charts",
      "High-speed internet",
      "Air conditioning",
      "Tea, coffee and water service",
      "Technical support available",
      "Additional breakout space available"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "training-alaka-002",
    title: "Training Room B",
    location: "Alaka Estate, Lagos",
    address: "#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria",
    price: {
      hourly: 15000,
      halfDay: 60000,
      fullDay: 110000
    },
    capacity: "12-15 people",
    size: "35 sq.m",
    rating: 4.7,
    features: [
      "Classroom-style setup",
      "Projector and screen",
      "Whiteboard",
      "High-speed internet",
      "Air conditioning",
      "Tea, coffee and water service",
      "Technical support on call"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "training-ogunlana-003",
    title: "Boardroom",
    location: "Ogunlana Hub, Lagos",
    address: "#8 Ayinde Street, Off Ogunlana Drive, Surulere, Lagos, Nigeria",
    price: {
      hourly: 18000,
      halfDay: 70000,
      fullDay: 130000
    },
    capacity: "10-12 people",
    size: "30 sq.m",
    rating: 4.9,
    features: [
      "Premium boardroom table and chairs",
      "Smart TV for presentations",
      "Video conferencing equipment",
      "High-speed internet",
      "Air conditioning",
      "Complimentary refreshments",
      "Executive service"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Abuja Training Rooms
  {
    id: "training-cbd-004",
    title: "Executive Training Center",
    location: "CBD, Abuja",
    address: "Plot 224 Central Business District, Abuja, FCT, Nigeria",
    price: {
      hourly: 25000,
      halfDay: 95000,
      fullDay: 180000
    },
    capacity: "30-35 people",
    size: "70 sq.m",
    rating: 5.0,
    features: [
      "Flexible setup options (classroom, theater, boardroom)",
      "Dual projectors and screens",
      "Advanced AV system",
      "Video conferencing equipment",
      "High-speed fiber internet",
      "Climate control",
      "Catering options available",
      "Full-time technical support",
      "Additional breakout rooms",
      "Executive service"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "training-wuse-005",
    title: "Meeting Room Suite",
    location: "Wuse II, Abuja",
    address: "24 Durban Street, Wuse II, Abuja, FCT, Nigeria",
    price: {
      hourly: 15000,
      halfDay: 55000,
      fullDay: 100000
    },
    capacity: "8-10 people",
    size: "25 sq.m",
    rating: 4.7,
    features: [
      "Intimate meeting room setting",
      "LED display for presentations",
      "Whiteboard",
      "High-speed internet",
      "Air conditioning",
      "Refreshments available",
      "Technical support on call"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  // Port Harcourt Training Rooms
  {
    id: "training-gra-006",
    title: "Conference Center",
    location: "GRA, Port Harcourt",
    address: "12 Ikwerre Road, GRA Phase 2, Port Harcourt, Rivers State, Nigeria",
    price: {
      hourly: 22000,
      halfDay: 85000,
      fullDay: 160000
    },
    capacity: "25-30 people",
    size: "60 sq.m",
    rating: 4.8,
    features: [
      "Flexible configuration",
      "Projector and large screen",
      "Sound system",
      "Video conferencing capabilities",
      "High-speed internet",
      "Climate control",
      "Refreshments available",
      "Technical support",
      "Breakout space"
    ],
    available: true,
    imageUrl: "/placeholder.svg"
  },
  {
    id: "training-transamadi-007",
    title: "Workshop Room",
    location: "Trans Amadi, Port Harcourt",
    address: "Plot 308 Trans Amadi Industrial Layout, Port Harcourt, Rivers State, Nigeria",
    price: {
      hourly: 18000,
      halfDay: 70000,
      fullDay: 130000
    },
    capacity: "15-20 people",
    size: "45 sq.m",
    rating: 4.6,
    features: [
      "Workshop-style setup with tables",
      "Projector and screen",
      "Whiteboards and pinboards",
      "High-speed internet",
      "Air conditioning",
      "Basic refreshments included",
      "Technical support available"
    ],
    available: false,
    availableFrom: "2023-12-15",
    imageUrl: "/placeholder.svg"
  }
];

// Get all office spaces (private + shared)
export const getAllOfficeSpaces = (): OfficeSpace[] => {
  return [...privateOffices, ...sharedWorkspaces];
};

// Get all spaces (offices + training rooms)
export const getAllSpaces = (): (OfficeSpace | TrainingRoom)[] => {
  return [...getAllOfficeSpaces(), ...trainingRooms];
};
