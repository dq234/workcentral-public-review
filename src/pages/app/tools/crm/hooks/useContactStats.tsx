
import { useMemo } from 'react';
import { Contact, ContactStats } from '../types';
import { calculateContactStats } from '../utils/contactsUtils';

export const useContactStats = (contacts: Contact[], companies: string[]) => {
  const stats = useMemo(() => {
    return calculateContactStats(contacts, companies);
  }, [contacts, companies]);

  return {
    stats,
  };
};
