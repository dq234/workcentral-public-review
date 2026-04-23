
// Office space type definition
export type OfficeSpace = {
  id: string;
  title: string;
  location: string;
  address: string;
  price: {
    monthly: number;
    quarterly: number;
    yearly: number;
  };
  capacity: string;
  features: string[];
  available: boolean;
  availableFrom?: string; // Date when it becomes available
  imageUrl?: string;
  size?: string;
  rating?: number;
};

// Training room type definition
export type TrainingRoom = {
  id: string;
  title: string;
  location: string;
  address: string;
  capacity: string;
  price: {
    hourly: number;
    halfDay: number;
    fullDay: number;
  };
  features: string[];
  available: boolean;
  availableFrom?: string; // Adding this to match the usage in the data file
  imageUrl?: string;
  size?: string;
  rating?: number;
};

// Booking information type
export type BookingInfo = {
  spaceId: string;
  spaceType: 'office' | 'training';
  spaceName: string;
  location: string;
  startDate: string;
  duration: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  additionalNotes: string;
  totalPrice: number;
  agreementAccepted: boolean;
  contractSigned: boolean;
  signatureData?: string;
  companyRepresentative?: string;
  companyDesignation?: string;
  paymentMethod?: string;
};

// Contract template type
export type ContractTemplate = {
  clientName: string;
  clientAddress: string;
  workspaceAddress: string;
  startDate: string;
  duration: string;
  capacity: string;
  signingDate: string;
  companyRepresentative: string;
  companyDesignation: string;
};
