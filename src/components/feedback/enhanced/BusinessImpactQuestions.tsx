import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { TrendingUp, Clock, Target, DollarSign, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface BusinessImpactQuestionsProps {
  feedbackData: any;
  onDataChange: (field: string, value: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirstStep: boolean;
}

export const BusinessImpactQuestions: React.FC<BusinessImpactQuestionsProps> = ({
  feedbackData,
  onDataChange,
  onNext,
  onPrevious,
  isFirstStep
}) => {
  const renderImpactRating = (value: number, onChange: (value: number) => void, label: string, icon: React.ReactNode) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 p-6 bg-gradient-to-r from-muted/30 to-muted/10 rounded-2xl border border-muted/50"
    >
      <div className="flex items-center gap-3">
        {icon}
        <Label className="text-base font-medium">{label}</Label>
      </div>
      
      <div className="space-y-3">
        <Slider
          value={[value]}
          onValueChange={(values) => onChange(values[0])}
          max={10}
          min={1}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>No Impact</span>
          <span className="font-medium text-primary">Score: {value}/10</span>
          <span>Transformational</span>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground">
        {value <= 3 && "Limited business impact"}
        {value >= 4 && value <= 6 && "Moderate positive impact"}
        {value >= 7 && value <= 8 && "Significant business advancement"}
        {value >= 9 && "Game-changing for business growth"}
      </div>
    </motion.div>
  );

  const canProceed = 
    feedbackData.business_impact_score > 0 && 
    feedbackData.growth_enablement_score > 0 &&
    feedbackData.time_saved_hours > 0;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Business Impact Assessment</span>
        </div>
        <h2 className="heading-3 text-foreground">
          How has WorkCentral accelerated your business growth?
        </h2>
        <p className="body-base max-w-2xl mx-auto">
          Help us understand the real business value we've delivered to you and your company.
        </p>
      </motion.div>

      <div className="space-y-6">
        {renderImpactRating(
          feedbackData.business_impact_score || 1,
          (value) => onDataChange('business_impact_score', value),
          "Overall Business Impact",
          <TrendingUp className="w-5 h-5 text-primary" />
        )}

        {renderImpactRating(
          feedbackData.growth_enablement_score || 1,
          (value) => onDataChange('growth_enablement_score', value),
          "Growth Enablement Level",
          <Target className="w-5 h-5 text-secondary" />
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 rounded-2xl border border-muted/50"
        >
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-green-600" />
            <Label className="text-base font-medium">Time Saved (Weekly Hours)</Label>
          </div>
          
          <Slider
            value={[feedbackData.time_saved_hours || 1]}
            onValueChange={(values) => onDataChange('time_saved_hours', values[0])}
            max={40}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1 hour</span>
            <span className="font-medium text-green-600">{feedbackData.time_saved_hours || 1} hours/week</span>
            <span>40+ hours</span>
          </div>
          
          <div className="text-sm text-green-700 dark:text-green-400 font-medium">
            Estimated annual time savings: {((feedbackData.time_saved_hours || 1) * 52).toLocaleString()} hours
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3">
            <DollarSign className="w-5 h-5 text-primary" />
            <Label className="text-base font-medium">Expected ROI on your WorkCentral investment</Label>
          </div>
          
          <Select value={feedbackData.roi_expectation || ''} onValueChange={(value) => onDataChange('roi_expectation', value)}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Select your expected ROI range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="break_even">Break even (0% ROI)</SelectItem>
              <SelectItem value="low_positive">Modest return (1-50% ROI)</SelectItem>
              <SelectItem value="good_return">Good return (51-100% ROI)</SelectItem>
              <SelectItem value="excellent_return">Excellent return (101-200% ROI)</SelectItem>
              <SelectItem value="exceptional_return">Exceptional return (200%+ ROI)</SelectItem>
              <SelectItem value="transformational">Transformational (couldn't quantify)</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">How has WorkCentral contributed to your business advancement?</Label>
          <Textarea
            value={feedbackData.business_advancement || ''}
            onChange={(e) => onDataChange('business_advancement', e.target.value)}
            placeholder="Share specific examples of how WorkCentral helped advance your business goals, secure new clients, improve operations, etc."
            rows={4}
            className="premium-input"
          />
        </motion.div>
      </div>

      <div className="flex justify-between pt-6 border-t border-muted/30">
        <Button 
          variant="outline" 
          onClick={onPrevious}
          disabled={isFirstStep}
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
          Continue to Community Value
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};