
import { Contact, ContactStats } from '../types';

export const filterContactsBySearchQuery = (contacts: Contact[], searchQuery?: string): Contact[] => {
  if (!searchQuery) return contacts;

  const query = searchQuery.toLowerCase();
  return contacts.filter(contact =>
    contact.name.toLowerCase().includes(query) ||
    contact.email?.toLowerCase().includes(query) ||
    contact.company?.toLowerCase().includes(query)
  );
};

export const extractUniqueCompanies = (contacts: Contact[]): string[] => {
  const companies = contacts
    .map(contact => contact.company)
    .filter((company): company is string => Boolean(company));
  
  return Array.from(new Set(companies)).sort();
};

export const sortContacts = (contacts: Contact[], sortField: string, sortOrder: 'asc' | 'desc'): Contact[] => {
  return [...contacts].sort((a, b) => {
    let aValue = '';
    let bValue = '';

    switch (sortField) {
      case 'name':
        aValue = a.name;
        bValue = b.name;
        break;
      case 'email':
        aValue = a.email || '';
        bValue = b.email || '';
        break;
      case 'company':
        aValue = a.company || '';
        bValue = b.company || '';
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'created_at':
      default:
        aValue = a.created_at;
        bValue = b.created_at;
        break;
    }

    if (sortOrder === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });
};

export const calculateContactStats = (contacts: Contact[], companies: string[]): ContactStats => {
  const stats: ContactStats = {
    total: contacts.length,
    totalContacts: contacts.length,
    leads: contacts.filter(c => c.status === 'lead').length,
    prospects: contacts.filter(c => c.status === 'prospect').length,
    customers: contacts.filter(c => c.status === 'customer').length,
    companies: companies.length,
  };

  return stats;
};
