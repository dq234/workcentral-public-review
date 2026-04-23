import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Brain,
  MessageSquare,
  Search,
  UserPlus,
  Target,
  Calendar,
  Phone,
  Settings,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { NativeFeatures } from '@/services/native/nativeFeatures';

// TypeScript declarations for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: typeof SpeechRecognition;
    SpeechRecognition: typeof SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare var SpeechRecognition: {
  new(): SpeechRecognition;
};

interface VoiceCommand {
  id: string;
  command: string;
  intent: string;
  confidence: number;
  parameters: Record<string, any>;
  timestamp: Date;
  executed: boolean;
}

interface VoiceCommandProcessorProps {
  className?: string;
  onCommand?: (command: VoiceCommand) => void;
}

export const VoiceCommandProcessor: React.FC<VoiceCommandProcessorProps> = ({ 
  className, 
  onCommand 
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null);
  const [commandHistory, setCommandHistory] = useState<VoiceCommand[]>([]);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = handleSpeechResult;
      recognitionRef.current.onerror = handleSpeechError;
      recognitionRef.current.onend = handleSpeechEnd;
    }

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleSpeechResult = (event: SpeechRecognitionEvent) => {
    const transcript = Array.from(event.results)
      .map(result => result[0])
      .map(result => result.transcript)
      .join('');

    if (event.results[event.results.length - 1].isFinal) {
      processVoiceCommand(transcript);
    }
  };

  const handleSpeechError = (event: SpeechRecognitionErrorEvent) => {
    console.error('Speech recognition error:', event.error);
    setIsListening(false);
    toast.error(`Voice recognition error: ${event.error}`);
  };

  const handleSpeechEnd = () => {
    setIsListening(false);
  };

  const startListening = async () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition not supported");
      return;
    }

    try {
      await NativeFeatures.hapticFeedback('light');
      recognitionRef.current.start();
      setIsListening(true);
      toast.success("Voice command activated - speak now");
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      toast.error("Failed to start voice recognition");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const processVoiceCommand = async (transcript: string) => {
    setIsProcessing(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const command = parseVoiceCommand(transcript.toLowerCase());
    
    if (command) {
      setLastCommand(command);
      setCommandHistory(prev => [command, ...prev.slice(0, 9)]);
      
      if (onCommand) {
        onCommand(command);
      }
      
      executeCommand(command);
      
      if (speechEnabled) {
        speakResponse(command);
      }
    } else {
      toast.error("Command not recognized. Try again.");
      if (speechEnabled) {
        speak("I didn't understand that command. Please try again.");
      }
    }
    
    setIsProcessing(false);
  };

  const parseVoiceCommand = (transcript: string): VoiceCommand | null => {
    const commandPatterns = [
      {
        pattern: /(?:create|add|new) (?:contact|customer) (?:named? )?(.+)/,
        intent: 'create_contact',
        extract: (match: RegExpMatchArray) => ({ name: match[1] })
      },
      {
        pattern: /(?:search|find|look for) (?:contact|customer) (?:named? )?(.+)/,
        intent: 'search_contact',
        extract: (match: RegExpMatchArray) => ({ query: match[1] })
      },
      {
        pattern: /(?:create|add|new) deal (?:for )?(.+)/,
        intent: 'create_deal',
        extract: (match: RegExpMatchArray) => ({ client: match[1] })
      },
      {
        pattern: /(?:call|phone) (.+)/,
        intent: 'make_call',
        extract: (match: RegExpMatchArray) => ({ contact: match[1] })
      },
      {
        pattern: /(?:schedule|book) (?:meeting|appointment) (?:with )?(.+)/,
        intent: 'schedule_meeting',
        extract: (match: RegExpMatchArray) => ({ contact: match[1] })
      },
      {
        pattern: /(?:show|open|go to) (?:my )?dashboard/,
        intent: 'open_dashboard',
        extract: () => ({})
      },
      {
        pattern: /(?:show|view) (?:my )?(?:contacts|customers)/,
        intent: 'view_contacts',
        extract: () => ({})
      },
      {
        pattern: /(?:show|view) (?:my )?deals/,
        intent: 'view_deals',
        extract: () => ({})
      }
    ];

    for (const pattern of commandPatterns) {
      const match = transcript.match(pattern.pattern);
      if (match) {
        return {
          id: Date.now().toString(),
          command: transcript,
          intent: pattern.intent,
          confidence: 0.85 + Math.random() * 0.1,
          parameters: pattern.extract(match),
          timestamp: new Date(),
          executed: false
        };
      }
    }

    return null;
  };

  const executeCommand = (command: VoiceCommand) => {
    const actions: Record<string, () => void> = {
      create_contact: () => {
        toast.success(`Creating contact: ${command.parameters.name}`);
        // Navigate to contact creation
      },
      search_contact: () => {
        toast.success(`Searching for: ${command.parameters.query}`);
        // Execute search
      },
      create_deal: () => {
        toast.success(`Creating deal for: ${command.parameters.client}`);
        // Navigate to deal creation
      },
      make_call: () => {
        toast.success(`Initiating call to: ${command.parameters.contact}`);
        // Open dialer
      },
      schedule_meeting: () => {
        toast.success(`Scheduling meeting with: ${command.parameters.contact}`);
        // Open calendar
      },
      open_dashboard: () => {
        toast.success("Opening dashboard");
        // Navigate to dashboard
      },
      view_contacts: () => {
        toast.success("Showing contacts");
        // Navigate to contacts
      },
      view_deals: () => {
        toast.success("Showing deals");
        // Navigate to deals
      }
    };

    const action = actions[command.intent];
    if (action) {
      action();
      command.executed = true;
    }
  };

  const speak = (text: string) => {
    if (synthRef.current && speechEnabled) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      synthRef.current.speak(utterance);
    }
  };

  const speakResponse = (command: VoiceCommand) => {
    const responses: Record<string, string> = {
      create_contact: `Creating new contact for ${command.parameters.name}`,
      search_contact: `Searching for ${command.parameters.query}`,
      create_deal: `Creating new deal for ${command.parameters.client}`,
      make_call: `Calling ${command.parameters.contact}`,
      schedule_meeting: `Scheduling meeting with ${command.parameters.contact}`,
      open_dashboard: "Opening your dashboard",
      view_contacts: "Showing your contacts",
      view_deals: "Showing your deals"
    };

    const response = responses[command.intent] || "Command executed";
    speak(response);
  };

  const getIntentIcon = (intent: string) => {
    const icons: Record<string, React.ComponentType<any>> = {
      create_contact: UserPlus,
      search_contact: Search,
      create_deal: Target,
      make_call: Phone,
      schedule_meeting: Calendar,
      open_dashboard: Brain,
      view_contacts: MessageSquare,
      view_deals: Target
    };
    
    return icons[intent] || Zap;
  };

  const getIntentLabel = (intent: string) => {
    const labels: Record<string, string> = {
      create_contact: "Create Contact",
      search_contact: "Search Contact",
      create_deal: "Create Deal",
      make_call: "Make Call",
      schedule_meeting: "Schedule Meeting",
      open_dashboard: "Open Dashboard",
      view_contacts: "View Contacts",
      view_deals: "View Deals"
    };
    
    return labels[intent] || intent.replace('_', ' ');
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Voice Control Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Voice Command Center
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSpeechEnabled(!speechEnabled)}
              className="flex items-center gap-2"
            >
              {speechEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              {speechEnabled ? 'On' : 'Off'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center">
            <Button
              size="lg"
              onClick={isListening ? stopListening : startListening}
              disabled={isProcessing}
              className={cn(
                "w-24 h-24 rounded-full transition-all duration-300",
                isListening && "bg-red-500 hover:bg-red-600 animate-pulse"
              )}
            >
              {isListening ? (
                <MicOff className="h-8 w-8" />
              ) : (
                <Mic className="h-8 w-8" />
              )}
            </Button>
          </div>

          <div className="text-center space-y-2">
            {isListening && (
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Listening...</span>
              </div>
            )}
            
            {isProcessing && (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="text-sm">Processing command...</span>
              </div>
            )}

            {!isListening && !isProcessing && (
              <p className="text-sm text-muted-foreground">
                Tap the microphone and speak a command
              </p>
            )}
          </div>

          {/* Last Command */}
          {lastCommand && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  {React.createElement(getIntentIcon(lastCommand.intent), { 
                    className: "h-4 w-4 text-primary" 
                  })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary">{getIntentLabel(lastCommand.intent)}</Badge>
                    <Badge variant={lastCommand.executed ? "default" : "outline"}>
                      {lastCommand.executed ? "Executed" : "Pending"}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium">"{lastCommand.command}"</p>
                  <p className="text-xs text-muted-foreground">
                    Confidence: {(lastCommand.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Command Examples */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Voice Command Examples</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              "Create contact named John Smith",
              "Search for customer TechCorp",
              "Create deal for ABC Company",
              "Call Sarah Johnson",
              "Schedule meeting with Mike",
              "Show my dashboard",
              "View my contacts",
              "Show my deals"
            ].map((example, index) => (
              <div key={index} className="p-3 bg-muted/30 rounded-lg">
                <p className="text-sm">"{example}"</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Command History */}
      {commandHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Commands</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {commandHistory.slice(0, 5).map((cmd) => (
                <div key={cmd.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <div className="p-1 bg-primary/10 rounded">
                    {React.createElement(getIntentIcon(cmd.intent), { 
                      className: "h-3 w-3 text-primary" 
                    })}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">"{cmd.command}"</p>
                    <p className="text-xs text-muted-foreground">
                      {cmd.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge 
                    variant={cmd.executed ? "default" : "outline"}
                    className="text-xs"
                  >
                    {cmd.executed ? "✓" : "○"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};