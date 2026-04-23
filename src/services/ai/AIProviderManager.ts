
interface AIProvider {
  name: string;
  priority: number;
  costPerRequest: number;
  isAvailable: () => Promise<boolean>;
  processRequest: (message: string, context?: any) => Promise<string>;
}

interface UsageStats {
  provider: string;
  requests: number;
  cost: number;
  timestamp: string;
}

export class AIProviderManager {
  private providers: AIProvider[] = [];
  private usageStats: UsageStats[] = [];
  private requestClassifier = new RequestClassifier();

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders() {
    // Providers sorted by priority (1 = highest priority)
    this.providers = [
      {
        name: 'gemini',
        priority: 1,
        costPerRequest: 0.001, // Very low cost
        isAvailable: () => this.checkGeminiAvailability(),
        processRequest: (message, context) => this.processGeminiRequest(message, context)
      },
      {
        name: 'openai',
        priority: 2,
        costPerRequest: 0.01, // Higher cost for premium queries
        isAvailable: () => this.checkOpenAIAvailability(),
        processRequest: (message, context) => this.processOpenAIRequest(message, context)
      }
    ];
  }

  async processMessage(message: string, sessionId: string): Promise<{
    response: string;
    provider: string;
    fallbackUsed: boolean;
    cost: number;
  }> {
    const complexity = this.requestClassifier.classifyComplexity(message);
    const urgency = this.requestClassifier.classifyUrgency(message);
    
    // Route based on complexity and availability
    const selectedProvider = await this.selectProvider(complexity, urgency);
    
    try {
      const response = await selectedProvider.processRequest(message);
      
      // Track usage
      this.trackUsage(selectedProvider.name, selectedProvider.costPerRequest);
      
      return {
        response,
        provider: selectedProvider.name,
        fallbackUsed: false,
        cost: selectedProvider.costPerRequest
      };
    } catch (error) {
      console.error(`${selectedProvider.name} failed:`, error);
      
      // Try fallback provider
      const fallbackProvider = this.providers.find(p => p.name !== selectedProvider.name);
      if (fallbackProvider) {
        try {
          const response = await fallbackProvider.processRequest(message);
          this.trackUsage(fallbackProvider.name, fallbackProvider.costPerRequest);
          
          return {
            response,
            provider: fallbackProvider.name,
            fallbackUsed: true,
            cost: fallbackProvider.costPerRequest
          };
        } catch (fallbackError) {
          console.error('Fallback provider also failed:', fallbackError);
        }
      }
      
      // Ultimate fallback - suggest human handoff
      return {
        response: "I'm experiencing technical difficulties. Would you like me to connect you with a human agent for immediate assistance?",
        provider: 'fallback',
        fallbackUsed: true,
        cost: 0
      };
    }
  }

  private async selectProvider(complexity: 'simple' | 'medium' | 'complex', urgency: 'low' | 'medium' | 'high') {
    // For complex queries or high urgency, prefer OpenAI
    if (complexity === 'complex' || urgency === 'high') {
      const openai = this.providers.find(p => p.name === 'openai');
      if (openai && await openai.isAvailable()) {
        return openai;
      }
    }
    
    // For simple/medium queries, prefer Gemini (cost-effective)
    const gemini = this.providers.find(p => p.name === 'gemini');
    if (gemini && await gemini.isAvailable()) {
      return gemini;
    }
    
    // Fallback to any available provider
    for (const provider of this.providers) {
      if (await provider.isAvailable()) {
        return provider;
      }
    }
    
    throw new Error('No AI providers available');
  }

  private async checkGeminiAvailability(): Promise<boolean> {
    // Implementation will be added in the edge function
    return true;
  }

  private async checkOpenAIAvailability(): Promise<boolean> {
    // Implementation will be added in the edge function
    return true;
  }

  private async processGeminiRequest(message: string, context?: any): Promise<string> {
    // This will be implemented in the edge function
    throw new Error('Method should be called from edge function');
  }

  private async processOpenAIRequest(message: string, context?: any): Promise<string> {
    // This will be implemented in the edge function
    throw new Error('Method should be called from edge function');
  }

  private trackUsage(provider: string, cost: number) {
    this.usageStats.push({
      provider,
      requests: 1,
      cost,
      timestamp: new Date().toISOString()
    });
  }

  getUsageStats(): UsageStats[] {
    return this.usageStats;
  }

  getDailyCost(): number {
    const today = new Date().toDateString();
    return this.usageStats
      .filter(stat => new Date(stat.timestamp).toDateString() === today)
      .reduce((total, stat) => total + stat.cost, 0);
  }
}

class RequestClassifier {
  classifyComplexity(message: string): 'simple' | 'medium' | 'complex' {
    const complexKeywords = [
      'analysis', 'strategy', 'detailed', 'comprehensive', 'planning',
      'business plan', 'financial', 'legal', 'technical specification'
    ];
    
    const simpleKeywords = [
      'hello', 'hi', 'thanks', 'yes', 'no', 'help', 'contact',
      'hours', 'location', 'price', 'cost'
    ];
    
    const lowerMessage = message.toLowerCase();
    
    if (complexKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return 'complex';
    }
    
    if (simpleKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return 'simple';
    }
    
    return 'medium';
  }

  classifyUrgency(message: string): 'low' | 'medium' | 'high' {
    const urgentKeywords = [
      'urgent', 'asap', 'immediately', 'emergency', 'critical',
      'deadline', 'quick', 'fast', 'now'
    ];
    
    const lowerMessage = message.toLowerCase();
    
    if (urgentKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return 'high';
    }
    
    return 'medium';
  }
}

export default AIProviderManager;
