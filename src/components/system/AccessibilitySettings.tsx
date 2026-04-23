import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useAccessibility } from '@/hooks/useAccessibility';
import { Eye, Type, RotateCw, Keyboard, MousePointer } from 'lucide-react';

export const AccessibilitySettings = () => {
  const { preferences, loading, savePreferences, detectSystemPreferences } = useAccessibility();

  const handleToggle = (key: keyof typeof preferences) => {
    savePreferences({ [key]: !preferences[key] });
  };

  const handleFontSize = (value: number[]) => {
    const fontSize = value[0];
    savePreferences({
      custom_settings: {
        ...preferences.custom_settings,
        fontSize: `${fontSize}px`
      }
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Accessibility Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Visual Accessibility
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="high-contrast">High Contrast Mode</Label>
              <p className="text-sm text-muted-foreground">
                Increase contrast for better visibility
              </p>
            </div>
            <Switch
              id="high-contrast"
              checked={preferences.high_contrast}
              onCheckedChange={() => handleToggle('high_contrast')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="large-text">Large Text</Label>
              <p className="text-sm text-muted-foreground">
                Increase text size throughout the application
              </p>
            </div>
            <Switch
              id="large-text"
              checked={preferences.large_text}
              onCheckedChange={() => handleToggle('large_text')}
            />
          </div>

          <div className="space-y-3">
            <Label>Font Size</Label>
            <div className="px-3">
              <Slider
                value={[parseInt(preferences.custom_settings.fontSize?.replace('px', '') || '16')]}
                onValueChange={handleFontSize}
                max={24}
                min={12}
                step={1}
                className="w-full"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Current size: {preferences.custom_settings.fontSize || '16px'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCw className="h-5 w-5" />
            Motion & Animation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="reduced-motion">Reduced Motion</Label>
              <p className="text-sm text-muted-foreground">
                Minimize animations and transitions
              </p>
            </div>
            <Switch
              id="reduced-motion"
              checked={preferences.reduced_motion}
              onCheckedChange={() => handleToggle('reduced_motion')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Navigation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="keyboard-nav">Enhanced Keyboard Navigation</Label>
              <p className="text-sm text-muted-foreground">
                Enable keyboard shortcuts and improved focus indicators
              </p>
            </div>
            <Switch
              id="keyboard-nav"
              checked={preferences.keyboard_navigation}
              onCheckedChange={() => handleToggle('keyboard_navigation')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="screen-reader">Screen Reader Optimizations</Label>
              <p className="text-sm text-muted-foreground">
                Enhanced compatibility with screen readers
              </p>
            </div>
            <Switch
              id="screen-reader"
              checked={preferences.screen_reader_enabled}
              onCheckedChange={() => handleToggle('screen_reader_enabled')}
            />
          </div>

          {preferences.keyboard_navigation && (
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2">Keyboard Shortcuts</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p><kbd className="px-2 py-1 bg-background rounded border">Alt + S</kbd> Skip to main content</p>
                <p><kbd className="px-2 py-1 bg-background rounded border">Alt + /</kbd> Focus search</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Detection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Automatically detect and apply accessibility preferences from your system settings.
            </p>
            <Button onClick={detectSystemPreferences} variant="outline">
              <MousePointer className="mr-2 h-4 w-4" />
              Detect System Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};