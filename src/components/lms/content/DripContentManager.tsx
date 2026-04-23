
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  Lock, 
  Unlock, 
  CheckCircle, 
  XCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { EnhancedLesson } from '@/types/lms-enhanced';
import { toast } from 'sonner';

interface DripContentManagerProps {
  lessons: EnhancedLesson[];
  onUpdate: (lessons: EnhancedLesson[]) => void;
}

interface PrerequisiteRule {
  id: string;
  lessonId: string;
  requiresCompletion: boolean;
  unlockDelay?: number; // in days
  unlockDate?: string;
}

const DripContentManager: React.FC<DripContentManagerProps> = ({
  lessons,
  onUpdate
}) => {
  const [selectedLesson, setSelectedLesson] = useState<EnhancedLesson | null>(null);
  const [dripSettings, setDripSettings] = useState({
    enableDrip: false,
    unlockSchedule: 'manual' as 'manual' | 'scheduled' | 'prerequisite',
    unlockDate: '',
    unlockDelay: 0,
    prerequisites: [] as PrerequisiteRule[]
  });

  const updateLessonDripSettings = (lessonId: string, settings: Partial<EnhancedLesson>) => {
    const updatedLessons = lessons.map(lesson => 
      lesson.id === lessonId ? { ...lesson, ...settings } : lesson
    );
    onUpdate(updatedLessons);
    toast.success('Drip content settings updated');
  };

  const addPrerequisite = (prerequisiteLessonId: string) => {
    if (!selectedLesson) return;

    const updatedPrerequisites = [
      ...(selectedLesson.prerequisite_lessons || []),
      prerequisiteLessonId
    ];

    updateLessonDripSettings(selectedLesson.id, {
      prerequisite_lessons: updatedPrerequisites
    });

    setSelectedLesson(prev => prev ? {
      ...prev,
      prerequisite_lessons: updatedPrerequisites
    } : null);
  };

  const removePrerequisite = (prerequisiteLessonId: string) => {
    if (!selectedLesson) return;

    const updatedPrerequisites = (selectedLesson.prerequisite_lessons || [])
      .filter(id => id !== prerequisiteLessonId);

    updateLessonDripSettings(selectedLesson.id, {
      prerequisite_lessons: updatedPrerequisites
    });

    setSelectedLesson(prev => prev ? {
      ...prev,
      prerequisite_lessons: updatedPrerequisites
    } : null);
  };

  const setUnlockDate = (date: string) => {
    if (!selectedLesson) return;

    const unlockAt = date ? new Date(date).toISOString() : undefined;
    
    updateLessonDripSettings(selectedLesson.id, {
      unlock_at: unlockAt
    });

    setSelectedLesson(prev => prev ? {
      ...prev,
      unlock_at: unlockAt
    } : null);
  };

  const getLessonStatus = (lesson: EnhancedLesson) => {
    const now = new Date();
    const unlockDate = lesson.unlock_at ? new Date(lesson.unlock_at) : null;
    const hasPrerequisites = lesson.prerequisite_lessons && lesson.prerequisite_lessons.length > 0;

    if (unlockDate && unlockDate > now) {
      return { status: 'scheduled', color: 'orange', icon: Clock };
    } else if (hasPrerequisites) {
      return { status: 'prerequisites', color: 'blue', icon: Lock };
    } else if (unlockDate && unlockDate <= now) {
      return { status: 'available', color: 'green', icon: Unlock };
    } else {
      return { status: 'available', color: 'green', icon: CheckCircle };
    }
  };

  const availableLessons = lessons.filter(lesson => 
    lesson.id !== selectedLesson?.id &&
    !selectedLesson?.prerequisite_lessons?.includes(lesson.id)
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Drip Content Management
          </CardTitle>
          <CardDescription>
            Control when lessons become available to students
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lesson List */}
            <div className="space-y-4">
              <h3 className="font-medium">Lessons</h3>
              <div className="space-y-2">
                {lessons.map((lesson) => {
                  const status = getLessonStatus(lesson);
                  const StatusIcon = status.icon;
                  
                  return (
                    <div
                      key={lesson.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedLesson?.id === lesson.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedLesson(lesson)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`h-4 w-4 text-${status.color}-500`} />
                          <span className="font-medium">{lesson.title}</span>
                        </div>
                        <Badge variant="outline" className={`text-${status.color}-600`}>
                          {status.status}
                        </Badge>
                      </div>
                      {lesson.unlock_at && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Unlocks: {new Date(lesson.unlock_at).toLocaleDateString()}
                        </div>
                      )}
                      {lesson.prerequisite_lessons && lesson.prerequisite_lessons.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Prerequisites: {lesson.prerequisite_lessons.length} lesson(s)
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Settings Panel */}
            <div className="space-y-4">
              {selectedLesson ? (
                <>
                  <h3 className="font-medium">Settings for "{selectedLesson.title}"</h3>
                  
                  <div className="space-y-4">
                    {/* Unlock Date */}
                    <div className="space-y-2">
                      <Label htmlFor="unlockDate">Unlock Date</Label>
                      <Input
                        id="unlockDate"
                        type="datetime-local"
                        value={selectedLesson.unlock_at ? 
                          new Date(selectedLesson.unlock_at).toISOString().slice(0, -1) : 
                          ''
                        }
                        onChange={(e) => setUnlockDate(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Leave empty for immediate availability
                      </p>
                    </div>

                    {/* Prerequisites */}
                    <div className="space-y-2">
                      <Label>Prerequisites</Label>
                      <div className="space-y-2">
                        {selectedLesson.prerequisite_lessons?.map(prereqId => {
                          const prereqLesson = lessons.find(l => l.id === prereqId);
                          return prereqLesson ? (
                            <div key={prereqId} className="flex items-center justify-between p-2 bg-muted rounded">
                              <span className="text-sm">{prereqLesson.title}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removePrerequisite(prereqId)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : null;
                        })}
                        
                        {availableLessons.length > 0 && (
                          <div className="space-y-2">
                            <select
                              className="w-full p-2 border rounded"
                              onChange={(e) => {
                                if (e.target.value) {
                                  addPrerequisite(e.target.value);
                                  e.target.value = '';
                                }
                              }}
                            >
                              <option value="">Add prerequisite...</option>
                              {availableLessons.map(lesson => (
                                <option key={lesson.id} value={lesson.id}>
                                  {lesson.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setUnlockDate('')}
                      >
                        <Unlock className="h-4 w-4 mr-2" />
                        Make Available Now
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          setUnlockDate(tomorrow.toISOString().slice(0, -1));
                        }}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule for Tomorrow
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Lock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a lesson to configure drip content settings</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DripContentManager;
