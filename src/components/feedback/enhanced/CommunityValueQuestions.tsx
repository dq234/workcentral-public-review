import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Users, Network, Handshake, Star, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface CommunityValueQuestionsProps {
  feedbackData: any;
  onDataChange: (field: string, value: any) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const CommunityValueQuestions: React.FC<CommunityValueQuestionsProps> = ({
  feedbackData,
  onDataChange,
  onNext,
  onPrevious
}) => {
  const renderCommunityRating = (value: number, onChange: (value: number) => void, label: string, icon: React.ReactNode) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-2xl border border-muted/50"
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
          <span>Poor</span>
          <span className="font-medium text-purple-600">Score: {value}/10</span>
          <span>Exceptional</span>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground">
        {value <= 3 && "Limited community engagement"}
        {value >= 4 && value <= 6 && "Good community atmosphere"}
        {value >= 7 && value <= 8 && "Strong community connections"}
        {value >= 9 && "Outstanding community ecosystem"}
      </div>
    </motion.div>
  );

  const canProceed = feedbackData.community_value_score > 0 && feedbackData.networking_value > 0;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
          <Users className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-purple-600">Community Value</span>
        </div>
        <h2 className="heading-3 text-foreground">
          How valuable is the WorkCentral community to your business?
        </h2>
        <p className="body-base max-w-2xl mx-auto">
          Your connections and collaborative opportunities are at the heart of our community's success.
        </p>
      </motion.div>

      <div className="space-y-6">
        {renderCommunityRating(
          feedbackData.community_value_score || 1,
          (value) => onDataChange('community_value_score', value),
          "Overall Community Experience",
          <Users className="w-5 h-5 text-purple-600" />
        )}

        {renderCommunityRating(
          feedbackData.networking_value || 1,
          (value) => onDataChange('networking_value', value),
          "Networking & Business Connection Value",
          <Network className="w-5 h-5 text-blue-600" />
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3">
            <Handshake className="w-5 h-5 text-green-600" />
            <Label className="text-base font-medium">Have you made valuable business connections at WorkCentral?</Label>
          </div>
          
          <RadioGroup 
            value={feedbackData.business_connections || ''}
            onValueChange={(value) => onDataChange('business_connections', value)}
            className="grid grid-cols-1 gap-3"
          >
            <div className="flex items-center space-x-3 p-4 rounded-lg border border-muted hover:bg-muted/30 transition-colors">
              <RadioGroupItem value="yes_multiple" id="yes_multiple" />
              <Label htmlFor="yes_multiple" className="flex-1 cursor-pointer">
                Yes, multiple valuable connections that led to business opportunities
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-lg border border-muted hover:bg-muted/30 transition-colors">
              <RadioGroupItem value="yes_some" id="yes_some" />
              <Label htmlFor="yes_some" className="flex-1 cursor-pointer">
                Yes, a few good connections with potential for future collaboration
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-lg border border-muted hover:bg-muted/30 transition-colors">
              <RadioGroupItem value="casual" id="casual" />
              <Label htmlFor="casual" className="flex-1 cursor-pointer">
                Some casual networking, but nothing concrete yet
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-lg border border-muted hover:bg-muted/30 transition-colors">
              <RadioGroupItem value="no" id="no" />
              <Label htmlFor="no" className="flex-1 cursor-pointer">
                Haven't had networking opportunities yet
              </Label>
            </div>
          </RadioGroup>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">Share your community experience and connections made</Label>
          <Textarea
            value={feedbackData.community_feedback || ''}
            onChange={(e) => onDataChange('community_feedback', e.target.value)}
            placeholder="Tell us about the people you've met, collaborations formed, or how the community atmosphere has impacted your business..."
            rows={4}
            className="premium-input"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-2xl"
        >
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Community Impact Highlights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <p className="font-medium text-blue-700 dark:text-blue-400">Business Connections:</p>
              <p className="text-muted-foreground">Network with like-minded entrepreneurs</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-purple-700 dark:text-purple-400">Knowledge Sharing:</p>
              <p className="text-muted-foreground">Learn from experienced business owners</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-green-700 dark:text-green-400">Collaboration:</p>
              <p className="text-muted-foreground">Find partners and team members</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-orange-700 dark:text-orange-400">Growth Support:</p>
              <p className="text-muted-foreground">Access mentorship and guidance</p>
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
          Continue to Success Story
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};