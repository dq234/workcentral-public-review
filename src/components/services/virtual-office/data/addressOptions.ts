
import { VirtualOfficeAddress } from "@/hooks/virtualOffice/types";

// Define the AddressOption type that extends VirtualOfficeAddress
export interface AddressOption extends VirtualOfficeAddress {
  name?: string;
  description?: string;
  isPremium?: boolean;
  addressLine1?: string;
  addressLine2?: string;
}

// Re-export the VirtualOfficeAddress type for components that import from this file
// Changed from "export { VirtualOfficeAddress }" to "export type { VirtualOfficeAddress }"
export type { VirtualOfficeAddress };

export const addressOptions: VirtualOfficeAddress[] = [
  {
    id: "nyc-1",
    street: "350 5th Avenue",
    city: "New York",
    state: "NY",
    postalCode: "10118",
    country: "USA"
  },
  {
    id: "sf-1",
    street: "555 California Street",
    city: "San Francisco",
    state: "CA",
    postalCode: "94104",
    country: "USA"
  },
  {
    id: "la-1",
    street: "21700 Oxnard Street",
    city: "Los Angeles",
    state: "CA",
    postalCode: "91367",
    country: "USA"
  },
  {
    id: "chi-1",
    street: "233 S Wacker Drive",
    city: "Chicago",
    state: "IL",
    postalCode: "60606",
    country: "USA"
  },
  {
    id: "ldn-1",
    street: "One Canada Square",
    city: "London",
    state: "",
    postalCode: "E14 5AB",
    country: "UK"
  },
  {
    id: "par-1",
    street: "33 Rue la Fayette",
    city: "Paris",
    state: "",
    postalCode: "75009",
    country: "France"
  },
  {
    id: "tky-1",
    street: "1-1-2 Otemachi",
    city: "Tokyo",
    state: "",
    postalCode: "100-0004",
    country: "Japan"
  },
  {
    id: "syd-1",
    street: "1 Macquarie Place",
    city: "Sydney",
    state: "NSW",
    postalCode: "2000",
    country: "Australia"
  }
];

export const formatAddress = (address: VirtualOfficeAddress): string => {
  const { street, city, state, postalCode, country } = address;
  
  if (country === "USA") {
    return `${street}, ${city}, ${state} ${postalCode}, ${country}`;
  }
  
  return `${street}, ${city}, ${postalCode}, ${country}`;
};
