import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RefreshCw } from 'lucide-react';

interface SimpleCaptchaProps {
  onVerify: (isValid: boolean) => void;
  className?: string;
}

export const SimpleCaptcha: React.FC<SimpleCaptchaProps> = ({ onVerify, className }) => {
  const [captchaValue, setCaptchaValue] = useState('');
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState('');

  const generateCaptcha = () => {
    // Simple math CAPTCHA
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operations = ['+', '-'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    const question = `${num1} ${operation} ${num2}`;
    const answer = operation === '+' ? num1 + num2 : num1 - num2;
    
    setCaptchaValue(JSON.stringify({ question, answer }));
    setUserInput('');
    setError('');
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleVerify = () => {
    try {
      const { answer } = JSON.parse(captchaValue);
      const isValid = parseInt(userInput) === answer;
      
      if (isValid) {
        onVerify(true);
        setError('');
      } else {
        setError('Incorrect answer. Please try again.');
        onVerify(false);
        generateCaptcha();
      }
    } catch (e) {
      setError('Verification failed. Please try again.');
      onVerify(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserInput(value);
    
    // Auto-verify when user enters a number
    if (value && !isNaN(Number(value))) {
      try {
        const { answer } = JSON.parse(captchaValue);
        if (parseInt(value) === answer) {
          onVerify(true);
          setError('');
        }
      } catch (e) {
        // Ignore parsing errors
      }
    }
  };

  const { question } = captchaValue ? JSON.parse(captchaValue) : { question: '' };

  return (
    <div className={className}>
      <Label htmlFor="captcha">Verify you're human</Label>
      <div className="flex gap-2 items-start mt-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-muted px-4 py-2 rounded-md font-mono text-lg">
              {question} = ?
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={generateCaptcha}
              aria-label="Generate new captcha"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <Input
            id="captcha"
            type="number"
            value={userInput}
            onChange={handleInputChange}
            onBlur={handleVerify}
            placeholder="Enter answer"
            aria-label="Enter captcha answer"
            aria-invalid={!!error}
            aria-describedby={error ? 'captcha-error' : undefined}
          />
          {error && (
            <p id="captcha-error" className="text-sm text-destructive mt-1">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
