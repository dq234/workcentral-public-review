import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Calendar as CalendarIcon,
  Clock,
  Repeat,
  Globe,
  Image,
  Hash,
  Sparkles,
  Target,
  Users,
  Settings,
  Plus,
  X
} from "lucide-react";
import { format } from "date-fns";

interface SchedulerProps {
  onSchedulePost: (postData: any) => void;
  onClose: () => void;
}

const AdvancedScheduler: React.FC<SchedulerProps> = ({ onSchedulePost, onClose }) => {
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduleDate, setScheduleDate] = useState<Date>();
  const [scheduleTime, setScheduleTime] = useState('09:00');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringType, setRecurringType] = useState('daily');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [newHashtag, setNewHashtag] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [aiOptimization, setAiOptimization] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [customSettings, setCustomSettings] = useState<{[key: string]: any}>({});

  const platforms = [
    { id: 'instagram', name: 'Instagram', color: 'bg-pink-500', features: ['stories', 'reels', 'carousel'] },
    { id: 'facebook', name: 'Facebook', color: 'bg-blue-600', features: ['stories', 'events', 'polls'] },
    { id: 'twitter', name: 'Twitter', color: 'bg-blue-400', features: ['threads', 'polls', 'spaces'] },
    { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-700', features: ['articles', 'polls', 'events'] },
    { id: 'tiktok', name: 'TikTok', color: 'bg-black', features: ['music', 'effects', 'duets'] },
    { id: 'youtube', name: 'YouTube', color: 'bg-red-600', features: ['shorts', 'premieres', 'community'] }
  ];

  const timeZones = [
    'UTC', 'EST', 'PST', 'GMT', 'CET', 'JST', 'AEST'
  ];

  const bestPostingTimes = {
    instagram: ['9:00 AM', '1:00 PM', '6:00 PM'],
    facebook: ['10:00 AM', '2:00 PM', '7:00 PM'],
    twitter: ['8:00 AM', '12:00 PM', '5:00 PM'],
    linkedin: ['9:00 AM', '11:00 AM', '2:00 PM']
  };

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const addHashtag = () => {
    if (newHashtag.trim() && !hashtags.includes(newHashtag.trim())) {
      setHashtags(prev => [...prev, newHashtag.trim()]);
      setNewHashtag('');
    }
  };

  const removeHashtag = (tag: string) => {
    setHashtags(prev => prev.filter(t => t !== tag));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setMediaFiles(prev => [...prev, ...files]);
  };

  const suggestOptimalTime = (platform: string) => {
    const times = bestPostingTimes[platform as keyof typeof bestPostingTimes];
    if (times) {
      setScheduleTime(times[0].replace(' ', '').toLowerCase().replace('am', '').replace('pm', ''));
    }
  };

  const generateAIContent = () => {
    // Mock AI content generation
    const suggestions = [
      "🌟 Transform your Monday with this amazing insight!",
      "Ready to level up? Here's what you need to know 💪",
      "The secret to success isn't what you think... 🤔",
      "Behind the scenes: How we achieved 300% growth 📈"
    ];
    setContent(suggestions[Math.floor(Math.random() * suggestions.length)]);
  };

  const handleSubmit = () => {
    const postData = {
      content,
      platforms: selectedPlatforms,
      scheduledDate: scheduleDate,
      scheduledTime: scheduleTime,
      isRecurring,
      recurringType: isRecurring ? recurringType : null,
      hashtags,
      targetAudience,
      aiOptimization,
      mediaFiles,
      customSettings
    };
    
    onSchedulePost(postData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Advanced Post Scheduler</h3>
          <p className="text-sm text-muted-foreground">Schedule posts with advanced targeting and optimization</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Content Creation */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Content & Platforms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="content">Post Content</Label>
                  <Button variant="outline" size="sm" onClick={generateAIContent}>
                    <Sparkles className="h-4 w-4 mr-1" />
                    AI Suggest
                  </Button>
                </div>
                <Textarea
                  id="content"
                  placeholder="What's on your mind?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-32"
                />
                <div className="text-sm text-muted-foreground mt-1">
                  {content.length}/2200 characters
                </div>
              </div>

              <div>
                <Label>Select Platforms</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {platforms.map(platform => (
                    <div key={platform.id} className="relative">
                      <div className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedPlatforms.includes(platform.id) 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'
                      }`} onClick={() => handlePlatformToggle(platform.id)}>
                        <Checkbox 
                          checked={selectedPlatforms.includes(platform.id)}
                          onChange={() => {}}
                        />
                        <div className={`w-3 h-3 rounded-full ${platform.color}`}></div>
                        <span className="font-medium">{platform.name}</span>
                      </div>
                      {selectedPlatforms.includes(platform.id) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 h-6 w-6 p-0"
                          onClick={() => suggestOptimalTime(platform.id)}
                        >
                          <Clock className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Media Attachments</Label>
                <div className="mt-2">
                  <Input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="media-upload"
                  />
                  <label htmlFor="media-upload" className="cursor-pointer">
                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                      <Image className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload images or videos
                      </p>
                    </div>
                  </label>
                  {mediaFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {mediaFiles.map((file, index) => (
                        <Badge key={index} variant="secondary">
                          {file.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="h-5 w-5" />
                Hashtags & Targeting
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Hashtags</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="Add hashtag..."
                    value={newHashtag}
                    onChange={(e) => setNewHashtag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addHashtag()}
                  />
                  <Button onClick={addHashtag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {hashtags.map(tag => (
                    <Badge key={tag} variant="secondary" className="pr-1">
                      #{tag}
                      <button
                        onClick={() => removeHashtag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="audience">Target Audience</Label>
                <Select value={targetAudience} onValueChange={setTargetAudience}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Audience</SelectItem>
                    <SelectItem value="young-adults">Young Adults (18-25)</SelectItem>
                    <SelectItem value="professionals">Professionals (26-45)</SelectItem>
                    <SelectItem value="seniors">Seniors (45+)</SelectItem>
                    <SelectItem value="custom">Custom Audience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scheduling */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Schedule Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Schedule Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {scheduleDate ? format(scheduleDate, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={scheduleDate}
                      onSelect={setScheduleDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="time">Schedule Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>

              <div>
                <Label>Time Zone</Label>
                <Select defaultValue="UTC">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map(tz => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="recurring">Recurring Post</Label>
                  <Switch
                    id="recurring"
                    checked={isRecurring}
                    onCheckedChange={setIsRecurring}
                  />
                </div>
                
                {isRecurring && (
                  <Select value={recurringType} onValueChange={setRecurringType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="ai-optimize">AI Optimization</Label>
                <Switch
                  id="ai-optimize"
                  checked={aiOptimization}
                  onCheckedChange={setAiOptimization}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Optimal Posting Times
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {selectedPlatforms.map(platformId => {
                  const platform = platforms.find(p => p.id === platformId);
                  const times = bestPostingTimes[platformId as keyof typeof bestPostingTimes];
                  return (
                    <div key={platformId} className="text-sm">
                      <p className="font-medium">{platform?.name}</p>
                      <p className="text-muted-foreground">
                        Best times: {times?.join(', ') || 'Data not available'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleSubmit} className="flex-1">
              Schedule Post
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedScheduler;