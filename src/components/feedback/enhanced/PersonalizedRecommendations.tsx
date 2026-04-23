import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { ThumbsUp, ThumbsDown, MessageSquare, Send, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface PersonalizedRecommendationsProps {
  feedbackData: any;
  onDataChange: (field: string, value: any) => void;
  onSubmit: () => void;
  onPrevious: () => void;
  isSubmitting: boolean;
}

export const PersonalizedRecommendations: React.FC<PersonalizedRecommendationsProps> = ({
  feedbackData,
  onDataChange,
  onSubmit,
  onPrevious,
  isSubmitting
}) => {
  const renderNPSRating = (value: number, onChange: (value: number) => void) => (
    <div className="space-y-4">
      <Slider
        value={[value]}
        onValueChange={(values) => onChange(values[0])}
        max={10}
        min={0}
        step={1}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span className="flex flex-col items-center">
          <ThumbsDown className="w-4 h-4 text-red-500 mb-1" />
          Not likely (0)
        </span>
        <span className="font-medium text-primary text-center">
          Score: {value}/10
          <br />
          <span className="text-xs">
            {value <= 6 && "Detractor"}
            {value >= 7 && value <= 8 && "Passive"}
            {value >= 9 && "Promoter"}
          </span>
        </span>
        <span className="flex flex-col items-center">
          <ThumbsUp className="w-4 h-4 text-green-500 mb-1" />
          Very likely (10)
        </span>
      </div>
    </div>
  );

  const canSubmit = feedbackData.recommendation_nps >= 0 && feedbackData.overall_experience > 0;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
          <MessageSquare className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-600">Final Thoughts</span>
        </div>
        <h2 className="heading-3 text-foreground">
          Help us grow our community
        </h2>
        <p className="body-base max-w-2xl mx-auto">
          Your recommendation helps other entrepreneurs discover the WorkCentral community and its business growth opportunities.
        </p>
      </motion.div>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-2xl border border-muted/50"
        >
          <Label className="text-base font-medium">
            How likely are you to recommend WorkCentral to other entrepreneurs?
          </Label>
          <p className="text-sm text-muted-foreground">
            Consider our services, community, impact on your business, and overall experience.
          </p>
          {renderNPSRating(
            feedbackData.recommendation_nps || 0,
            (value) => onDataChange('recommendation_nps', value)
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4 p-6 bg-gradient-to-r from-green-50 to-yellow-50 dark:from-green-950/20 dark:to-yellow-950/20 rounded-2xl border border-muted/50"
        >
          <Label className="text-base font-medium">Overall Experience Rating</Label>
          <Slider
            value={[feedbackData.overall_experience || 1]}
            onValueChange={(values) => onDataChange('overall_experience', values[0])}
            max={10}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Poor (1)</span>
            <span className="font-medium text-green-600">Score: {feedbackData.overall_experience || 1}/10</span>
            <span>Exceptional (10)</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">What would you tell other entrepreneurs about WorkCentral?</Label>
          <Textarea
            value={feedbackData.recommendation_message || ''}
            onChange={(e) => onDataChange('recommendation_message', e.target.value)}
            placeholder="Share why you would (or wouldn't) recommend WorkCentral to fellow entrepreneurs. What should they know about the community, services, and business impact?"
            rows={4}
            className="premium-input"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">Any final suggestions for improvement?</Label>
          <Textarea
            value={feedbackData.improvement_suggestions || ''}
            onChange={(e) => onDataChange('improvement_suggestions', e.target.value)}
            placeholder="Help us enhance the WorkCentral experience. What services, features, or community initiatives would you like to see?"
            rows={3}
            className="premium-input"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl border border-primary/20"
        >
          <h3 className="font-semibold text-foreground mb-3">What happens after you submit?</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Our team reviews your feedback within 24 hours
            </p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 bg-secondary rounded-full"></span>
              You'll receive personalized service recommendations
            </p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Your success story may be featured in our community spotlight
            </p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 bg-secondary rounded-full"></span>
              Priority access to new services that match your business needs
            </p>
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
          onClick={onSubmit}
          disabled={!canSubmit || isSubmitting}
          className="premium-button px-8"
        >
          {isSubmitting ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"
              />
              Submitting...
            </>
          ) : (
            <>
              Submit My Success Story
              <Send className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};