import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Send, Star, TrendingUp, Users, Target } from "lucide-react";

interface SurveyData {
  // Business Info
  businessName: string;
  industry: string;
  businessSize: string;
  website: string;
  
  // Current Social Media
  currentPlatforms: string[];
  currentChallenges: string[];
  currentPostFrequency: string;
  satisfactionLevel: number[];
  
  // Social Media Handles
  hasSocialMedia: boolean;
  instagramHandle: string;
  facebookHandle: string;
  linkedinHandle: string;
  tiktokHandle: string;
  twitterHandle: string;
  youtubeHandle: string;
  
  // Goals & Objectives
  primaryGoals: string[];
  targetAudience: string;
  brandVoice: string;
  
  // Content Preferences
  contentTypes: string[];
  videoImportance: number[];
  designPreferences: string;
  
  // Budget & Timeline
  budgetRange: string;
  startTimeline: string;
  contractLength: string;
  
  // Contact Info
  contactName: string;
  email: string;
  phone: string;
  preferredContact: string;
}

const SocialMediaClientSurvey: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [surveyData, setSurveyData] = useState<SurveyData>({
    businessName: '',
    industry: '',
    businessSize: '',
    website: '',
    currentPlatforms: [],
    currentChallenges: [],
    currentPostFrequency: '',
    satisfactionLevel: [3],
    hasSocialMedia: false,
    instagramHandle: '',
    facebookHandle: '',
    linkedinHandle: '',
    tiktokHandle: '',
    twitterHandle: '',
    youtubeHandle: '',
    primaryGoals: [],
    targetAudience: '',
    brandVoice: '',
    contentTypes: [],
    videoImportance: [5],
    designPreferences: '',
    budgetRange: '',
    startTimeline: '',
    contractLength: '',
    contactName: '',
    email: '',
    phone: '',
    preferredContact: ''
  });

  const totalSteps = 5;

  const handleArrayChange = (field: keyof SurveyData, value: string, checked: boolean) => {
    setSurveyData(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field] as string[]), value]
        : (prev[field] as string[]).filter(item => item !== value)
    }));
  };

  const handleInputChange = (field: keyof SurveyData, value: any) => {
    setSurveyData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getRecommendedPackage = () => {
    const budget = parseInt(surveyData.budgetRange.replace(/[^0-9]/g, ''));
    const needsVideo = surveyData.videoImportance[0] >= 7;
    const isLargeBusiness = surveyData.businessSize === 'large' || surveyData.businessSize === 'enterprise';
    
    if (budget >= 300000 || needsVideo || isLargeBusiness) {
      return 'Ultra Pack';
    } else if (budget >= 200000 || surveyData.contentTypes.includes('graphics')) {
      return 'Midi Pack';
    } else {
      return 'Micro Pack';
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      const recommendedPackage = getRecommendedPackage();
      
      // Create survey entry first if it doesn't exist
      let surveyId;
      try {
        const { data: existingSurvey } = await supabase
          .from('surveys')
          .select('id')
          .eq('title', 'Social Media Discovery Survey')
          .single();
          
        if (existingSurvey) {
          surveyId = existingSurvey.id;
        } else {
          const { data: newSurvey, error: surveyCreateError } = await supabase
            .from('surveys')
            .insert({
              title: 'Social Media Discovery Survey',
              description: 'Survey to understand client social media needs and recommend appropriate packages',
              status: 'published',
              settings: { type: 'lead_generation' },
              theme: { primaryColor: '#3b82f6' }
            })
            .select('id')
            .single();
            
          if (surveyCreateError) throw surveyCreateError;
          surveyId = newSurvey.id;
        }
      } catch (surveySetupError) {
        console.warn('Survey setup issue:', surveySetupError);
        // Generate a temporary ID if survey creation fails
        surveyId = '00000000-0000-0000-0000-000000000000';
      }

      // Save survey response with correct schema
      const now = new Date().toISOString();
      const { data: surveyResponse, error: surveyError } = await supabase
        .from('survey_responses')
        .insert({
          survey_id: surveyId,
          respondent_email: surveyData.email,
          respondent_metadata: {
            ...surveyData,
            recommendedPackage,
            completedAt: now,
            source: 'direct_outreach'
          },
          started_at: now, // Required NOT NULL field
          completed_at: now,
          is_complete: true
        })
        .select()
        .single();

      if (surveyError) {
        console.error('Survey response error:', surveyError);
        throw new Error('Failed to save survey response');
      }

      // Trigger social media audit generation
      try {
        const { data: auditResult, error: auditError } = await supabase.functions.invoke('generate-social-audit', {
          body: {
            surveyResponseId: surveyResponse.id,
            email: surveyData.email,
            name: surveyData.contactName,
            businessName: surveyData.businessName,
            industry: surveyData.industry,
            hasSocialMedia: surveyData.hasSocialMedia,
            socialHandles: {
              instagram: surveyData.instagramHandle,
              facebook: surveyData.facebookHandle,
              linkedin: surveyData.linkedinHandle,
              twitter: surveyData.twitterHandle,
              tiktok: surveyData.tiktokHandle,
              youtube: surveyData.youtubeHandle
            },
            recommendedPackage,
            surveyData: surveyData
          }
        });

        if (auditError) {
          console.warn('Audit generation failed:', auditError);
        } else {
          console.log('Audit generation initiated:', auditResult);
        }
      } catch (auditError) {
        console.error('Audit generation failed:', auditError);
        // Don't fail the entire submission if audit fails
      }

      toast.success("Survey submitted successfully! We'll be in touch within 24 hours.");
      
      // Reset form or redirect
      setCurrentStep(6); // Show thank you step
      
    } catch (error) {
      console.error('Survey submission error:', error);
      toast.error("Failed to submit survey. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Users className="w-12 h-12 text-primary mx-auto mb-2" />
              <h3 className="text-xl font-semibold">Tell us about your business</h3>
              <p className="text-muted-foreground">Help us understand your company and industry</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="businessName">Business Name *</Label>
                <Input
                  id="businessName"
                  value={surveyData.businessName}
                  onChange={(e) => handleInputChange('businessName', e.target.value)}
                  placeholder="Enter your business name"
                />
              </div>

              <div>
                <Label htmlFor="industry">Industry *</Label>
                <Select value={surveyData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="hospitality">Hospitality</SelectItem>
                    <SelectItem value="real-estate">Real Estate</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="businessSize">Business Size</Label>
                <Select value={surveyData.businessSize} onValueChange={(value) => handleInputChange('businessSize', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select business size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="startup">Startup (1-10 employees)</SelectItem>
                    <SelectItem value="small">Small (11-50 employees)</SelectItem>
                    <SelectItem value="medium">Medium (51-200 employees)</SelectItem>
                    <SelectItem value="large">Large (201+ employees)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="website">Website (Optional)</Label>
                <Input
                  id="website"
                  value={surveyData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <TrendingUp className="w-12 h-12 text-primary mx-auto mb-2" />
              <h3 className="text-xl font-semibold">Current Social Media Presence</h3>
              <p className="text-muted-foreground">Let us know about your existing social media activities</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Do you currently have social media accounts for your business?</Label>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasSocialMedia"
                      checked={surveyData.hasSocialMedia}
                      onCheckedChange={(checked) => handleInputChange('hasSocialMedia', checked as boolean)}
                    />
                    <Label htmlFor="hasSocialMedia">Yes, we have social media accounts</Label>
                  </div>
                </div>
              </div>

              {surveyData.hasSocialMedia && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                  <div className="text-sm font-medium text-muted-foreground mb-2">
                    Please provide your social media handles (we'll use these for your free audit):
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="instagramHandle">Instagram Handle</Label>
                      <Input
                        id="instagramHandle"
                        value={surveyData.instagramHandle}
                        onChange={(e) => handleInputChange('instagramHandle', e.target.value)}
                        placeholder="@yourbusiness"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="facebookHandle">Facebook Page</Label>
                      <Input
                        id="facebookHandle"
                        value={surveyData.facebookHandle}
                        onChange={(e) => handleInputChange('facebookHandle', e.target.value)}
                        placeholder="facebook.com/yourbusiness"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="linkedinHandle">LinkedIn Page</Label>
                      <Input
                        id="linkedinHandle"
                        value={surveyData.linkedinHandle}
                        onChange={(e) => handleInputChange('linkedinHandle', e.target.value)}
                        placeholder="linkedin.com/company/yourbusiness"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="twitterHandle">Twitter/X Handle</Label>
                      <Input
                        id="twitterHandle"
                        value={surveyData.twitterHandle}
                        onChange={(e) => handleInputChange('twitterHandle', e.target.value)}
                        placeholder="@yourbusiness"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="tiktokHandle">TikTok Handle</Label>
                      <Input
                        id="tiktokHandle"
                        value={surveyData.tiktokHandle}
                        onChange={(e) => handleInputChange('tiktokHandle', e.target.value)}
                        placeholder="@yourbusiness"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="youtubeHandle">YouTube Channel</Label>
                      <Input
                        id="youtubeHandle"
                        value={surveyData.youtubeHandle}
                        onChange={(e) => handleInputChange('youtubeHandle', e.target.value)}
                        placeholder="youtube.com/@yourbusiness"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <Label>Which platforms are you currently using? (Select all that apply)</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {['Facebook', 'Instagram', 'Twitter', 'LinkedIn', 'TikTok', 'YouTube'].map((platform) => (
                    <div key={platform} className="flex items-center space-x-2">
                      <Checkbox
                        id={platform}
                        checked={surveyData.currentPlatforms.includes(platform)}
                        onCheckedChange={(checked) => handleArrayChange('currentPlatforms', platform, checked as boolean)}
                      />
                      <Label htmlFor={platform}>{platform}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>How often do you currently post?</Label>
                <RadioGroup value={surveyData.currentPostFrequency} onValueChange={(value) => handleInputChange('currentPostFrequency', value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="never" id="never" />
                    <Label htmlFor="never">Never/Rarely</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="weekly" id="weekly" />
                    <Label htmlFor="weekly">1-2 times per week</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="several-weekly" id="several-weekly" />
                    <Label htmlFor="several-weekly">3-5 times per week</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="daily" id="daily" />
                    <Label htmlFor="daily">Daily</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label>Current satisfaction with social media results (1-10)</Label>
                <div className="px-3 mt-2">
                  <Slider
                    value={surveyData.satisfactionLevel}
                    onValueChange={(value) => handleInputChange('satisfactionLevel', value)}
                    max={10}
                    min={1}
                    step={1}
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>Very Unsatisfied</span>
                    <span>Score: {surveyData.satisfactionLevel[0]}</span>
                    <span>Very Satisfied</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Target className="w-12 h-12 text-primary mx-auto mb-2" />
              <h3 className="text-xl font-semibold">Goals & Objectives</h3>
              <p className="text-muted-foreground">What do you want to achieve with social media?</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Primary Goals (Select all that apply)</Label>
                <div className="grid grid-cols-1 gap-3 mt-2">
                  {[
                    'Increase brand awareness',
                    'Generate leads',
                    'Drive website traffic',
                    'Boost sales',
                    'Improve customer engagement',
                    'Build community',
                    'Establish thought leadership'
                  ].map((goal) => (
                    <div key={goal} className="flex items-center space-x-2">
                      <Checkbox
                        id={goal}
                        checked={surveyData.primaryGoals.includes(goal)}
                        onCheckedChange={(checked) => handleArrayChange('primaryGoals', goal, checked as boolean)}
                      />
                      <Label htmlFor={goal}>{goal}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="targetAudience">Describe your target audience</Label>
                <Textarea
                  id="targetAudience"
                  value={surveyData.targetAudience}
                  onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                  placeholder="e.g., Young professionals aged 25-35 interested in technology..."
                />
              </div>

              <div>
                <Label htmlFor="brandVoice">How would you describe your brand voice?</Label>
                <Select value={surveyData.brandVoice} onValueChange={(value) => handleInputChange('brandVoice', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select brand voice" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional & Formal</SelectItem>
                    <SelectItem value="friendly">Friendly & Approachable</SelectItem>
                    <SelectItem value="casual">Casual & Conversational</SelectItem>
                    <SelectItem value="authoritative">Authoritative & Expert</SelectItem>
                    <SelectItem value="playful">Playful & Creative</SelectItem>
                    <SelectItem value="inspirational">Inspirational & Motivational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Star className="w-12 h-12 text-primary mx-auto mb-2" />
              <h3 className="text-xl font-semibold">Content Preferences</h3>
              <p className="text-muted-foreground">What type of content resonates with your audience?</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Preferred content types (Select all that apply)</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {['Text posts', 'Images/Graphics', 'Videos', 'Stories', 'Live streams', 'User-generated content'].map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={type}
                        checked={surveyData.contentTypes.includes(type)}
                        onCheckedChange={(checked) => handleArrayChange('contentTypes', type, checked as boolean)}
                      />
                      <Label htmlFor={type}>{type}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>How important is video content for your brand? (1-10)</Label>
                <div className="px-3 mt-2">
                  <Slider
                    value={surveyData.videoImportance}
                    onValueChange={(value) => handleInputChange('videoImportance', value)}
                    max={10}
                    min={1}
                    step={1}
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>Not Important</span>
                    <span>Score: {surveyData.videoImportance[0]}</span>
                    <span>Very Important</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Visual Style Preferences (Select all that apply)</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {[
                      'Modern & Clean',
                      'Bold & Vibrant', 
                      'Minimalist',
                      'Professional Corporate',
                      'Creative & Artistic',
                      'Playful & Fun'
                    ].map((style) => (
                      <div key={style} className="flex items-center space-x-2">
                        <Checkbox
                          id={style}
                          checked={surveyData.designPreferences.includes(style)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              handleInputChange('designPreferences', 
                                surveyData.designPreferences + (surveyData.designPreferences ? ', ' : '') + style
                              );
                            } else {
                              handleInputChange('designPreferences', 
                                surveyData.designPreferences.replace(new RegExp(`,?\\s*${style}`, 'g'), '').replace(/^,\s*/, '')
                              );
                            }
                          }}
                        />
                        <Label htmlFor={style}>{style}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Color Palette Preference</Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {[
                      { name: 'Cool Blues & Grays', colors: ['#3B82F6', '#64748B', '#F8FAFC'] },
                      { name: 'Warm Earth Tones', colors: ['#EA580C', '#92400E', '#FEF3C7'] },
                      { name: 'Bold & Bright', colors: ['#EF4444', '#F59E0B', '#10B981'] },
                      { name: 'Elegant Monochrome', colors: ['#000000', '#374151', '#F9FAFB'] },
                      { name: 'Soft Pastels', colors: ['#EC4899', '#8B5CF6', '#06B6D4'] },
                      { name: 'Let us choose', colors: ['#6B7280', '#6B7280', '#6B7280'] }
                    ].map((palette) => (
                      <div key={palette.name} className="cursor-pointer" onClick={() => {
                        const currentColors = surveyData.designPreferences;
                        const paletteText = `Color Palette: ${palette.name}`;
                        if (!currentColors.includes(paletteText)) {
                          // Remove any existing palette preference
                          const cleanedPrefs = currentColors.replace(/Color Palette:[^,]*(,\s*)?/g, '');
                          handleInputChange('designPreferences', 
                            cleanedPrefs + (cleanedPrefs ? ', ' : '') + paletteText
                          );
                        }
                      }}>
                        <div className="p-3 border rounded-lg hover:bg-muted transition-colors">
                          <div className="flex space-x-1 mb-2">
                            {palette.colors.map((color, i) => (
                              <div key={i} className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
                            ))}
                          </div>
                          <p className="text-xs text-center">{palette.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Typography Style</Label>
                  <Select value={surveyData.designPreferences.includes('Typography:') ? 
                    surveyData.designPreferences.split('Typography: ')[1]?.split(',')[0] || '' : ''
                  } onValueChange={(value) => {
                    const currentPrefs = surveyData.designPreferences;
                    const cleanedPrefs = currentPrefs.replace(/Typography:[^,]*(,\s*)?/g, '');
                    handleInputChange('designPreferences', 
                      cleanedPrefs + (cleanedPrefs ? ', ' : '') + `Typography: ${value}`
                    );
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose typography style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Modern Sans-serif">Modern Sans-serif (Clean & Professional)</SelectItem>
                      <SelectItem value="Classic Serif">Classic Serif (Traditional & Elegant)</SelectItem>
                      <SelectItem value="Bold & Strong">Bold & Strong (Impact & Authority)</SelectItem>
                      <SelectItem value="Script & Creative">Script & Creative (Artistic & Unique)</SelectItem>
                      <SelectItem value="Let us choose">Let us choose for you</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="additionalDesignNotes">Additional Design Notes or Brand Guidelines</Label>
                  <Textarea
                    id="additionalDesignNotes"
                    value={surveyData.designPreferences.split('Notes: ')[1] || ''}
                    onChange={(e) => {
                      const currentPrefs = surveyData.designPreferences;
                      const cleanedPrefs = currentPrefs.replace(/Notes:[^$]*/g, '');
                      const notes = e.target.value;
                      handleInputChange('designPreferences', 
                        cleanedPrefs + (notes ? (cleanedPrefs ? ', ' : '') + `Notes: ${notes}` : '')
                      );
                    }}
                    placeholder="Example: Our brand uses blue as primary color, we prefer minimalist designs, avoid using red colors, include our logo on graphics..."
                    className="min-h-[80px]"
                  />
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="text-sm font-medium mb-2">💡 Pro Tip</h4>
                  <p className="text-sm text-muted-foreground">
                    The more specific you are about your design preferences, the better we can match your brand's visual identity. 
                    If you have existing brand guidelines, logos, or examples of designs you love, please mention them in the notes above.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold">Budget & Timeline</h3>
              <p className="text-muted-foreground">Help us recommend the right package for you</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Monthly budget range for social media management</Label>
                <RadioGroup value={surveyData.budgetRange} onValueChange={(value) => handleInputChange('budgetRange', value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="under-100k" id="under-100k" />
                    <Label htmlFor="under-100k">Under ₦100,000 (Micro Pack)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="100k-200k" id="100k-200k" />
                    <Label htmlFor="100k-200k">₦100,000 - ₦200,000 (Midi Pack)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="200k-300k" id="200k-300k" />
                    <Label htmlFor="200k-300k">₦200,000 - ₦300,000 (Ultra Pack)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="300k-plus" id="300k-plus" />
                    <Label htmlFor="300k-plus">₦300,000+ (Ultra Pack Premium)</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label>When would you like to start?</Label>
                <Select value={surveyData.startTimeline} onValueChange={(value) => handleInputChange('startTimeline', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timeline" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediately">Immediately</SelectItem>
                    <SelectItem value="1-2-weeks">Within 1-2 weeks</SelectItem>
                    <SelectItem value="1-month">Within 1 month</SelectItem>
                    <SelectItem value="flexible">Flexible timeline</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Preferred contract length</Label>
                <RadioGroup value={surveyData.contractLength} onValueChange={(value) => handleInputChange('contractLength', value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="monthly" id="monthly" />
                    <Label htmlFor="monthly">Monthly (No commitment)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="quarterly" id="quarterly" />
                    <Label htmlFor="quarterly">Quarterly (Save 15%)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yearly" id="yearly" />
                    <Label htmlFor="yearly">Yearly (Save 25%)</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium">Contact Information</h4>
                
                <div>
                  <Label htmlFor="contactName">Full Name *</Label>
                  <Input
                    id="contactName"
                    value={surveyData.contactName}
                    onChange={(e) => handleInputChange('contactName', e.target.value)}
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={surveyData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={surveyData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+234 800 000 0000"
                  />
                </div>

                <div>
                  <Label>Preferred contact method</Label>
                  <RadioGroup value={surveyData.preferredContact} onValueChange={(value) => handleInputChange('preferredContact', value)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="email" id="email-contact" />
                      <Label htmlFor="email-contact">Email</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="phone" id="phone-contact" />
                      <Label htmlFor="phone-contact">Phone call</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="whatsapp" id="whatsapp-contact" />
                      <Label htmlFor="whatsapp-contact">WhatsApp</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <div>
              <h3 className="text-2xl font-bold text-green-600">Thank You!</h3>
              <p className="text-lg text-muted-foreground mt-2">
                Your survey has been submitted successfully.
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                Based on your responses, we recommend our <strong>{getRecommendedPackage()}</strong>.
                Our team will review your requirements and contact you within 24 hours with a customized proposal.
              </p>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold mb-2">What happens next?</h4>
              <ul className="text-sm text-muted-foreground space-y-1 text-left">
                <li>• ✅ We'll analyze your survey responses</li>
                <li>• 🎯 Prepare your FREE social media audit (delivered in 15-20 minutes)</li>
                <li>• 📞 Schedule a consultation call</li>
                <li>• 💼 Present our customized proposal and pricing</li>
                <li>• 🚀 Get you started on your social media success journey</li>
              </ul>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return surveyData.businessName && surveyData.industry;
      case 2:
        return surveyData.currentPlatforms.length > 0;
      case 3:
        return surveyData.primaryGoals.length > 0;
      case 4:
        return surveyData.contentTypes.length > 0;
      case 5:
        return surveyData.budgetRange && surveyData.contactName && surveyData.email;
      default:
        return true;
    }
  };

  if (currentStep === 6) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          {renderStep()}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Social Media Discovery Survey</CardTitle>
          <CardDescription>
            Help us understand your social media needs so we can create the perfect strategy for your business.
          </CardDescription>
          
          {/* Progress bar */}
          <div className="w-full bg-secondary rounded-full h-2 mt-4">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {renderStep()}

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
            >
              Previous
            </Button>

            {currentStep < totalSteps ? (
              <Button
                onClick={() => setCurrentStep(prev => prev + 1)}
                disabled={!canProceed()}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed() || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Survey
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SocialMediaClientSurvey;