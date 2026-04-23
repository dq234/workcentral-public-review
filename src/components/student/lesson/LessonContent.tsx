
import React from 'react';
import { 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, FileText, Clock } from 'lucide-react';

interface Resource {
  id: number;
  name: string;
  type: string;
}

interface LessonContentProps {
  lesson: {
    title: string;
    type: string;
    content: string;
    duration: string;
    resources?: Resource[];
  };
}

const LessonContent: React.FC<LessonContentProps> = ({ lesson }) => {
  return (
    <>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <Badge className="mb-2">{lesson.type === 'video' ? 'Video Lesson' : 'Reading'}</Badge>
            <CardTitle className="text-2xl">{lesson.title}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <Clock className="h-4 w-4 mr-1" />
              <span>{lesson.duration}</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="content" className="w-full">
          <TabsList>
            <TabsTrigger value="content">Lesson Content</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>
          
          <TabsContent value="content" className="space-y-4">
            {lesson.type === 'video' && (
              <div className="aspect-video bg-gray-900 rounded-md flex items-center justify-center">
                <Play className="text-white h-16 w-16" />
              </div>
            )}
            
            <div className="prose dark:prose-invert max-w-none">
              <p>{lesson.content}</p>
            </div>
          </TabsContent>
          
          <TabsContent value="resources">
            <div className="space-y-3">
              {lesson.resources?.map((resource) => (
                <div 
                  key={resource.id} 
                  className="p-3 bg-secondary/20 rounded-md flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span>{resource.name}</span>
                  </div>
                  <Button size="sm" variant="outline">Download</Button>
                </div>
              ))}
              
              {!lesson.resources?.length && (
                <p className="text-muted-foreground">No resources available for this lesson.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </>
  );
};

export default LessonContent;
