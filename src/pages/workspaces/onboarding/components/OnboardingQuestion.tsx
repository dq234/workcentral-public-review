
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Question } from "../constants/questions";
import { useState } from "react";

type OnboardingQuestionProps = {
  question: Question;
  isLoading?: boolean;
  onResponse: (value: string | string[]) => void;
  currentValue?: string | string[];
};

export const OnboardingQuestion = ({
  question,
  isLoading = false,
  onResponse,
  currentValue
}: OnboardingQuestionProps) => {
  const [multiSelectValues, setMultiSelectValues] = useState<string[]>(
    Array.isArray(currentValue) ? currentValue : []
  );
  const [textValue, setTextValue] = useState<string>(
    typeof currentValue === 'string' ? currentValue : ''
  );
  
  const handleMultiSelectChange = (option: string, checked: boolean) => {
    let newValues: string[];
    if (checked) {
      newValues = [...multiSelectValues, option];
    } else {
      newValues = multiSelectValues.filter(val => val !== option);
    }
    setMultiSelectValues(newValues);
  };
  
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTextValue(e.target.value);
  };
  
  const handleSubmitMultiSelect = () => {
    onResponse(multiSelectValues);
  };
  
  const handleSubmitText = () => {
    onResponse(textValue);
  };
  
  const handleSliderChange = (value: number[]) => {
    if (question.options && question.options.length > 0) {
      const index = Math.floor(value[0]);
      const normalizedIndex = Math.min(Math.max(index, 0), question.options.length - 1);
      onResponse(question.options[normalizedIndex]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>{question.question}</Label>
        {question.description && (
          <p className="text-sm text-muted-foreground">{question.description}</p>
        )}
      </div>
      
      {question.type === "select" && (
        <Select 
          onValueChange={onResponse} 
          defaultValue={typeof currentValue === 'string' ? currentValue : undefined}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            {question.options?.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      
      {question.type === "multiselect" && (
        <div className="space-y-4">
          <div className="space-y-2">
            {question.options?.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <Checkbox 
                  id={`${question.id}-${option}`}
                  checked={multiSelectValues.includes(option)}
                  onCheckedChange={(checked) => handleMultiSelectChange(option, checked === true)}
                />
                <Label htmlFor={`${question.id}-${option}`} className="cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
          <Button 
            onClick={handleSubmitMultiSelect} 
            disabled={isLoading || multiSelectValues.length === 0}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Next"}
          </Button>
        </div>
      )}
      
      {question.type === "radio" && (
        <RadioGroup 
          onValueChange={onResponse}
          defaultValue={typeof currentValue === 'string' ? currentValue : undefined}
        >
          <div className="space-y-2">
            {question.options?.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <RadioGroupItem id={`${question.id}-${option}`} value={option} />
                <Label htmlFor={`${question.id}-${option}`} className="cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
          <Button 
            onClick={() => {}} 
            className="mt-4"
            disabled={isLoading || !currentValue}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Next"}
          </Button>
        </RadioGroup>
      )}
      
      {question.type === "slider" && question.options && (
        <div className="space-y-8">
          <Slider
            defaultValue={[1]}
            max={question.options.length - 1}
            step={1}
            onValueCommit={handleSliderChange}
          />
          <div className="flex justify-between">
            {question.options.map((option) => (
              <span key={option} className="text-sm">{option}</span>
            ))}
          </div>
          <Button onClick={() => {}} className="mt-4">
            Next
          </Button>
        </div>
      )}
      
      {question.type === "text" && (
        <div className="flex space-x-2">
          <Input
            placeholder={question.placeholder}
            value={textValue}
            onChange={handleTextChange}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSubmitText();
              }
            }}
          />
          <Button
            onClick={handleSubmitText}
            disabled={isLoading || !textValue.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Next"
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
