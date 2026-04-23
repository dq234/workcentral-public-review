
// Format date for display
export const formatDate = (dateStr: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-NG', options);
};

// Get tomorrow's date in YYYY-MM-DD format for default booking date
export const getTomorrowDate = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
};

// Get current date in DD day of MONTH YEAR format
export const getCurrentFormattedDate = (): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date().toLocaleDateString('en-NG', options);
};

// Get current year
export const getCurrentYear = (): string => {
  return new Date().getFullYear().toString();
};
