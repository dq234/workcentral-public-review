
/**
 * Business Name Check Service
 * Handles communication with CAC APIs for business name validation
 */

// Define the response type for the business name check
interface BusinessNameCheckResponse {
  isAvailable: boolean;
  similarNames?: string[];
  message?: string;
}

/**
 * Checks if a business name is available for registration with CAC
 * 
 * @param businessName The business name to check
 * @returns Promise with the check result
 */
export const checkBusinessName = async (businessName: string): Promise<BusinessNameCheckResponse> => {
  try {
    // In a production environment, this would make a real API call to the CAC API
    // For this implementation, we're using a mock that simulates API responses
    
    // Simulate API call with 1.5 second delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate some unavailable names
    const unavailableNames = [
      'Tech Solutions',
      'Digital Innovations',
      'Global Services',
      'Business Central',
      'Work Solutions',
      'Central Technologies',
      'Nigeria Enterprises',
      'Federal Express',
      'National Bank',
    ];
    
    // Convert business name to lowercase for case-insensitive comparison
    const lowerCaseName = businessName.toLowerCase();
    
    // Check if the name is in the unavailable list (case insensitive)
    const exactMatch = unavailableNames.some(name => 
      name.toLowerCase() === lowerCaseName
    );
    
    if (exactMatch) {
      return {
        isAvailable: false,
        message: 'This business name is already registered.',
        similarNames: [businessName]
      };
    }
    
    // Check for similar names (containing the input as a substring)
    const similarNames = unavailableNames.filter(name => 
      name.toLowerCase().includes(lowerCaseName) || 
      lowerCaseName.includes(name.toLowerCase())
    );
    
    // If there are similar names but not exact match, warn the user
    if (similarNames.length > 0) {
      // Show available but with warning if the similarity is high
      if (Math.random() > 0.7) {
        return {
          isAvailable: false,
          message: 'This name is too similar to existing registered names.',
          similarNames
        };
      } else {
        return {
          isAvailable: true,
          message: 'Name is available, but there are similar registered names. You may face challenges during approval.',
          similarNames
        };
      }
    }
    
    // Random availability check for names not in our list
    // This is just to simulate some names being unavailable
    if (businessName.length < 5 || businessName.includes('Ltd') || Math.random() < 0.2) {
      return {
        isAvailable: false,
        message: 'This name is not available for registration.',
        similarNames: [`${businessName} International`, `${businessName} Limited`]
      };
    }
    
    // If all checks pass, the name is available
    return {
      isAvailable: true,
      message: 'This business name is available for registration.'
    };
    
    // In a real implementation, we would call the actual CAC API like this:
    /*
    const response = await fetch('https://api.cac.gov.ng/business-names/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        businessName: businessName
      }),
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    return await response.json();
    */
  } catch (error) {
    console.error('Error checking business name:', error);
    throw error;
  }
};
