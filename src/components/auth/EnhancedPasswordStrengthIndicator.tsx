
import React from 'react';
import { Check, X, AlertTriangle } from 'lucide-react';

interface EnhancedPasswordStrengthIndicatorProps {
  password: string;
  showBreachCheck?: boolean;
}

const EnhancedPasswordStrengthIndicator: React.FC<EnhancedPasswordStrengthIndicatorProps> = ({ 
  password, 
  showBreachCheck = false 
}) => {
  const requirements = [
    { text: 'At least 8 characters', test: (pwd: string) => pwd.length >= 8 },
    { text: 'One uppercase letter', test: (pwd: string) => /[A-Z]/.test(pwd) },
    { text: 'One lowercase letter', test: (pwd: string) => /[a-z]/.test(pwd) },
    { text: 'One number', test: (pwd: string) => /\d/.test(pwd) },
    { text: 'One special character (@$!%*?&)', test: (pwd: string) => /[@$!%*?&]/.test(pwd) },
    { text: 'Not a common password', test: (pwd: string) => !isCommonPassword(pwd) },
  ];

  const score = requirements.reduce((acc, req) => acc + (req.test(password) ? 1 : 0), 0);
  
  const getStrengthColor = () => {
    if (score < 3) return 'bg-red-500';
    if (score < 5) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    if (score < 3) return 'Weak';
    if (score < 5) return 'Medium';
    return 'Strong';
  };

  const isCommonPassword = (pwd: string) => {
    const common = ['password', '12345678', 'qwerty123', 'admin123', 'welcome123'];
    return common.some(weak => pwd.toLowerCase().includes(weak));
  };

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex items-center mb-2">
        <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
            style={{ width: `${(score / 6) * 100}%` }}
          />
        </div>
        <span className={`text-sm font-medium ${
          score < 3 ? 'text-red-600' : score < 5 ? 'text-yellow-600' : 'text-green-600'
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

      {showBreachCheck && password.length >= 8 && (
        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex items-center text-xs text-yellow-800">
            <AlertTriangle className="h-3 w-3 mr-1" />
            <span>Consider checking if this password has been compromised in data breaches</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedPasswordStrengthIndicator;
