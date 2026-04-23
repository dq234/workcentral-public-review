import React, { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SmartInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  validationRules?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: string) => boolean;
  };
  suggestions?: string[];
  helpText?: string;
  showCharacterCount?: boolean;
  realTimeValidation?: boolean;
  onValidationChange?: (isValid: boolean, message?: string) => void;
}

export const SmartInput: React.FC<SmartInputProps> = ({
  label,
  validationRules,
  suggestions = [],
  helpText,
  showCharacterCount = false,
  realTimeValidation = true,
  onValidationChange,
  className,
  value,
  onChange,
  ...props
}) => {
  const [internalValue, setInternalValue] = useState(String(value || ''));
  const [isValid, setIsValid] = useState(true);
  const [validationMessage, setValidationMessage] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [focusedSuggestionIndex, setFocusedSuggestionIndex] = useState(-1);

  const validateValue = useCallback((val: string): { valid: boolean; message: string } => {
    if (!validationRules) return { valid: true, message: '' };

    const { required, minLength, maxLength, pattern, custom } = validationRules;

    if (required && !val.trim()) {
      return { valid: false, message: `${label} is required` };
    }

    if (minLength && val.length < minLength) {
      return { valid: false, message: `Minimum ${minLength} characters required` };
    }

    if (maxLength && val.length > maxLength) {
      return { valid: false, message: `Maximum ${maxLength} characters allowed` };
    }

    if (pattern && !pattern.test(val)) {
      return { valid: false, message: `Invalid ${label.toLowerCase()} format` };
    }

    if (custom && !custom(val)) {
      return { valid: false, message: `Invalid ${label.toLowerCase()}` };
    }

    return { valid: true, message: '' };
  }, [validationRules, label]);

  useEffect(() => {
    if (realTimeValidation) {
      const { valid, message } = validateValue(internalValue);
      setIsValid(valid);
      setValidationMessage(message);
      onValidationChange?.(valid, message);
    }
  }, [internalValue, realTimeValidation, validateValue, onValidationChange]);

  useEffect(() => {
    if (suggestions.length > 0 && internalValue) {
      const filtered = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(String(internalValue).toLowerCase())
      );
      setFilteredSuggestions(filtered);
    } else {
      setFilteredSuggestions([]);
    }
  }, [internalValue, suggestions]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    onChange?.(e);
    
    if (filteredSuggestions.length > 0) {
      setShowSuggestions(true);
      setFocusedSuggestionIndex(-1);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInternalValue(suggestion);
    setShowSuggestions(false);
    
    // Create synthetic event for onChange
    const syntheticEvent = {
      target: { value: suggestion }
    } as React.ChangeEvent<HTMLInputElement>;
    onChange?.(syntheticEvent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || filteredSuggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedSuggestionIndex(prev => 
          Math.min(prev + 1, filteredSuggestions.length - 1)
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedSuggestionIndex(prev => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedSuggestionIndex >= 0) {
          handleSuggestionClick(filteredSuggestions[focusedSuggestionIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setFocusedSuggestionIndex(-1);
        break;
    }
  };

  const getValidationIcon = () => {
    if (!realTimeValidation || !internalValue) return null;
    
    return isValid ? (
      <CheckCircle2 className="h-4 w-4 text-green-500" />
    ) : (
      <AlertCircle className="h-4 w-4 text-red-500" />
    );
  };

  const characterCount = showCharacterCount && validationRules?.maxLength 
    ? String(internalValue).length 
    : null;

  return (
    <div className="space-y-2 relative">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {label}
          {validationRules?.required && <span className="text-red-500">*</span>}
          {helpText && (
            <div className="group relative">
              <Info className="h-3 w-3 text-muted-foreground cursor-help" />
              <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block">
                <div className="bg-popover text-popover-foreground p-2 rounded-md text-xs shadow-md border max-w-xs">
                  {helpText}
                </div>
              </div>
            </div>
          )}
        </Label>
        
        {characterCount !== null && (
          <Badge variant="outline" className="text-xs">
            {characterCount}/{validationRules?.maxLength}
          </Badge>
        )}
      </div>

      <div className="relative">
        <div className="relative">
          <Input
            {...props}
            value={internalValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (filteredSuggestions.length > 0) setShowSuggestions(true);
            }}
            onBlur={() => {
              // Delay hiding suggestions to allow clicks
              setTimeout(() => setShowSuggestions(false), 150);
            }}
            className={cn(
              "pr-8",
              !isValid && realTimeValidation && "border-red-500 focus:ring-red-500",
              isValid && realTimeValidation && internalValue && "border-green-500",
              className
            )}
          />
          
          {realTimeValidation && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              {getValidationIcon()}
            </div>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-popover border border-border rounded-md shadow-lg max-h-40 overflow-y-auto">
            {filteredSuggestions.map((suggestion, index) => (
              <button
                key={suggestion}
                type="button"
                className={cn(
                  "w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground",
                  index === focusedSuggestionIndex && "bg-accent text-accent-foreground"
                )}
                onClick={() => handleSuggestionClick(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Validation Message */}
      {realTimeValidation && validationMessage && (
        <p className={cn(
          "text-xs flex items-center gap-1",
          isValid ? "text-green-600" : "text-red-600"
        )}>
          {!isValid && <AlertCircle className="h-3 w-3" />}
          {validationMessage}
        </p>
      )}
    </div>
  );
};