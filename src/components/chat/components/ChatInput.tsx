
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Paperclip, Mic } from 'lucide-react';
import VoiceInput from '../VoiceInput';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  disabled?: boolean;
  placeholder?: string;
  enableVoiceInput?: boolean;
  enableFileUpload?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "Type your message...",
  enableVoiceInput = true,
  enableFileUpload = true
}) => {
  const handleVoiceTranscription = (text: string) => {
    onChange(text);
  };

  return (
    <form onSubmit={onSubmit} className="flex items-center space-x-2 mt-2">
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 rounded-md"
        disabled={disabled}
      />
      
      {/* File Upload */}
      {enableFileUpload && (
        <Button 
          variant="outline" 
          size="sm"
          type="button"
          onClick={() => {/* File upload handler */}}
          disabled={disabled}
          title="Attach file"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
      )}

      {/* Voice Input */}
      {enableVoiceInput && (
        <VoiceInput
          onTranscription={handleVoiceTranscription}
          disabled={disabled}
        />
      )}

      <Button 
        type="submit" 
        variant="default" 
        size="sm"
        disabled={disabled || !value.trim()}
        title="Send message"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
};

export default ChatInput;
