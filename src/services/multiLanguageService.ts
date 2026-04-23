
import { toast } from 'sonner';

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface TranslationCache {
  [key: string]: {
    [language: string]: string;
  };
}

export class MultiLanguageService {
  private static instance: MultiLanguageService;
  private translationCache: TranslationCache = {};
  
  private supportedLanguages: Language[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' }
  ];

  private translations: Record<string, Record<string, string>> = {
    'Type your message...': {
      es: 'Escribe tu mensaje...',
      fr: 'Tapez votre message...',
      de: 'Geben Sie Ihre Nachricht ein...',
      it: 'Digita il tuo messaggio...',
      pt: 'Digite sua mensagem...',
      ru: 'Введите ваше сообщение...',
      ja: 'メッセージを入力してください...',
      ko: '메시지를 입력하세요...',
      zh: '输入您的消息...',
      ar: 'اكتب رسالتك...',
      hi: 'अपना संदेश टाइप करें...'
    },
    'Welcome! How can I help you today?': {
      es: '¡Bienvenido! ¿Cómo puedo ayudarte hoy?',
      fr: 'Bienvenue! Comment puis-je vous aider aujourd\'hui?',
      de: 'Willkommen! Wie kann ich Ihnen heute helfen?',
      it: 'Benvenuto! Come posso aiutarti oggi?',
      pt: 'Bem-vindo! Como posso ajudá-lo hoje?',
      ru: 'Добро пожаловать! Как я могу помочь вам сегодня?',
      ja: 'ようこそ！今日はどのようにお手伝いできますか？',
      ko: '환영합니다! 오늘 어떻게 도와드릴까요?',
      zh: '欢迎！今天我如何为您提供帮助？',
      ar: 'مرحباً! كيف يمكنني مساعدتك اليوم؟',
      hi: 'स्वागत! आज मैं आपकी कैसे सहायता कर सकता हूं?'
    }
  };
  
  public static getInstance(): MultiLanguageService {
    if (!MultiLanguageService.instance) {
      MultiLanguageService.instance = new MultiLanguageService();
    }
    return MultiLanguageService.instance;
  }

  getSupportedLanguages(): Language[] {
    return this.supportedLanguages;
  }

  async translateText(text: string, targetLanguage: string): Promise<string> {
    // Check cache first
    if (this.translationCache[text]?.[targetLanguage]) {
      return this.translationCache[text][targetLanguage];
    }

    // Check predefined translations
    if (this.translations[text]?.[targetLanguage]) {
      return this.translations[text][targetLanguage];
    }

    try {
      // In a real implementation, you would call a translation API here
      // For now, we'll simulate a translation response
      const translatedText = await this.mockTranslation(text, targetLanguage);
      
      // Cache the result
      if (!this.translationCache[text]) {
        this.translationCache[text] = {};
      }
      this.translationCache[text][targetLanguage] = translatedText;
      
      return translatedText;
    } catch (error) {
      console.error('Translation failed:', error);
      return text; // Return original text if translation fails
    }
  }

  private async mockTranslation(text: string, targetLanguage: string): Promise<string> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return text with language prefix for demo purposes
    return `[${targetLanguage.toUpperCase()}] ${text}`;
  }

  t(key: string, language: string = 'en'): string {
    if (language === 'en') {
      return key;
    }
    
    return this.translations[key]?.[language] || key;
  }

  async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on character patterns
    const arabicPattern = /[\u0600-\u06FF]/;
    const chinesePattern = /[\u4e00-\u9fff]/;
    const japanesePattern = /[\u3040-\u309f\u30a0-\u30ff]/;
    const koreanPattern = /[\uac00-\ud7af]/;
    const russianPattern = /[\u0400-\u04FF]/;
    
    if (arabicPattern.test(text)) return 'ar';
    if (chinesePattern.test(text)) return 'zh';
    if (japanesePattern.test(text)) return 'ja';
    if (koreanPattern.test(text)) return 'ko';
    if (russianPattern.test(text)) return 'ru';
    
    // Default to English
    return 'en';
  }

  async autoTranslateMessage(text: string, userLanguage: string): Promise<string> {
    const detectedLanguage = await this.detectLanguage(text);
    
    if (detectedLanguage !== userLanguage) {
      return await this.translateText(text, userLanguage);
    }
    
    return text;
  }
}

export const multiLanguageService = MultiLanguageService.getInstance();
