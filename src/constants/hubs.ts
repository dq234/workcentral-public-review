// WorkCentral Hub Locations
export const HUBS = [
  { 
    id: 'alaka-hub', 
    name: 'Alaka Hub', 
    location: 'Alaka, Lagos',
    address: 'Alaka Estate, Surulere, Lagos',
    capacity: 50
  },
  { 
    id: 'ogunlana-hub', 
    name: 'Ogunlana Hub', 
    location: 'Ogunlana, Lagos',
    address: 'Ogunlana Drive, Surulere, Lagos',
    capacity: 40
  },
  { 
    id: 'ilupeju-hub', 
    name: 'Ilupeju Hub', 
    location: 'Ilupeju, Lagos',
    address: 'Ilupeju Industrial Estate, Lagos',
    capacity: 60
  },
  { 
    id: 'ph-hub', 
    name: 'PH Hub', 
    location: 'Port Harcourt',
    address: 'Trans-Amadi Industrial Layout, Port Harcourt',
    capacity: 35
  },
] as const;

export type HubId = typeof HUBS[number]['id'];
export type Hub = typeof HUBS[number];
