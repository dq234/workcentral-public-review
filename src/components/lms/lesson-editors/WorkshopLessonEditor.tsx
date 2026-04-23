
import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent
} from '@/components/ui/card';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Calendar, 
  CalendarIcon, 
  Clock, 
  Users, 
  Video, 
  Link as LinkIcon,
  Globe
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { cn } from "@/lib/utils";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const workshopSchema = z.object({
  start_time: z.date(),
  duration_minutes: z.coerce.number().min(5, { message: "Workshop must be at least 5 minutes" }).max(480, { message: "Workshop cannot exceed 8 hours" }),
  max_attendees: z.coerce.number().min(1, { message: "Must allow at least 1 attendee" }).optional(),
  platform: z.string(),
  meeting_link: z.string().url({ message: "Please enter a valid URL" }),
  timezone: z.string(),
  description: z.string().optional(),
  requires_registration: z.boolean().default(true),
});

interface WorkshopLessonEditorProps {
  initialData?: {
    start_time?: Date;
    duration_minutes?: number;
    max_attendees?: number;
    platform?: string;
    meeting_link?: string;
    timezone?: string;
    description?: string;
    requires_registration?: boolean;
  };
  onChange: (data: any) => void;
}

const WorkshopLessonEditor: React.FC<WorkshopLessonEditorProps> = ({ initialData, onChange }) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  const form = useForm({
    resolver: zodResolver(workshopSchema),
    defaultValues: {
      start_time: initialData?.start_time || new Date(),
      duration_minutes: initialData?.duration_minutes || 60,
      max_attendees: initialData?.max_attendees || 100,
      platform: initialData?.platform || "zoom",
      meeting_link: initialData?.meeting_link || "",
      timezone: initialData?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      description: initialData?.description || "",
      requires_registration: initialData?.requires_registration !== undefined ? initialData.requires_registration : true,
    },
  });
  
  const onFormChange = (field: keyof z.infer<typeof workshopSchema>, value: any) => {
    // Update form values
    form.setValue(field, value);
    
    // Update parent component
    const formData = form.getValues();
    onChange(formData);
  };

  const timezones = [
    "UTC",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Asia/Tokyo",
    "Asia/Singapore",
    "Australia/Sydney",
    "Pacific/Auckland"
  ];

  return (
    <div className="space-y-6">
      <Form {...form}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="start_time"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Workshop Date & Time</FormLabel>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(field.value, "PPP p")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          if (date) {
                            const currentDate = field.value;
                            const newDate = new Date(date);
                            newDate.setHours(currentDate.getHours());
                            newDate.setMinutes(currentDate.getMinutes());
                            
                            onFormChange('start_time', newDate);
                            // Don't close calendar yet to allow time selection
                          }
                        }}
                        initialFocus
                      />
                      <div className="p-3 border-t border-border">
                        <div className="grid grid-cols-2 gap-2">
                          <Select 
                            value={field.value.getHours().toString().padStart(2, '0')}
                            onValueChange={(value) => {
                              const newDate = new Date(field.value);
                              newDate.setHours(parseInt(value));
                              onFormChange('start_time', newDate);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Hour" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({length: 24}, (_, i) => (
                                <SelectItem key={i} value={i.toString().padStart(2, '0')}>
                                  {i.toString().padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          <Select
                            value={field.value.getMinutes().toString().padStart(2, '0')}
                            onValueChange={(value) => {
                              const newDate = new Date(field.value);
                              newDate.setMinutes(parseInt(value));
                              onFormChange('start_time', newDate);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Minute" />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 15, 30, 45].map((minute) => (
                                <SelectItem key={minute} value={minute.toString().padStart(2, '0')}>
                                  {minute.toString().padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <Button 
                          className="w-full mt-3" 
                          onClick={() => setIsCalendarOpen(false)}
                        >
                          Confirm
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Select the date and time when the workshop will start
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Timezone</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => onFormChange('timezone', value)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timezones.map((timezone) => (
                        <SelectItem key={timezone} value={timezone}>
                          {timezone.replace('_', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Specify the timezone for the workshop
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="duration_minutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={5}
                      max={480}
                      placeholder="60"
                      {...field}
                      onChange={(e) => onFormChange('duration_minutes', parseInt(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>
                    How long the workshop will last
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="platform"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Platform</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => onFormChange('platform', value)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select platform" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="zoom">Zoom</SelectItem>
                      <SelectItem value="google_meet">Google Meet</SelectItem>
                      <SelectItem value="microsoft_teams">Microsoft Teams</SelectItem>
                      <SelectItem value="custom">Custom/Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The video conferencing platform you'll use
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="meeting_link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meeting Link</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://zoom.us/j/123456789"
                      {...field}
                      onChange={(e) => onFormChange('meeting_link', e.target.value)}
                    />
                  </FormControl>
                  <FormDescription>
                    The URL where students will join the workshop
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="max_attendees"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Attendees</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      placeholder="100"
                      {...field}
                      onChange={(e) => onFormChange('max_attendees', parseInt(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>
                    The maximum number of participants (leave empty for unlimited)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Workshop Description</FormLabel>
              <FormControl>
                <Input
                  placeholder="What will be covered in this workshop?"
                  {...field}
                  onChange={(e) => onFormChange('description', e.target.value)}
                />
              </FormControl>
              <FormDescription>
                Briefly describe what participants should expect
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="requires_registration"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 mt-4">
              <FormControl>
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  checked={field.value}
                  onChange={(e) => onFormChange('requires_registration', e.target.checked)}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Require Registration</FormLabel>
                <FormDescription>
                  Students must register in advance to attend this workshop
                </FormDescription>
              </div>
            </FormItem>
          )}
        />
      </Form>
      
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-2">Workshop Preview</h3>
          <div className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center text-sm">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>
                {form.watch('start_time') ? format(form.watch('start_time'), "PPP") : "Date not set"}
              </span>
            </div>
            
            <div className="flex items-center text-sm">
              <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>
                {form.watch('start_time') ? format(form.watch('start_time'), "p") : "Time not set"} 
                {" • "} 
                {form.watch('duration_minutes') ? `${form.watch('duration_minutes')} minutes` : "Duration not set"}
              </span>
            </div>
            
            <div className="flex items-center text-sm">
              <Globe className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>{form.watch('timezone')}</span>
            </div>
            
            <div className="flex items-center text-sm">
              <Video className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>{form.watch('platform')?.replace('_', ' ') || "Platform not selected"}</span>
            </div>
            
            {form.watch('max_attendees') && (
              <div className="flex items-center text-sm">
                <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>Limited to {form.watch('max_attendees')} attendees</span>
              </div>
            )}
            
            {form.watch('meeting_link') && (
              <div className="flex items-center text-sm">
                <LinkIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="truncate">{form.watch('meeting_link')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WorkshopLessonEditor;
