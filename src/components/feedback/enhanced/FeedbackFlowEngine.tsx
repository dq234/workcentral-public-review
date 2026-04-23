import React from 'react';

type ServiceType = 
  | 'workspace_booking' 
  | 'training_services' 
  | 'recruitment_services'
  | 'private_office' 
  | 'shared_spaces' 
  | 'virtual_office' 
  | 'meeting_rooms'
  | 'business_formation' 
  | 'digital_tools'
  | 'general_inquiry';

type FeedbackStage = 
  | 'post_inquiry' 
  | 'post_booking' 
  | 'post_service' 
  | 'follow_up'
  | 'complaint_resolution' 
  | 'retention_check';

interface FeedbackFlowEngineProps {
  serviceType: ServiceType;
  feedbackStage: FeedbackStage;
  feedbackData: any;
  userProfile: any;
}

// Advanced feedback flow logic engine
export class FeedbackFlowEngine {
  private serviceType: ServiceType;
  private feedbackStage: FeedbackStage;
  private feedbackData: any;
  private userProfile: any;

  constructor({ serviceType, feedbackStage, feedbackData, userProfile }: FeedbackFlowEngineProps) {
    this.serviceType = serviceType;
    this.feedbackStage = feedbackStage;
    this.feedbackData = feedbackData;
    this.userProfile = userProfile;
  }

  // Determine the optimal question flow based on service and context
  getOptimalQuestionFlow(): string[] {
    const baseFlow = ['welcome', 'service_specific', 'business_impact', 'community_value'];
    
    // Add conditional steps based on service type and responses
    const conditionalSteps = this.getConditionalSteps();
    const dynamicFlow = [...baseFlow];

    // Insert conditional steps at appropriate positions
    conditionalSteps.forEach(step => {
      if (step.insertAfter) {
        const insertIndex = dynamicFlow.indexOf(step.insertAfter) + 1;
        dynamicFlow.splice(insertIndex, 0, step.stepId);
      } else {
        dynamicFlow.push(step.stepId);
      }
    });

    // Always end with success story and recommendations
    dynamicFlow.push('success_story', 'recommendations');
    
    return dynamicFlow;
  }

  // Get service-specific conditional steps
  private getConditionalSteps(): Array<{stepId: string, insertAfter?: string, condition?: () => boolean}> {
    const steps: Array<{stepId: string, insertAfter?: string, condition?: () => boolean}> = [];

    switch (this.serviceType) {
      case 'workspace_booking':
        if (this.feedbackStage === 'post_service') {
          steps.push({
            stepId: 'productivity_assessment',
            insertAfter: 'service_specific',
            condition: () => this.feedbackData.specific_feedback?.productivity_impact >= 7
          });
        }
        break;

      case 'training_services':
        steps.push({
          stepId: 'skill_application',
          insertAfter: 'service_specific',
          condition: () => this.feedbackData.specific_feedback?.skill_acquisition >= 6
        });
        if (this.isBusinessOwner()) {
          steps.push({
            stepId: 'team_training_needs',
            insertAfter: 'business_impact'
          });
        }
        break;

      case 'recruitment_services':
        if (this.feedbackData.specific_feedback?.hiring_success?.includes('hired')) {
          steps.push({
            stepId: 'hire_performance',
            insertAfter: 'service_specific'
          });
        }
        if (this.isScalingBusiness()) {
          steps.push({
            stepId: 'future_hiring_needs',
            insertAfter: 'business_impact'
          });
        }
        break;

      case 'private_office':
        steps.push({
          stepId: 'expansion_plans',
          insertAfter: 'business_impact',
          condition: () => this.feedbackData.business_impact_score >= 8
        });
        break;

      case 'business_formation':
        steps.push({
          stepId: 'compliance_confidence',
          insertAfter: 'service_specific'
        });
        if (this.isStartup()) {
          steps.push({
            stepId: 'startup_support_needs',
            insertAfter: 'business_impact'
          });
        }
        break;
    }

    // Filter steps based on conditions
    return steps.filter(step => !step.condition || step.condition());
  }

  // Determine if user is a business owner
  private isBusinessOwner(): boolean {
    return this.userProfile?.business_role === 'owner' || 
           this.userProfile?.business_role === 'founder' ||
           this.feedbackData.specific_feedback?.business_type === 'owner';
  }

  // Determine if this is a scaling business
  private isScalingBusiness(): boolean {
    return this.feedbackData.business_impact_score >= 7 ||
           this.feedbackData.growth_enablement_score >= 8 ||
           this.feedbackData.specific_feedback?.business_stage === 'scaling';
  }

  // Determine if this is a startup
  private isStartup(): boolean {
    return this.userProfile?.business_stage === 'startup' ||
           this.feedbackData.specific_feedback?.business_age === 'under_1_year';
  }

