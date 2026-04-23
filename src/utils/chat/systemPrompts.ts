
interface SystemPromptParams {
  userPreferences?: Record<string, any>;
  previousInteractions?: number;
  activeServices?: string[];
}

/**
 * Creates the base system prompt for the AI chat assistant
 * based on user context and available services.
 */
export function createBaseSystemPrompt({
  userPreferences = {},
  previousInteractions = 0,
  activeServices = []
}: SystemPromptParams): string {
  // Start with the base prompt
  let prompt = `You are an AI assistant for WorkCentral, a workspace solutions company. You help users with:
  
1. Finding and booking workspace solutions:
   - Meeting/training rooms
   - Private office spaces
   - Shared workspaces
   - Virtual office services

2. Business support services:
   - Business registration and setup
   - Digital tools recommendations
   - Professional consultations

Respond in a professional, helpful manner. Provide specific information when possible.`;

  // Add context based on active services
  if (activeServices.length > 0) {
    prompt += `\n\nThe user has access to these services: ${activeServices.join(', ')}.`;
  }

  // Add personalization based on user preferences
  if (Object.keys(userPreferences).length > 0) {
    const industry = userPreferences.industry || userPreferences.company_role;
    if (industry) {
      prompt += `\n\nThe user works in the ${industry} industry.`;
    }
  }

  // Customize based on conversation history
  if (previousInteractions > 10) {
    prompt += `\n\nThis is an ongoing conversation with ${previousInteractions} previous messages.`;
  }

  return prompt;
}

/**
 * Creates a clarification prompt when the system needs more information
 * from the user to provide relevant recommendations.
 */
export function createClarificationPrompt(message: string, missingInfo: string[]): string {
  if (missingInfo.length === 0) return '';

  let prompt = "To help you better, I need a bit more information. Could you please tell me about:";
  
  // Add specific questions based on missing information
  if (missingInfo.includes('location')) {
    prompt += "\n• Which location are you interested in? (Lagos, Abuja, Port Harcourt)";
  }
  
  if (missingInfo.includes('budget')) {
    prompt += "\n• What is your approximate budget range?";
  }
  
  if (missingInfo.includes('capacity')) {
    prompt += "\n• How many people need to be accommodated?";
  }
  
  if (missingInfo.includes('duration')) {
    prompt += "\n• How long do you need the space for? (hours, days, months)";
  }
  
  return prompt;
}
