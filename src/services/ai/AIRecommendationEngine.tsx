
import { ServiceType } from '@/types/booking';
import { BusinessSetupServiceType } from '@/types/business-platform';

export interface AIRecommendation {
  id: string;
  type: 'service' | 'bundle' | 'alternative';
  title: string;
  description: string;
  confidence: number;
  data: any;
  reason: string;
}

export interface UserPreferences {
  budget?: number;
  location?: string;
  capacity?: number;
  duration?: string;
  industry?: string;
  businessStage?: string;
}

export class AIRecommendationEngine {
  static async generateRecommendations(
    userPreferences: UserPreferences,
    serviceType?: ServiceType | BusinessSetupServiceType
  ): Promise<AIRecommendation[]> {
    try {
      const recommendations: AIRecommendation[] = [];

      // Generate service recommendations based on preferences
      if (userPreferences.businessStage === 'startup') {
        recommendations.push({
          id: 'startup-bundle',
          type: 'bundle',
          title: 'Startup Package',
          description: 'Perfect bundle for new businesses including meeting rooms and virtual office',
          confidence: 0.9,
          data: { services: ['meeting-room', 'virtual-office'], discount: 0.2 },
          reason: 'Optimized for startup needs'
        });
      }

      if (userPreferences.budget && userPreferences.budget < 50000) {
        recommendations.push({
          id: 'budget-friendly',
          type: 'alternative',
          title: 'Budget-Friendly Options',
          description: 'Cost-effective solutions that fit your budget',
          confidence: 0.8,
          data: { maxPrice: userPreferences.budget },
          reason: 'Budget-conscious recommendation'
        });
      }

      // Location-based recommendations
      if (userPreferences.location) {
        recommendations.push({
          id: 'location-optimized',
          type: 'service',
          title: 'Location-Optimized Services',
          description: `Services available in ${userPreferences.location}`,
          confidence: 0.85,
          data: { location: userPreferences.location },
          reason: 'Based on your preferred location'
        });
      }

      return recommendations;
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      return [];
    }
  }

  static async analyzeBookingPatterns(userId: string): Promise<AIRecommendation[]> {
    try {
      // Mock pattern analysis
      return [
        {
          id: 'pattern-based',
          type: 'service',
          title: 'Based on Your History',
          description: 'Services similar to your previous bookings',
          confidence: 0.75,
          data: { pattern: 'frequent-meeting-rooms' },
          reason: 'Based on your booking history'
        }
      ];
    } catch (error) {
      console.error('Error analyzing booking patterns:', error);
      return [];
    }
  }

  static async getPersonalizedSuggestions(
    userId: string,
    context: any
  ): Promise<AIRecommendation[]> {
    try {
      const [preferenceBased, patternBased] = await Promise.all([
        this.generateRecommendations(context.preferences || {}),
        this.analyzeBookingPatterns(userId)
      ]);

      return [...preferenceBased, ...patternBased];
    } catch (error) {
      console.error('Error getting personalized suggestions:', error);
      return [];
    }
  }

  private static calculateCompatibilityScore(
    service: any,
    preferences: UserPreferences
  ): number {
    let score = 0.5; // Base score

    if (preferences.budget && service.price) {
      const budgetMatch = Math.min(preferences.budget / service.price, 1);
      score += budgetMatch * 0.3;
    }

    if (preferences.location && service.location) {
      score += service.location.includes(preferences.location) ? 0.2 : 0;
    }

    return Math.min(score, 1);
  }
}