  // Get personalized questions based on context
  getPersonalizedQuestions(stepId: string): any[] {
    const personalizedQuestions: Record<string, any[]> = {
      productivity_assessment: [
        {
          id: 'focus_improvement',
          type: 'slider',
          label: 'How much did the workspace improve your focus?',
          min: 1, max: 10,
          condition: () => this.feedbackData.specific_feedback?.productivity_impact >= 7
        },
        {
          id: 'collaboration_quality',
          type: 'radio',
          label: 'How did the space affect team collaboration?',
          options: [
            { value: 'enhanced', label: 'Significantly enhanced collaboration' },
            { value: 'improved', label: 'Improved team interactions' },
            { value: 'neutral', label: 'No significant change' },
            { value: 'hindered', label: 'Actually hindered collaboration' }
          ]
        }
      ],

      skill_application: [
        {
          id: 'implementation_timeline',
          type: 'select',
          label: 'When will you implement these skills?',
          options: [
            { value: 'immediately', label: 'Already implementing' },
            { value: 'this_week', label: 'This week' },
            { value: 'this_month', label: 'This month' },
            { value: 'future', label: 'Future project' }
          ]
        },
        {
          id: 'skill_confidence',
          type: 'slider',
          label: 'How confident are you in applying these skills?',
          min: 1, max: 10
        }
      ],

      hire_performance: [
        {
          id: 'new_hire_integration',
          type: 'radio',
          label: 'How well has the new hire integrated into your team?',
          options: [
            { value: 'excellent', label: 'Excellent - exceeded expectations' },
            { value: 'good', label: 'Good - meeting expectations' },
            { value: 'adequate', label: 'Adequate - some challenges' },
            { value: 'poor', label: 'Poor - significant issues' }
          ]
        },
        {
          id: 'performance_timeline',
          type: 'select',
          label: 'How quickly did they become productive?',
          options: [
            { value: 'immediate', label: 'Immediately productive' },
            { value: 'days', label: 'Within days' },
            { value: 'weeks', label: 'Within weeks' },
            { value: 'months', label: 'Still ramping up' }
          ]
        }
      ],

      team_training_needs: [
        {
          id: 'team_size',
          type: 'select',
          label: 'How many team members need similar training?',
          options: [
            { value: '1-3', label: '1-3 team members' },
            { value: '4-10', label: '4-10 team members' },
            { value: '11-25', label: '11-25 team members' },
            { value: '25+', label: '25+ team members' }
          ]
        },
        {
          id: 'training_priority',
          type: 'slider',
          label: 'How important is team-wide training to your business?',
          min: 1, max: 10
        }
      ],

      future_hiring_needs: [
        {
          id: 'hiring_timeline',
          type: 'select',
          label: 'When do you plan to hire next?',
          options: [
            { value: 'month', label: 'Within a month' },
            { value: 'quarter', label: 'This quarter' },
            { value: 'year', label: 'This year' },
            { value: 'future', label: 'Future planning' }
          ]
        },
        {
          id: 'roles_needed',
          type: 'textarea',
          label: 'What roles are you planning to hire for?',
          placeholder: 'Describe the positions and skills you\'ll need...'
        }
      ],

      expansion_plans: [
        {
          id: 'space_expansion',
          type: 'radio',
          label: 'Are you considering expanding your office space?',
          options: [
            { value: 'yes_soon', label: 'Yes, within the next 3 months' },
            { value: 'yes_future', label: 'Yes, but in 6+ months' },
            { value: 'maybe', label: 'Maybe, depending on growth' },
            { value: 'no', label: 'No expansion plans currently' }
          ]
        },
        {
          id: 'team_growth',
          type: 'slider',
          label: 'How much do you expect your team to grow this year?',
          min: 0, max: 200
        }
      ],

      compliance_confidence: [
        {
          id: 'legal_comfort',
          type: 'slider',
          label: 'How comfortable are you with your legal compliance now?',
          min: 1, max: 10
        },
        {
          id: 'ongoing_support',
          type: 'radio',
          label: 'Do you need ongoing legal support?',
          options: [
            { value: 'yes_retainer', label: 'Yes, regular retainer support' },
            { value: 'yes_occasional', label: 'Yes, occasional consultation' },
            { value: 'maybe', label: 'Maybe for complex issues' },
            { value: 'no', label: 'No, we\'re set for now' }
          ]
        }
      ],

      startup_support_needs: [
        {
          id: 'biggest_challenge',
          type: 'select',
          label: 'What\'s your biggest business challenge right now?',
          options: [
            { value: 'funding', label: 'Raising funding' },
            { value: 'customers', label: 'Finding customers' },
            { value: 'team', label: 'Building the team' },
            { value: 'product', label: 'Product development' },
            { value: 'operations', label: 'Operations and processes' }
          ]
        },
        {
          id: 'support_interest',
          type: 'textarea',
          label: 'What kind of business support would be most valuable?',
          placeholder: 'Mentorship, networking, resources, etc...'
        }
      ]
    };

    return personalizedQuestions[stepId] || [];
  }

