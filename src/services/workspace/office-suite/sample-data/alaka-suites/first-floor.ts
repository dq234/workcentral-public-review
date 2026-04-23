import { OfficeSuite } from "@/types/workspace";
import suite100Img1 from "@/assets/suites/suite-100-1.png";
import suite100Img2 from "@/assets/suites/suite-100-2.png";
import suite100Img3 from "@/assets/suites/suite-100-3.png";
import suite100Img4 from "@/assets/suites/suite-100-4.png";
import suite101Img1 from "@/assets/suites/suite-101-1.png";

// First floor suites (100-104)
export const alakaFirstFloorSuites: OfficeSuite[] = [
  {
    id: 'alaka-suite-100',
    name: 'Alaka Estate, Surulere - Suite 100',
    size: '300 sq ft',
    size_sqft: 300,
    capacity: 4,
    price_daily: 30000,
    price_monthly: 500000,
    price_quarterly: 1350000,
    price_yearly: 5700000,
    description: '2-4 man Private office-furnished and dedicated serviced/private office space',
    location: 'Alaka Estate, Surulere, Lagos',
    location_id: 'alaka-surulere',
    location_name: 'Alaka Estate, Surulere',
    suite_number: '100',
    status: 'available',
    features: [
      '10 hrs meeting/conference room access every month',
      'Free accounting, CRM & HR software',
      'Virtual office services',
      'Constant power supply',
      'Very fast internet',
      'Good cooling/air condition'
    ],
    amenities: [
      'Receptionist service',
      'Office assistance',
      'Uniform security',
      'Conducive working environment',
      'Car park'
    ],
    images: [
      suite100Img1,
      suite100Img2,
      suite100Img3,
      suite100Img4
    ],
    floor_plan_url: '',
    availability_date: new Date().toISOString()
  },
  {
    id: 'alaka-suite-101',
    name: 'Alaka Estate, Surulere - Suite 101',
    size: '200 sq ft',
    size_sqft: 200,
    capacity: 3,
    price_daily: 30000,
    price_monthly: 370000,
    price_quarterly: 980000,
    price_yearly: 4000000,
    description: '1-3 Man furnished and dedicated serviced/private office space',
    location: 'Alaka Estate, Surulere, Lagos',
    location_id: 'alaka-surulere',
    location_name: 'Alaka Estate, Surulere',
    suite_number: '101',
    status: 'available',
    features: [
      'Virtual office services',
      '5 Hrs Meeting Room Access',
      'Access to General Lounge Area',
      'Constant power supply',
      'Very fast internet',
      'Good cooling/air condition'
    ],
    amenities: [
      'Receptionist service',
      'Office assistance',
      'Uniform security',
      'Conducive working environment',
      'Car park'
    ],
    images: [
      suite101Img1
    ],
    floor_plan_url: '',
    availability_date: new Date().toISOString()
  },
  {
    id: 'alaka-suite-102',
    name: 'Alaka Estate, Surulere - Suite 102',
    size: '300 sq ft',
    size_sqft: 300,
    capacity: 4,
    price_daily: 30000,
    price_monthly: 450000,
    price_quarterly: 1350000,
    price_yearly: 5700000,
    description: '2-4 man furnished and dedicated serviced/private office space',
    location: 'Alaka Estate, Surulere, Lagos',
    location_id: 'alaka-surulere',
    location_name: 'Alaka Estate, Surulere',
    suite_number: '102',
    status: 'available',
    features: [
      'Virtual office services',
      'Constant power supply',
      'Very fast internet',
      'Good cooling/air condition'
    ],
    amenities: [
      'Receptionist service',
      'Office assistance',
      'Uniform security',
      'Conducive working environment',
      'Car park'
    ],
    images: [
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?auto=format&fit=crop&w=800&q=80'
    ],
    floor_plan_url: '',
    availability_date: new Date().toISOString()
  },
  {
    id: 'alaka-suite-103',
    name: 'Alaka Estate, Surulere - Suite 103',
    size: '200 sq ft',
    size_sqft: 200,
    capacity: 3,
    price_daily: 30000,
    price_monthly: 370000,
    price_quarterly: 980000,
    price_yearly: 4000000,
    description: '1-3 Man furnished and dedicated serviced/private office space',
    location: 'Alaka Estate, Surulere, Lagos',
    location_id: 'alaka-surulere',
    location_name: 'Alaka Estate, Surulere',
    suite_number: '103',
    status: 'available',
    features: [
      'Virtual office services',
      '5 Hrs Meeting Room Access',
      'Access to General Lounge Area',
      'Constant power supply',
      'Very fast internet',
      'Good cooling/air condition'
    ],
    amenities: [
      'Receptionist service',
      'Office assistance',
      'Uniform security',
      'Conducive working environment',
      'Car park'
    ],
    images: [
      '/lovable-uploads/placeholder.svg'
    ],
    floor_plan_url: '',
    availability_date: new Date().toISOString()
  },
  {
    id: 'alaka-suite-104',
    name: 'Alaka Estate, Surulere - Suite 104',
    size: '320 sq ft',
    size_sqft: 320,
    capacity: 4,
    price_daily: 30000,
    price_monthly: 450000,
    price_quarterly: 1400000,
    price_yearly: 5900000,
    description: '2-4 man furnished and dedicated serviced/private office space',
    location: 'Alaka Estate, Surulere, Lagos',
    location_id: 'alaka-surulere',
    location_name: 'Alaka Estate, Surulere',
    suite_number: '104',
    status: 'available',
    features: [
      'Virtual office services',
      'Constant power supply',
      'Very fast internet',
      'Good cooling/air condition'
    ],
    amenities: [
      'Receptionist service',
      'Office assistance',
      'Uniform security',
      'Conducive working environment',
      'Car park'
    ],
    images: [
      '/lovable-uploads/placeholder.svg'
    ],
    floor_plan_url: '',
    availability_date: new Date().toISOString()
  }
];
