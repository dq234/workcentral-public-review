
import React from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';
import { toast } from 'sonner';

interface VoiceInputProps {
  onTranscription: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscription,
  disabled = false,
  className = ''
}) => {
  const { isRecording, isProcessing, startRecording, stopRecording, cancelRecording } = useVoiceRecording();

  const handleVoiceInput = async () => {
    if (isRecording) {
      try {
        const transcription = await stopRecording();
        if (transcription.trim()) {
          onTranscription(transcription);
          toast.success('Voice message transcribed!');
        } else {
          toast.info('No speech detected. Please try again.');
        }
      } catch (error) {
        console.error('Transcription failed:', error);
        toast.error('Failed to transcribe voice message');
      }
    } else {
      await startRecording();
    }
  };

  const handleCancel = () => {
    cancelRecording();
    toast.info('Voice recording cancelled');
  };

  const getButtonVariant = () => {
    if (isRecording) return 'destructive';
    if (isProcessing) return 'secondary';
    return 'outline';
  };

  const getButtonIcon = () => {
    if (isProcessing) return <Loader2 className="h-4 w-4 animate-spin" />;
    if (isRecording) return <MicOff className="h-4 w-4" />;
    return <Mic className="h-4 w-4" />;
  };

  const getTooltipText = () => {
    if (isProcessing) return 'Processing audio...';
    if (isRecording) return 'Click to stop recording';
    return 'Click to start voice input';
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <Button
        type="button"
        variant={getButtonVariant()}
        size="sm"
        onClick={handleVoiceInput}
        disabled={disabled || isProcessing}
        title={getTooltipText()}
        className={`transition-all duration-200 ${
          isRecording ? 'animate-pulse bg-red-500 hover:bg-red-600' : ''
        }`}
      >
        {getButtonIcon()}
      </Button>
      
      {isRecording && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          title="Cancel recording"
          className="text-xs"
        >
          Cancel
        </Button>
      )}
      
      {isRecording && (
        <div className="flex items-center gap-1 text-xs text-red-600">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          Recording...
        </div>
      )}
      
      {isProcessing && (
        <div className="flex items-center gap-1 text-xs text-blue-600">
          <Loader2 className="w-3 h-3 animate-spin" />
          Transcribing...
        </div>
      )}
    </div>
  );
};

export default VoiceInput;
