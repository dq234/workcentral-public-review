import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'collab_lite_mode';

interface LiteModeSettings {
  enabled: boolean;
  disableGifs: boolean;
  lazyLoadAttachments: boolean;
  compressImages: boolean;
  maxImageSizeKb: number;
}

const DEFAULT_SETTINGS: LiteModeSettings = {
  enabled: false,
  disableGifs: true,
  lazyLoadAttachments: true,
  compressImages: true,
  maxImageSizeKb: 500,
};

export function useLiteMode() {
  const [settings, setSettings] = useState<LiteModeSettings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save lite mode settings:', e);
    }
  }, [settings]);

  const toggleLiteMode = useCallback(() => {
    setSettings(prev => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const updateSettings = useCallback((updates: Partial<LiteModeSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  // Compress image before upload
  const compressImage = useCallback(async (file: File): Promise<File> => {
    if (!settings.enabled || !settings.compressImages) return file;
    if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;

    const maxSizeBytes = settings.maxImageSizeKb * 1024;
    if (file.size <= maxSizeBytes) return file;

    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        // Calculate new dimensions (max 1200px width/height)
        let { width, height } = img;
        const maxDim = 1200;
        
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = (height * maxDim) / width;
            width = maxDim;
          } else {
            width = (width * maxDim) / height;
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);

        // Compress with quality reduction
        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.7
        );
      };

      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }, [settings]);

  // Check if should show preview (respects lite mode)
  const shouldShowPreview = useCallback((mimeType?: string | null): boolean => {
    if (!settings.enabled) return true;
    if (settings.disableGifs && mimeType === 'image/gif') return false;
    return true;
  }, [settings]);

  return {
    settings,
    isLiteMode: settings.enabled,
    toggleLiteMode,
    updateSettings,
    compressImage,
    shouldShowPreview,
  };
}
