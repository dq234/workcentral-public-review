
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, Mic, MicOff, Volume2, Settings } from 'lucide-react';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AIConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

export const AIKioskAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI assistant. I can help you with visitor registration, facility navigation, and answering questions. How can I assist you today?',
      timestamp: new Date().toISOString()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    model: 'gpt-4o-mini',
    temperature: 0.7,
    maxTokens: 500,
    systemPrompt: `You are a helpful AI assistant for a visitor management system. You can help visitors with:
1. Registration and check-in process
2. Building navigation and facility information
3. Meeting room locations and availability
4. General company information
5. Emergency procedures and safety information

Be friendly, concise, and professional. If you don't know something specific about the facility, suggest they contact reception.`
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsProcessing(true);

    try {
      // Simulate AI response (in production, this would call your AI service)
      const aiResponse = await simulateAIResponse(userMessage.content);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Optionally speak the response
      if ('speechSynthesis' in window) {
        speakText(aiResponse);
      }

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast.error('Failed to get AI response');
    } finally {
      setIsProcessing(false);
    }
  };

  const simulateAIResponse = async (userInput: string): Promise<string> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simple keyword-based responses (in production, use actual AI)
    const input = userInput.toLowerCase();
    
    if (input.includes('register') || input.includes('check') || input.includes('sign in')) {
      return "To register as a visitor, please provide your full name, company, and the person you're visiting. I can guide you through the digital registration form if needed.";
    }
    
    if (input.includes('meeting room') || input.includes('conference')) {
      return "Our meeting rooms are located on floors 2-4. Room A is on the 2nd floor, Rooms B & C are on the 3rd floor, and the executive boardroom is on the 4th floor. Would you like directions to a specific room?";
    }
    
    if (input.includes('bathroom') || input.includes('restroom')) {
      return "Restrooms are located at the end of each hallway on every floor. The nearest ones from the lobby are just past the elevator bank on your right.";
    }
    
    if (input.includes('emergency') || input.includes('evacuation')) {
      return "In case of emergency, please follow the green exit signs to the nearest stairwell. Do not use elevators. Assembly point is in the parking lot. Emergency number: 199.";
    }
    
    if (input.includes('wifi') || input.includes('internet')) {
      return "Guest WiFi network: 'Visitor-WiFi', Password: 'Welcome2024'. The network is available throughout the building.";
    }
    
    if (input.includes('cafeteria') || input.includes('food') || input.includes('coffee')) {
      return "The cafeteria is on the ground floor, open from 7 AM to 6 PM. There's also a coffee station in the lobby available 24/7.";
    }
    
    return "I'm here to help! I can assist with visitor registration, provide directions around the building, answer questions about facilities, and help with general inquiries. What specific information do you need?";
  };

  const startVoiceRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      setIsListening(true);
    };

    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      toast.error('Speech recognition error');
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current.start();
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI assistant. How can I help you today?',
      timestamp: new Date().toISOString()
    }]);
  };

  return (
    <div className="space-y-6">
      {/* AI Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            AI Assistant Configuration
          </CardTitle>
          <CardDescription>
            Configure the AI assistant behavior and capabilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Model</label>
              <select 
                className="w-full p-2 border rounded-md text-sm"
                value={aiConfig.model}
                onChange={(e) => setAiConfig({...aiConfig, model: e.target.value})}
              >
                <option value="gpt-4o-mini">GPT-4o Mini</option>
                <option value="gpt-4o">GPT-4o</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Temperature</label>
              <Input
                type="number"
                min="0"
                max="1"
                step="0.1"
                value={aiConfig.temperature}
                onChange={(e) => setAiConfig({...aiConfig, temperature: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Max Tokens</label>
              <Input
                type="number"
                min="100"
                max="2000"
                value={aiConfig.maxTokens}
                onChange={(e) => setAiConfig({...aiConfig, maxTokens: parseInt(e.target.value)})}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="flex-shrink-0">
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Kiosk Assistant
              {isSpeaking && <Badge variant="secondary" className="animate-pulse">Speaking</Badge>}
            </span>
            <Button size="sm" variant="outline" onClick={clearChat}>
              Clear Chat
            </Button>
          </CardTitle>
          <CardDescription>
            Interactive AI assistant for visitor guidance and support
          </CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            
            {isProcessing && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                    <span className="text-sm text-gray-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          {/* Input */}
          <div className="border-t p-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <Input
                  placeholder="Ask me anything about the facility or visitor process..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  disabled={isProcessing}
                />
                {isListening && (
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
              
              <Button
                size="sm"
                variant="outline"
                onClick={isListening ? stopVoiceRecognition : startVoiceRecognition}
                disabled={isProcessing}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              
              <Button
                size="sm"
                variant="outline"
                onClick={() => speakText(messages[messages.length - 1]?.content || '')}
                disabled={isProcessing || isSpeaking}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              
              <Button onClick={sendMessage} disabled={isProcessing || !inputMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <Bot className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">24/7 Assistance</h3>
            <p className="text-sm text-gray-600">Always available support</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Mic className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Voice Interaction</h3>
            <p className="text-sm text-gray-600">Speech-to-text input</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Volume2 className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Text-to-Speech</h3>
            <p className="text-sm text-gray-600">Audio responses</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Settings className="h-8 w-8 mx-auto mb-2 text-orange-600" />
            <h3 className="font-medium">Customizable</h3>
            <p className="text-sm text-gray-600">Configurable behavior</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
