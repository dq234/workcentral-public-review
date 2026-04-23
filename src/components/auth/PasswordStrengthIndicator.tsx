
import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password }) => {
  const requirements = [
    { text: 'At least 8 characters', test: (pwd: string) => pwd.length >= 8 },
    { text: 'One uppercase letter', test: (pwd: string) => /[A-Z]/.test(pwd) },
    { text: 'One lowercase letter', test: (pwd: string) => /[a-z]/.test(pwd) },
    { text: 'One number', test: (pwd: string) => /\d/.test(pwd) },
    { text: 'One special character (@$!%*?&)', test: (pwd: string) => /[@$!%*?&]/.test(pwd) },
  ];

  const score = requirements.reduce((acc, req) => acc + (req.test(password) ? 1 : 0), 0);
  
  const getStrengthColor = () => {
    if (score < 2) return 'bg-red-500';
    if (score < 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    if (score < 2) return 'Weak';
    if (score < 4) return 'Medium';
    return 'Strong';
  };

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex items-center mb-2">
        <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
            style={{ width: `${(score / 5) * 100}%` }}
          />
        </div>
        <span className={`text-sm font-medium ${
          score < 2 ? 'text-red-600' : score < 4 ? 'text-yellow-600' : 'text-green-600'
        }`}>
          {getStrengthText()}
        </span>
      </div>
      
      <div className="space-y-1">
        {requirements.map((req, index) => {
          const isValid = req.test(password);
          return (
            <div key={index} className="flex items-center text-xs">
              {isValid ? (
                <Check className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <X className="h-3 w-3 text-red-500 mr-1" />
              )}
              <span className={isValid ? 'text-green-700' : 'text-red-700'}>
                {req.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
