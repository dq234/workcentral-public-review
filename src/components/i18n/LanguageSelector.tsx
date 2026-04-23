import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { 
  SUPPORTED_LOCALES, 
  changeLocale, 
  getCurrentLocale, 
  getLocaleInfo, 
  MARKET_REGIONS,
  useLanguage,
  type SupportedLocale 
} from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  variant?: 'default' | 'compact' | 'icon-only';
  showRegions?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  variant = 'default',
  showRegions = false,
  className 
}) => {
  const { t } = useLanguage();
  const [isChanging, setIsChanging] = useState(false);
  const currentLocale = getCurrentLocale();
  const currentLocaleInfo = getLocaleInfo(currentLocale);

  const handleLanguageChange = async (locale: SupportedLocale) => {
    if (locale === currentLocale) return;
    
    setIsChanging(true);
    try {
      await changeLocale(locale);
      // Optionally reload the page to ensure all content is updated
      // window.location.reload();
    } catch (error) {
      console.error('Failed to change language:', error);
    } finally {
      setIsChanging(false);
    }
  };

  const groupLocalesByRegion = () => {
    const grouped: Record<string, SupportedLocale[]> = {};
    
    Object.entries(MARKET_REGIONS).forEach(([region, locales]) => {
      grouped[region] = locales as SupportedLocale[];
    });
    
    return grouped;
  };

  const renderTrigger = () => {
    switch (variant) {
      case 'icon-only':
        return (
          <Button variant="ghost" size="sm" className={cn("h-8 w-8 p-0", className)}>
            <Globe className="h-4 w-4" />
          </Button>
        );
      
      case 'compact':
        return (
          <Button variant="ghost" size="sm" className={cn("h-8 px-2", className)}>
            <span className="text-lg mr-1">{currentLocaleInfo.flag}</span>
            <ChevronDown className="h-3 w-3" />
          </Button>
        );
      
      default:
        return (
          <Button variant="outline" className={cn("gap-2", className)}>
            <Globe className="h-4 w-4" />
            <span className="text-lg">{currentLocaleInfo.flag}</span>
            <span className="hidden sm:inline">{currentLocaleInfo.name}</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        );
    }
  };

  if (showRegions) {
    const regionGroups = groupLocalesByRegion();
    
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {renderTrigger()}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 max-h-96 overflow-y-auto">
          <DropdownMenuLabel className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            {t('common.language')} & {t('common.region')}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {Object.entries(regionGroups).map(([region, locales]) => (
            <div key={region}>
              <DropdownMenuLabel className="text-xs text-muted-foreground px-2 py-1">
                {region}
              </DropdownMenuLabel>
              {locales
                .filter(locale => SUPPORTED_LOCALES[locale])
                .map((locale) => {
                  const localeInfo = getLocaleInfo(locale);
                  const isSelected = locale === currentLocale;
                  
                  return (
                    <DropdownMenuItem
                      key={locale}
                      onClick={() => handleLanguageChange(locale)}
                      disabled={isChanging}
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{localeInfo.flag}</span>
                        <div className="flex flex-col">
                          <span className="text-sm">{localeInfo.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {localeInfo.currency}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              {Object.keys(regionGroups).indexOf(region) < Object.keys(regionGroups).length - 1 && (
                <DropdownMenuSeparator />
              )}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Simple list without regions
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {renderTrigger()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 max-h-96 overflow-y-auto">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          {t('common.select_language', 'Select Language')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {(Object.entries(SUPPORTED_LOCALES) as Array<[SupportedLocale, typeof SUPPORTED_LOCALES[SupportedLocale]]>)
          .sort(([, a], [, b]) => a.name.localeCompare(b.name))
          .map(([locale, localeInfo]) => {
            const isSelected = locale === currentLocale;
            const isPopular = ['en-US', 'fr-FR', 'es-ES', 'de-DE', 'zh-CN', 'ja-JP', 'ar-SA'].includes(locale);
            
            return (
              <DropdownMenuItem
                key={locale}
                onClick={() => handleLanguageChange(locale)}
                disabled={isChanging}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{localeInfo.flag}</span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{localeInfo.name}</span>
                      {isPopular && (
                        <Badge variant="secondary" className="text-xs py-0 px-1">
                          Popular
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {localeInfo.currency} • {localeInfo.region}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </DropdownMenuItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSelector;