import React from 'react';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';
import { Language } from '@/lib/i18n/translations';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  availableLanguages: Language[];
}

const languageNames: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français'
};

const languageFlags: Record<Language, string> = {
  en: '🇺🇸',
  es: '🇪🇸',
  fr: '🇫🇷'
};

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage,
  onLanguageChange,
  availableLanguages
}) => {
  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <div className="flex gap-1">
        {availableLanguages.map((lang) => (
          <Button
            key={lang}
            variant={currentLanguage === lang ? 'default' : 'outline'}
            size="sm"
            onClick={() => onLanguageChange(lang)}
            className="h-8 px-3"
          >
            <span className="mr-1">{languageFlags[lang]}</span>
            <span className="text-xs">{languageNames[lang]}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};
