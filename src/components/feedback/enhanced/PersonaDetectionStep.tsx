import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  UserMinus,
  Mail,
  Phone,
  ArrowRight,
  Shield,
  CheckCircle
} from 'lucide-react';

type PersonaType = 'prospect' | 'client' | 'member' | 'visitor';

interface PersonaDetectionStepProps {
  onDataChange: (field: string, value: any) => void;
  onNext: () => void;
  feedbackData: any;
  userProfile: any;
}

const personaOptions = [
  {
    value: 'prospect',
    label: 'New Prospect',
    description: "I'm exploring WorkCentral services for the first time",
    icon: UserPlus,
    color: 'from-blue-500 to-cyan-600'
  },
  {
    value: 'client',
    label: 'Current Client',
    description: "I'm actively using WorkCentral services",
    icon: UserCheck,
    color: 'from-green-500 to-emerald-600'
  },
  {
    value: 'member',
    label: 'Existing Member',
    description: "I'm a regular member of the WorkCentral community",
    icon: Users,
    color: 'from-purple-500 to-pink-600'
  },
  {
    value: 'visitor',
    label: 'Past User',
    description: "I've used WorkCentral services in the past",
    icon: UserMinus,
    color: 'from-orange-500 to-red-600'
  }
];

export const PersonaDetectionStep: React.FC<PersonaDetectionStepProps> = ({
  onDataChange,
  onNext,
  feedbackData,
  userProfile
}) => {
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | ''>('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);

  useEffect(() => {
    // Auto-detect if user is authenticated
    if (userProfile?.email) {
      setIsAnonymous(false);
      setContactEmail(userProfile.email);
      
      // Try to auto-detect persona from user data
      if (userProfile.person_type) {
        setSelectedPersona(userProfile.person_type);
        onDataChange('person_type', userProfile.person_type);
      }
    }
  }, [userProfile]);

  const handlePersonaSelect = (value: PersonaType) => {
    setSelectedPersona(value);
    onDataChange('person_type', value);
  };

  const handleContactEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setContactEmail(value);
    onDataChange('contact_email', value);
  };

  const handleContactPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setContactPhone(value);
    onDataChange('contact_phone', value);
  };

  const isValid = () => {
    if (!selectedPersona) return false;
    if (isAnonymous) {
      return contactEmail.trim() !== '' || contactPhone.trim() !== '';
    }
    return true;
  };

  const handleContinue = () => {
    if (isValid()) {
      onNext();
    }
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Help Us Serve You Better</span>
        </div>
        
        <h2 className="heading-3 text-foreground">
          Tell us about your relationship with WorkCentral
        </h2>
        
        <p className="body-base text-muted-foreground max-w-lg mx-auto">
          This helps us provide you with personalized recommendations and better service
        </p>
      </motion.div>

      {/* Persona Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-4"
      >
        <Label className="text-base font-semibold text-foreground">
          What best describes you?
        </Label>
        
        <RadioGroup value={selectedPersona} onValueChange={handlePersonaSelect}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personaOptions.map((option) => {
              const IconComponent = option.icon;
              const isSelected = selectedPersona === option.value;
              
              return (
                <motion.div
                  key={option.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card
                    className={`relative cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? 'ring-2 ring-primary shadow-lg bg-primary/5'
                        : 'hover:shadow-md hover:border-primary/50'
                    }`}
                    onClick={() => handlePersonaSelect(option.value as PersonaType)}
                  >
                    <div className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${option.color}`}>
                          <IconComponent className="w-5 h-5 text-white" />
                        </div>
                        
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <RadioGroupItem
                              value={option.value}
                              id={option.value}
                              className="mt-1"
                            />
                            <Label
                              htmlFor={option.value}
                              className="font-semibold text-foreground cursor-pointer"
                            >
                              {option.label}
                            </Label>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                        
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring' }}
                          >
                            <CheckCircle className="w-5 h-5 text-primary" />
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </RadioGroup>
      </motion.div>

      {/* Contact Information for Anonymous Users */}
      {isAnonymous && selectedPersona && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <Mail className="w-5 h-5 text-primary mt-1" />
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  Stay Connected
                </h3>
                <p className="text-sm text-muted-foreground">
                  Provide your contact information so we can follow up and send you personalized recommendations
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact_email" className="text-sm font-medium">
                  Email Address *
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="contact_email"
                    type="email"
                    placeholder="your@email.com"
                    value={contactEmail}
                    onChange={handleContactEmailChange}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contact_phone" className="text-sm font-medium">
                  Phone Number (Optional)
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="contact_phone"
                    type="tel"
                    placeholder="+234 800 000 0000"
                    value={contactPhone}
                    onChange={handleContactPhoneChange}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Your information is secure and will only be used to improve your experience
            </p>
          </div>
        </motion.div>
      )}

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex justify-center pt-4"
      >
        <Button
          onClick={handleContinue}
          disabled={!isValid()}
          size="lg"
          className="premium-button px-8 py-3 rounded-xl"
        >
          Continue to Feedback
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    </div>
  );
};
