
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Video, Mic, Upload, Settings } from 'lucide-react';

const AudioVideoAdmin: React.FC = () => {
  const { toast } = useToast();

  const handleAction = (action: string) => {
    toast({
      title: "Media Action",
      description: `${action} functionality is being processed.`,
    });
  };

  const handleError = () => {
    toast({
      title: "Error",
      description: "Failed to process media action.",
      variant: "destructive",
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Audio & Video Administration</h1>
        <p className="text-muted-foreground">
          Manage audio and video content across the platform
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Video Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={() => handleAction("Video Upload")}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Upload Video Content
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Audio Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={handleError}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Test Error Handling
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AudioVideoAdmin;
