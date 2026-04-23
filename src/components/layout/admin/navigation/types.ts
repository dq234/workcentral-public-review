
import { ReactNode } from 'react';

export type NavItem = {
  label: string;
  icon: ReactNode;
  href: string;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};
