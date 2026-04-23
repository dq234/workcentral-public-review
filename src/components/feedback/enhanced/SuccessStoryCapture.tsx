import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { BookOpen, Camera, Share2, Award, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface SuccessStoryCaptureProps {
  feedbackData: any;
  onDataChange: (field: string, value: any) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const SuccessStoryCapture: React.FC<SuccessStoryCaptureProps> = ({
  feedbackData,
  onDataChange,
  onNext,
  onPrevious
}) => {
  const canProceed = feedbackData.success_story && feedbackData.success_story.length > 50;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
          <BookOpen className="w-4 h-4 text-orange-600" />
          <span className="text-sm font-medium text-orange-600">Success Story</span>
        </div>
        <h2 className="heading-3 text-foreground">
          Share your WorkCentral success story
        </h2>
        <p className="body-base max-w-2xl mx-auto">
          Your story could inspire other entrepreneurs and showcase the real impact of our community.
        </p>
      </motion.div>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-600" />
            Tell us your success story
          </Label>
          <div className="text-sm text-muted-foreground mb-3">
            Share specific achievements, milestones, or breakthroughs that happened during or because of your time at WorkCentral.
          </div>
          <Textarea
            value={feedbackData.success_story || ''}
            onChange={(e) => onDataChange('success_story', e.target.value)}
            placeholder="Example: 'Since joining WorkCentral 6 months ago, I've grown my client base from 3 to 15 clients, increased revenue by 200%, and formed a strategic partnership with another member that led to my biggest contract yet. The networking events and collaborative atmosphere were game-changers for my business...'"
            rows={6}
            className="premium-input min-h-[120px]"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Minimum 50 characters for a meaningful story</span>
            <span className={`${(feedbackData.success_story?.length || 0) >= 50 ? 'text-green-600' : 'text-orange-600'}`}>
              {feedbackData.success_story?.length || 0} characters
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">What type of success would you like to highlight?</Label>
          <RadioGroup 
            value={feedbackData.success_type || ''}
            onValueChange={(value) => onDataChange('success_type', value)}
            className="grid grid-cols-1 gap-3"
          >
            {[
              { value: 'revenue_growth', label: 'Revenue Growth & Financial Success', icon: '💰' },
              { value: 'client_acquisition', label: 'New Client Acquisition', icon: '🤝' },
              { value: 'business_expansion', label: 'Business Expansion or Scaling', icon: '📈' },
              { value: 'partnerships', label: 'Strategic Partnerships Formed', icon: '🤝' },
              { value: 'product_launch', label: 'Successful Product/Service Launch', icon: '🚀' },
              { value: 'team_growth', label: 'Team Building & Hiring Success', icon: '👥' },
              { value: 'skills_development', label: 'Personal/Professional Development', icon: '🎯' },
              { value: 'operational_efficiency', label: 'Improved Operations & Productivity', icon: '⚡' }
            ].map((option) => (
              <div key={option.value} className="flex items-center space-x-3 p-4 rounded-lg border border-muted hover:bg-muted/30 transition-colors">
                <RadioGroupItem value={option.value} id={option.value} />
                <Label htmlFor={option.value} className="flex-1 cursor-pointer flex items-center gap-3">
                  <span className="text-lg">{option.icon}</span>
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 rounded-2xl"
        >
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-green-600" />
            Story Sharing Preferences
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <Checkbox 
                id="share_story"
                checked={feedbackData.can_share_story || false}
                onCheckedChange={(checked) => onDataChange('can_share_story', checked)}
              />
              <div className="space-y-1">
                <Label htmlFor="share_story" className="cursor-pointer font-medium">
                  Yes, you can share my success story
                </Label>
                <p className="text-sm text-muted-foreground">
                  We may feature your story in our marketing materials, website, or community spotlights to inspire other entrepreneurs.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox 
                id="contact_permission"
                checked={feedbackData.can_contact_for_case_study || false}
                onCheckedChange={(checked) => onDataChange('can_contact_for_case_study', checked)}
              />
              <div className="space-y-1">
                <Label htmlFor="contact_permission" className="cursor-pointer font-medium">
                  You can contact me for a detailed case study
                </Label>
                <p className="text-sm text-muted-foreground">
                  We might reach out to create a more comprehensive success story with photos, quotes, and detailed metrics.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox 
                id="testimonial_permission"
                checked={feedbackData.can_use_as_testimonial || false}
                onCheckedChange={(checked) => onDataChange('can_use_as_testimonial', checked)}
              />
              <div className="space-y-1">
                <Label htmlFor="testimonial_permission" className="cursor-pointer font-medium">
                  You can use this as a testimonial
                </Label>
                <p className="text-sm text-muted-foreground">
                  We may use portions of your story as testimonials on our website and in promotional materials.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
        >
          <div className="flex items-start gap-3">
            <Camera className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-yellow-800 dark:text-yellow-200">Success Story Benefits</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Members who share their stories often receive priority access to new services, invitations to exclusive events, 
                and opportunities to mentor other entrepreneurs in our community.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex justify-between pt-6 border-t border-muted/30">
        <Button 
          variant="outline" 
          onClick={onPrevious}
          className="px-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        
        <Button 
          onClick={onNext}
          disabled={!canProceed}
          className="premium-button px-6"
        >
          Continue to Recommendations
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};