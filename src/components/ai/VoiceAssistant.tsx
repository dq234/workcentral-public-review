import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Zap,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';

interface VoiceCommand {
  command: string;
  response: string;
  timestamp: Date;
}

const VoiceAssistant: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [recentCommands, setRecentCommands] = useState<VoiceCommand[]>([]);
  const [isSupported, setIsSupported] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const speechRef = useRef<any>(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const SpeechSynthesis = window.speechSynthesis;
    
    if (SpeechRecognition && SpeechSynthesis) {
      setIsSupported(true);
      
      // Initialize speech recognition
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        
        setCurrentTranscript(transcript);
        
        if (event.results[0].isFinal) {
          processVoiceCommand(transcript);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setCurrentTranscript('');
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error("Voice recognition error", {
          description: "Please try again"
        });
      };
    }
  }, []);

  const processVoiceCommand = (transcript: string) => {
    const command = transcript.toLowerCase().trim();
    let response = "I'm processing your request...";

    // Simple command processing
    if (command.includes('save idea') || command.includes('remember')) {
      response = "I've saved that idea to your memory bank.";
    } else if (command.includes('schedule') || command.includes('meeting')) {
      response = "I'll help you schedule that meeting.";
    } else if (command.includes('list') || command.includes('todo')) {
      response = "I've added that to your task list.";
    } else if (command.includes('remind me')) {
      response = "I'll set up a reminder for you.";
    } else if (command.includes('time saved') || command.includes('progress')) {
      response = "You've saved 2.3 hours this week. Great progress!";
    } else {
      response = "I understand. Let me help you with that.";
    }

    const newCommand: VoiceCommand = {
      command: transcript,
      response,
      timestamp: new Date()
    };

    setRecentCommands(prev => [newCommand, ...prev.slice(0, 4)]);
    speak(response);
    
    toast.success("Command processed", {
      description: response
    });
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.volume = 0.8;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && isSupported) {
      setIsListening(true);
      recognitionRef.current.start();
    } else {
      toast.error("Voice recognition not supported", {
        description: "Please use a supported browser"
      });
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  if (!isSupported) {
    return (
      <div className="text-center py-8">
        <MicOff className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Voice features not supported in this browser
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Voice Control */}
      <div className="flex items-center justify-center gap-4">
        <Button
          size="lg"
          onClick={isListening ? stopListening : startListening}
          className={`relative ${isListening ? 'animate-pulse bg-red-500 hover:bg-red-600' : 'premium-button'}`}
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5 mr-2" />
              Stop Listening
            </>
          ) : (
            <>
              <Mic className="h-5 w-5 mr-2" />
              Start Listening
            </>
          )}
          {isListening && (
            <div className="absolute inset-0 rounded-md animate-ping bg-red-400 opacity-25" />
          )}
        </Button>

        {isSpeaking && (
          <Button
            variant="outline"
            onClick={stopSpeaking}
            className="animate-pulse"
          >
            <VolumeX className="h-4 w-4 mr-2" />
            Stop Speaking
          </Button>
        )}
      </div>

      {/* Current Transcript */}
      {currentTranscript && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Listening...</span>
            </div>
            <p className="text-sm italic">"{currentTranscript}"</p>
          </CardContent>
        </Card>
      )}

      {/* Status Indicators */}
      <div className="flex justify-center gap-2">
        <Badge variant={isListening ? "default" : "secondary"}>
          {isListening ? "Listening" : "Ready"}
        </Badge>
        {isSpeaking && (
          <Badge variant="outline" className="animate-pulse">
            <Volume2 className="h-3 w-3 mr-1" />
            Speaking
          </Badge>
        )}
      </div>

      {/* Recent Commands */}
      {recentCommands.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Recent Commands
          </h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {recentCommands.map((cmd, index) => (
              <Card key={index} className="p-2 bg-muted/50">
                <div className="text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <Mic className="h-3 w-3 text-primary" />
                    <span className="font-medium">You:</span>
                    <span>"{cmd.command}"</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-3 w-3 text-secondary" />
                    <span className="font-medium">AI:</span>
                    <span className="text-muted-foreground">{cmd.response}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Voice Commands Help */}
      <Card className="bg-muted/30">
        <CardContent className="p-3">
          <h4 className="text-sm font-medium mb-2">Try saying:</h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• "Save this idea: [your idea]"</p>
            <p>• "Schedule a meeting with John tomorrow"</p>
            <p>• "Add to my todo list: buy groceries"</p>
            <p>• "Remind me to call Sarah at 3 PM"</p>
            <p>• "How much time have I saved this week?"</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VoiceAssistant;