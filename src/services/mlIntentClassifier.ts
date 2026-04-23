
export interface IntentPrediction {
  intent: string;
  confidence: number;
  entities: Array<{
    entity: string;
    value: string;
    confidence: number;
  }>;
}

export class MLIntentClassifier {
  private static instance: MLIntentClassifier;
  
  private intentPatterns = {
    'virtual_office_inquiry': {
      patterns: [
        /virtual\s+office/i,
        /business\s+address/i,
        /mail\s+forwarding/i,
        /registered\s+address/i,
        /company\s+address/i
      ],
      entities: ['location', 'duration', 'features']
    },
    'meeting_room_booking': {
      patterns: [
        /meeting\s+room/i,
        /conference\s+room/i,
        /book\s+room/i,
        /reserve\s+room/i,
        /boardroom/i
      ],
      entities: ['date', 'time', 'duration', 'capacity', 'location']
    },
    'coworking_inquiry': {
      patterns: [
        /coworking/i,
        /shared\s+office/i,
        /hot\s+desk/i,
        /dedicated\s+desk/i,
        /workspace/i
      ],
      entities: ['duration', 'location', 'desk_type']
    },
    'business_setup': {
      patterns: [
        /business\s+registration/i,
        /cac\s+registration/i,
        /incorporate/i,
        /company\s+formation/i,
        /register\s+business/i
      ],
      entities: ['business_type', 'location', 'timeline']
    },
    'pricing_inquiry': {
      patterns: [
        /how\s+much/i,
        /price/i,
        /cost/i,
        /fee/i,
        /rate/i,
        /pricing/i
      ],
      entities: ['service_type', 'duration', 'features']
    },
    'support_request': {
      patterns: [
        /help/i,
        /support/i,
        /problem/i,
        /issue/i,
        /not\s+working/i,
        /error/i
      ],
      entities: ['problem_type', 'urgency']
    },
    'booking_modification': {
      patterns: [
        /change\s+booking/i,
        /modify\s+reservation/i,
        /reschedule/i,
        /cancel/i,
        /update\s+booking/i
      ],
      entities: ['booking_id', 'date', 'time']
    },
    'complaint': {
      patterns: [
        /complain/i,
        /complaint/i,
        /dissatisfied/i,
        /unhappy/i,
        /poor\s+service/i,
        /disappointed/i
      ],
      entities: ['service_type', 'issue_description']
    }
  };

  private entityExtractors = {
    'date': /\b(today|tomorrow|next\s+week|\d{1,2}[\/\-]\d{1,2}[\/\-]?\d{0,4}|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    'time': /\b(\d{1,2}:\d{2}(?:\s*[ap]m)?|\d{1,2}\s*[ap]m)\b/gi,
    'duration': /\b(\d+\s*(?:hour|hr|day|week|month|year)s?)\b/gi,
    'capacity': /\b(?:for\s+)?(\d+)\s+(?:people|person|pax|seats?)\b/gi,
    'location': /\b(lagos|abuja|port\s+harcourt|kano|ibadan|ikeja|lekki|victoria\s+island)\b/gi,
    'business_type': /\b(startup|sme|enterprise|corporation|llc|limited|ltd|ngo|non[-\s]?profit)\b/gi,
    'urgency': /\b(urgent|asap|immediately|emergency|critical|soon|quickly)\b/gi
  };

  public static getInstance(): MLIntentClassifier {
    if (!MLIntentClassifier.instance) {
      MLIntentClassifier.instance = new MLIntentClassifier();
    }
    return MLIntentClassifier.instance;
  }

  classifyIntent(text: string, conversationHistory: string[] = []): IntentPrediction {
    const normalizedText = text.toLowerCase();
    const context = conversationHistory.join(' ').toLowerCase();
    const fullContext = `${context} ${normalizedText}`;

    let bestMatch = {
      intent: 'general_inquiry',
      confidence: 0.0,
      entities: []
    };

    // Check each intent pattern
    for (const [intent, config] of Object.entries(this.intentPatterns)) {
      let score = 0;
      let matches = 0;

      // Calculate pattern matching score
      for (const pattern of config.patterns) {
        if (pattern.test(fullContext)) {
          matches++;
          score += 1.0;
        }
      }

      // Normalize score
      const confidence = matches > 0 ? score / config.patterns.length : 0;

      // Check for context boost
      if (conversationHistory.length > 0 && matches > 0) {
        // Boost confidence if intent matches conversation context
        const contextBoost = this.getContextBoost(intent, context);
        score += contextBoost;
      }

      if (confidence > bestMatch.confidence) {
        bestMatch = {
          intent,
          confidence,
          entities: this.extractEntities(fullContext, config.entities)
        };
      }
    }

    // Apply minimum confidence threshold
    if (bestMatch.confidence < 0.3) {
      bestMatch = {
        intent: 'general_inquiry',
        confidence: 0.6,
        entities: this.extractEntities(fullContext, ['location', 'urgency'])
      };
    }

    return bestMatch;
  }

  private extractEntities(text: string, allowedEntities: string[]): Array<{entity: string; value: string; confidence: number}> {
    const entities = [];

    for (const entityType of allowedEntities) {
      const extractor = this.entityExtractors[entityType];
      if (!extractor) continue;

      const matches = text.match(extractor);
      if (matches) {
        for (const match of matches) {
          entities.push({
            entity: entityType,
            value: match.trim(),
            confidence: 0.8
          });
        }
      }
    }

    return entities;
  }

  private getContextBoost(intent: string, context: string): number {
    const contextKeywords = {
      'virtual_office_inquiry': ['business', 'address', 'office', 'registration'],
      'meeting_room_booking': ['meeting', 'conference', 'room', 'book'],
      'coworking_inquiry': ['work', 'space', 'desk', 'shared'],
      'business_setup': ['register', 'setup', 'formation', 'cac'],
      'pricing_inquiry': ['cost', 'price', 'fee', 'budget'],
      'support_request': ['help', 'problem', 'issue', 'trouble']
    };

    const keywords = contextKeywords[intent] || [];
    let boost = 0;

    for (const keyword of keywords) {
      if (context.includes(keyword)) {
        boost += 0.1;
      }
    }

    return Math.min(boost, 0.5); // Cap boost at 0.5
  }

  trainFromConversation(conversation: Array<{message: string; intent: string; feedback?: 'correct' | 'incorrect'}>) {
    // In a real implementation, this would update the ML model
    // For now, we'll use this to adjust pattern weights
    console.log('Training data received:', conversation.length, 'examples');
    
    // Store training examples for future model improvements
    const trainingData = conversation.map(item => ({
      text: item.message.toLowerCase(),
      intent: item.intent,
      feedback: item.feedback,
      timestamp: new Date().toISOString()
    }));

    // In production, this would be sent to a training pipeline
    localStorage.setItem('ml_training_data', JSON.stringify(trainingData));
  }

  getIntentSuggestions(partialText: string): string[] {
    const suggestions = [];
    const text = partialText.toLowerCase();

    // Quick pattern matching for auto-suggestions
    if (text.includes('book') || text.includes('reserve')) {
      suggestions.push('meeting_room_booking', 'coworking_inquiry');
    }

    if (text.includes('price') || text.includes('cost')) {
      suggestions.push('pricing_inquiry');
    }

    if (text.includes('business') || text.includes('company')) {
      suggestions.push('virtual_office_inquiry', 'business_setup');
    }

    if (text.includes('help') || text.includes('problem')) {
      suggestions.push('support_request');
    }

    return suggestions.slice(0, 3); // Return top 3 suggestions
  }
}

export const mlIntentClassifier = MLIntentClassifier.getInstance();
