
import { DigitalTool } from '../components/DigitalToolCard';

// Get tools by category
export const getToolsByCategory = (
  tools: DigitalTool[], 
  category: string
): DigitalTool[] => {
  if (category === 'all') return tools;
  
  return tools.filter(tool => {
    if (category === 'ai-enabled') return tool.ai_enabled;
    
    // Add null check to prevent error when type is undefined
    if (!tool.type) return false;
    
    return tool.type.toLowerCase().includes(category);
  });
};

// Create enhanced digital tools with additional mock data
export const enhanceDigitalTools = (tools: DigitalTool[]): DigitalTool[] => {
  return tools.map(tool => ({
    ...tool,
    last_used: tool.last_used || undefined,
    ai_enabled: tool.ai_enabled || false,
    integrations: tool.integrations || []
  }));
};
