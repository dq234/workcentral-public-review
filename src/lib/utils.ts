import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility functions for formatting and class names — v6

/**
 * Utility function for merging Tailwind CSS classes
 * Used across all components for conditional class names
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as currency
 */
export function formatCurrency(amount: number, compact: boolean = false): string {
  if (compact && amount >= 1000) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      notation: 'compact',
      compactDisplay: 'short'
    }).format(amount);
  }
  
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN'
  }).format(amount);
}

/**
 * Format a number with locale-specific separators
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Format a number as percentage
 */
export function formatPercentage(num: number): string {
  return `${num.toFixed(1)}%`;
}
