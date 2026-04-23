
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { PlayCircle, FastForward, Settings } from "lucide-react";

interface WelcomeSequenceProps {
  onComplete: (option: 'quick' | 'full' | 'skip') => void;
}

export const WelcomeSequence = ({ onComplete }: WelcomeSequenceProps) => {
  const { user } = useAuth();
  const [videoPlayed, setVideoPlayed] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const navigate = useNavigate();

  const firstName = user?.user_metadata?.first_name || 'there';
  const companyName = user?.user_metadata?.company_name || 'your business';

  // Auto-mark video as played after 60 seconds if user doesn't close it
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showVideo) {
      timer = setTimeout(() => {
        setVideoPlayed(true);
      }, 60000);
    }
    return () => clearTimeout(timer);
  }, [showVideo]);

  const handlePlayVideo = () => {
    setShowVideo(true);
  };

  const handleCloseVideo = () => {
    setVideoPlayed(true);
    setShowVideo(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl mx-auto animate-fade-in">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gradient-primary">
            Welcome to the platform, {firstName}!
          </CardTitle>
          <CardDescription className="text-lg">
            We're excited to help you manage and grow {companyName}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {showVideo ? (
            <div className="space-y-4">
              <div className="aspect-video bg-muted relative rounded-lg overflow-hidden">
                {/* Replace with your actual video URL */}
                <iframe 
                  className="w-full h-full absolute inset-0"
                  src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" 
                  title="Platform Introduction"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <Button 
                variant="ghost" 
                onClick={handleCloseVideo}
                className="ml-auto block"
              >
                Skip Video
              </Button>
            </div>
          ) : (
            <div className="bg-muted/40 p-6 rounded-lg space-y-4">
              <h3 className="text-lg font-medium">How would you like to get started?</h3>
              
              {!videoPlayed && (
                <div className="border border-primary/20 rounded-lg p-4 bg-primary/5">
                  <Button 
                    variant="outline" 
                    onClick={handlePlayVideo}
                    className="w-full flex items-center justify-center gap-2 h-auto py-3"
                  >
                    <PlayCircle className="h-5 w-5 text-primary" />
                    <span>Watch 60-second introduction video</span>
                  </Button>
                </div>
              )}
              
              <p className="text-muted-foreground">
                Choose how you'd like to set up your account:
              </p>
            </div>
          )}
        </CardContent>
        
        {!showVideo && (
          <CardFooter className="flex flex-col sm:flex-row gap-3 justify-end">
            <Button 
              variant="outline" 
              onClick={() => onComplete('skip')}
              className="w-full sm:w-auto order-3 sm:order-1"
            >
              Skip for now
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => onComplete('quick')}
              className="w-full sm:w-auto order-2"
            >
              <FastForward className="mr-2 h-4 w-4" />
              Quick Tour (5 min)
            </Button>
            <Button 
              onClick={() => onComplete('full')}
              className="w-full sm:w-auto order-1 sm:order-3"
            >
              <Settings className="mr-2 h-4 w-4" />
              Full Setup (15 min)
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};
