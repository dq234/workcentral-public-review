
export interface MerchantProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  currency: string;
  availability: 'in stock' | 'out of stock' | 'preorder';
  condition: 'new' | 'refurbished' | 'used';
  link: string;
  image_link: string;
  brand: string;
  google_product_category: string;
  product_type: string;
  mpn?: string;
  gtin?: string;
  custom_label_0?: string;
  custom_label_1?: string;
  custom_label_2?: string;
  custom_label_3?: string;
  custom_label_4?: string;
}

const LOGO_FALLBACK = 'https://workcentral.io/lovable-uploads/workcentral-logo.png';

export const WORKCENTRAL_SERVICES: MerchantProduct[] = [
  {
    id: 'virtual-office-basic-1mo',
    title: '1-Month Virtual Office – Basic',
    description: 'Professional business address in Lagos with mail handling (up to 25 items), call answering during business hours, and digital mail notifications. One-time purchase for 1 month of service.',
    price: '34999.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/virtual-office',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Business Services',
    product_type: 'Virtual Office > Basic',
    custom_label_0: 'Lagos',
    custom_label_1: 'Virtual Office',
    custom_label_2: '1 Month'
  },
  {
    id: 'virtual-office-standard-1mo',
    title: '1-Month Virtual Office – Standard',
    description: 'Business address with 24/7 call answering, dedicated phone number, free domestic mail forwarding, and 4 hours meeting room access. One-time purchase for 1 month of service.',
    price: '71710.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/virtual-office',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Business Services',
    product_type: 'Virtual Office > Standard',
    custom_label_0: 'Lagos',
    custom_label_1: 'Virtual Office',
    custom_label_2: '1 Month'
  },
  {
    id: 'virtual-office-premium-1mo',
    title: '1-Month Virtual Office – Premium',
    description: 'All-inclusive virtual office with unlimited mail handling, international forwarding, dedicated receptionist, 8 hours meeting room access, and company formation assistance. One-time purchase for 1 month of service.',
    price: '87199.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/virtual-office',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Business Services',
    product_type: 'Virtual Office > Premium',
    custom_label_0: 'Lagos',
    custom_label_1: 'Virtual Office',
    custom_label_2: '1 Month'
  },
  {
    id: 'company-registration',
    title: 'Nigeria Company Registration Service',
    description: 'Complete business registration with CAC including name reservation, incorporation documents, and compliance setup. End-to-end support from WorkCentral.',
    price: '75000.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/business-setup',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Business Services > Legal Services',
    product_type: 'Business Setup > Company Registration',
    custom_label_0: 'Nigeria',
    custom_label_1: 'CAC Registration',
    custom_label_2: 'Complete Service'
  },
  {
    id: 'meeting-room-raising-star',
    title: 'The Raising Star Meeting Room - Hourly',
    description: 'Intimate meeting room in Surulere, Lagos seating up to 6 people. Includes WiFi, whiteboard, and refreshments. Ideal for small team meetings.',
    price: '15000.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/meeting-training-rooms',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Office Supplies',
    product_type: 'Meeting Rooms > Raising Star',
    custom_label_0: 'Lagos',
    custom_label_1: 'Meeting Room',
    custom_label_2: 'Hourly Rate'
  },
  {
    id: 'meeting-room-start-up',
    title: 'The Start Up Meeting Room - Hourly',
    description: 'Mid-size conference room in Surulere, Lagos seating up to 12 people. Equipped with AV, projector, WiFi, and refreshments for presentations and workshops.',
    price: '30000.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/meeting-training-rooms',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Office Supplies',
    product_type: 'Meeting Rooms > Start Up',
    custom_label_0: 'Lagos',
    custom_label_1: 'Meeting Room',
    custom_label_2: 'Hourly Rate'
  },
  {
    id: 'meeting-room-knowledge',
    title: 'The Knowledge Training Room - Hourly',
    description: 'Large training and conference room in Surulere, Lagos seating up to 25 people. Full AV setup, projector, sound system, and catering options available.',
    price: '40000.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/meeting-training-rooms',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Office Supplies',
    product_type: 'Meeting Rooms > Knowledge',
    custom_label_0: 'Lagos',
    custom_label_1: 'Training Room',
    custom_label_2: 'Hourly Rate'
  },
  {
    id: 'coworking-day-pass',
    title: 'Coworking Space - Day Pass',
    description: 'Access to modern coworking space in Surulere, Lagos with high-speed internet, printing facilities, and networking opportunities.',
    price: '3000.00 NGN',
    currency: 'NGN',
    availability: 'in stock',
    condition: 'new',
    link: 'https://workcentral.io/services/meeting-training-rooms',
    image_link: LOGO_FALLBACK,
    brand: 'WorkCentral',
    google_product_category: 'Business & Industrial > Office Supplies',
    product_type: 'Coworking > Day Pass',
    custom_label_0: 'Lagos',
    custom_label_1: 'Coworking',
    custom_label_2: 'Day Pass'
  }
];

export const generateProductFeed = (products: MerchantProduct[]) => {
  const header = [
    'id',
    'title', 
    'description',
    'price',
    'availability',
    'condition',
    'link',
    'image_link',
    'brand',
    'google_product_category',
    'product_type',
    'custom_label_0',
    'custom_label_1',
    'custom_label_2'
  ].join('\t');

  const rows = products.map(product => [
    product.id,
    product.title,
    product.description,
    product.price,
    product.availability,
    product.condition,
    product.link,
    product.image_link,
    product.brand,
    product.google_product_category,
    product.product_type,
    product.custom_label_0 || '',
    product.custom_label_1 || '',
    product.custom_label_2 || ''
  ].join('\t'));

  return [header, ...rows].join('\n');
};

export const MERCHANT_CENTER_CONFIG = {
  businessName: 'WorkCentral',
  businessWebsite: 'https://workcentral.io',
  businessCountry: 'Nigeria',
  businessAddress: {
    street: '#5, Alhaji Tokan Street, Alaka Estate',
    city: 'Surulere, Lagos',
    state: 'Lagos State',
    postalCode: '101283',
    country: 'NG'
  },
  businessPhone: '+2347043303377',
  businessEmail: 'bookings@workcentral.ng',
  feedSettings: {
    feedName: 'WorkCentral Services Feed',
    feedUrl: 'https://workcentral.io/product-feed.txt',
    targetCountry: 'NG',
    contentLanguage: 'en',
    currency: 'NGN'
  }
};
