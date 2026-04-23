
/**
 * CRM Utility functions for formatting data
 * 
 * This module provides a collection of formatting utilities for consistent
 * data representation across the CRM tool.
 */

/**
 * Format a number as currency
 * 
 * @param {number} value - The numerical value to format as currency
 * @returns {string} Formatted currency string with NGN symbol
 * @example
 * // Returns "₦10,000"
 * formatCurrency(10000);
 */
export const formatCurrency = (value: number): string => {
  // This is a fallback if useCurrency hook is not available in the context
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

/**
 * Format a date to a human-readable string
 * 
 * @param {string} dateString - ISO date string to format
 * @returns {string} Formatted date string (e.g., "Jan 1, 2023")
 * @example
 * // Returns "Jan 1, 2023"
 * formatDate("2023-01-01T00:00:00.000Z");
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

/**
 * Format a date to include time
 * 
 * @param {string} dateString - ISO date string to format
 * @returns {string} Formatted date and time string (e.g., "Jan 1, 2023, 12:00 PM")
 * @example
 * // Returns "Jan 1, 2023, 12:00 PM"
 * formatDateTime("2023-01-01T12:00:00.000Z");
 */
export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};
