
interface CDNConfig {
  baseUrl: string;
  imageOptimization: boolean;
  cacheControl: string;
}

const CDN_PROVIDERS = {
  cloudflare: {
    baseUrl: 'https://cdn.workcentral.ng',
    imageOptimization: true,
    cacheControl: 'public, max-age=31536000'
  },
  default: {
    baseUrl: '',
    imageOptimization: false,
    cacheControl: 'public, max-age=3600'
  }
};

export const getCDNConfig = (): CDNConfig => {
  const provider = import.meta.env.VITE_CDN_PROVIDER || 'default';
  return CDN_PROVIDERS[provider as keyof typeof CDN_PROVIDERS] || CDN_PROVIDERS.default;
};

export const optimizeImageUrl = (originalUrl: string, width?: number, height?: number, quality: number = 85): string => {
  const config = getCDNConfig();
  
  if (!config.imageOptimization || !originalUrl) {
    return originalUrl;
  }

  // Handle already optimized URLs
  if (originalUrl.includes(config.baseUrl)) {
    return originalUrl;
  }

  // Handle Lovable uploads
  if (originalUrl.startsWith('/lovable-uploads/')) {
    const baseUrl = config.baseUrl || '';
    let optimizedUrl = `${baseUrl}${originalUrl}`;
    
    if (width || height || quality !== 85) {
      const params = new URLSearchParams();
      if (width) params.set('w', width.toString());
      if (height) params.set('h', height.toString());
      if (quality !== 85) params.set('q', quality.toString());
      
      optimizedUrl += `?${params.toString()}`;
    }
    
    return optimizedUrl;
  }

  return originalUrl;
};

export const preloadCriticalAssets = () => {
  const criticalAssets = [
    '/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png'
  ];

  criticalAssets.forEach(asset => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = optimizeImageUrl(asset, 120, 48, 90);
    document.head.appendChild(link);
  });
};

export const preloadFonts = () => {
  // Google Fonts are already loaded via link tags in index.html
  // This function ensures proper fallback handling
  const fontFamilies = ['Inter'];
  
  fontFamilies.forEach(family => {
    if (!document.fonts.check(`12px ${family}`)) {
      console.log(`Loading font: ${family}`);
    }
  });
};