  // Calculate dynamic survey length based on engagement
  getOptimalSurveyLength(): number {
    const baseLength = 5; // minimum steps
    let additionalSteps = 0;

    // Add steps based on user engagement
    if (this.feedbackData.business_impact_score >= 8) {
      additionalSteps += 2; // High satisfaction = more willing to give feedback
    }

    // Add steps for business owners (more invested)
    if (this.isBusinessOwner()) {
      additionalSteps += 1;
    }

    // Add steps for users who write detailed responses
    const hasDetailedResponses = Object.values(this.feedbackData.specific_feedback || {})
      .some((response: any) => typeof response === 'string' && response.length > 100);
    
    if (hasDetailedResponses) {
      additionalSteps += 1;
    }

    return Math.min(baseLength + additionalSteps, 8); // Cap at 8 steps
  }

  // Get smart follow-up questions based on previous answers
  getSmartFollowUps(questionId: string, answer: any): any[] {
    const followUps: Record<string, any[]> = {
      'business_impact_score': [
        {
          condition: (answer: number) => answer >= 9,
          questions: [
            {
              id: 'success_story_details',
              type: 'textarea',
              label: 'Tell us more about this exceptional impact!',
              placeholder: 'We\'d love to hear the specific details of your success...'
            }
          ]
        },
        {
          condition: (answer: number) => answer <= 4,
          questions: [
            {
              id: 'improvement_priority',
              type: 'textarea',
              label: 'What could we improve to make a bigger impact?',
              placeholder: 'Help us understand what would make this service more valuable...'
            }
          ]
        }
      ],

      'hiring_success': [
        {
          condition: (answer: string) => answer === 'hired_excellent',
          questions: [
            {
              id: 'referral_likelihood',
              type: 'slider',
              label: 'How likely are you to refer our recruitment services?',
              min: 1, max: 10
            }
          ]
        }
      ],

      'training_relevance': [
        {
          condition: (answer: number) => answer >= 8,
          questions: [
            {
              id: 'additional_training',
              type: 'textarea',
              label: 'What additional training would benefit your business?',
              placeholder: 'Suggest topics or skills that would help you grow...'
            }
          ]
        }
      ]
    };

    const questionFollowUps = followUps[questionId] || [];
    
    return questionFollowUps
      .filter(followUp => followUp.condition(answer))
      .flatMap(followUp => followUp.questions);
  }

  // Get service-specific NPS calculation
  getServiceSpecificNPS(): number {
    const weights = this.getServiceNPSWeights();
    let weightedScore = 0;
    let totalWeight = 0;

    Object.entries(weights).forEach(([metric, weight]) => {
      const score = this.feedbackData[metric];
      if (score !== undefined) {
        weightedScore += score * weight;
        totalWeight += weight;
      }
    });

    return totalWeight > 0 ? weightedScore / totalWeight : 0;
  }

  // Get service-specific NPS weights
  private getServiceNPSWeights(): Record<string, number> {
    const baseWeights = {
      business_impact_score: 0.3,
      overall_experience: 0.3,
      community_value_score: 0.2,
      growth_enablement_score: 0.2
    };

    // Adjust weights based on service type
    switch (this.serviceType) {
      case 'training_services':
        return {
          ...baseWeights,
          business_impact_score: 0.4, // Higher weight on actual skill impact
          community_value_score: 0.1
        };

      case 'recruitment_services':
        return {
          ...baseWeights,
          business_impact_score: 0.5, // Hiring success is critical
          community_value_score: 0.1
        };

      case 'business_formation':
        return {
          ...baseWeights,
          business_impact_score: 0.4,
          overall_experience: 0.4, // Process experience is crucial
          community_value_score: 0.1
        };

      default:
        return baseWeights;
    }
  }
}

// React hook to use the feedback flow engine
export const useFeedbackFlowEngine = (props: FeedbackFlowEngineProps) => {
  const engine = React.useMemo(() => new FeedbackFlowEngine(props), [
    props.serviceType,
    props.feedbackStage,
    props.feedbackData,
    props.userProfile
  ]);

  return {
    getOptimalQuestionFlow: () => engine.getOptimalQuestionFlow(),
    getPersonalizedQuestions: (stepId: string) => engine.getPersonalizedQuestions(stepId),
    getOptimalSurveyLength: () => engine.getOptimalSurveyLength(),
    getSmartFollowUps: (questionId: string, answer: any) => engine.getSmartFollowUps(questionId, answer),
    getServiceSpecificNPS: () => engine.getServiceSpecificNPS()
  };
};