// src/lib/i18n/languages.ts
// Extensible list of supported languages for Saathi

export interface LanguageMeta {
  code: string;
  name: string;        // English name
  nativeName: string;  // Native script name
  speechLang: string;  // BCP-47 tag for STT/TTS (e.g. Sarvam / Web Speech)
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'hi-IN',   name: 'Hindi',    nativeName: 'हिंदी',               speechLang: 'hi-IN' },
  { code: 'en-IN',   name: 'English',  nativeName: 'English (India)',     speechLang: 'en-IN' },
  { code: 'hi-Latn', name: 'Hinglish', nativeName: 'Hinglish (हिंदी + En)', speechLang: 'hi-IN' },
  { code: 'mr-IN',   name: 'Marathi',  nativeName: 'मराठी',               speechLang: 'mr-IN' },
  { code: 'ta-IN',   name: 'Tamil',    nativeName: 'தமிழ்',               speechLang: 'ta-IN' },
  { code: 'te-IN',   name: 'Telugu',   nativeName: 'తెలుగు',              speechLang: 'te-IN' },
  { code: 'bn-IN',   name: 'Bengali',  nativeName: 'বাংলা',               speechLang: 'bn-IN' },
  { code: 'gu-IN',   name: 'Gujarati', nativeName: 'ગુજરાતી',             speechLang: 'gu-IN' },
];

export function getLanguageMeta(code?: string): LanguageMeta {
  const found = SUPPORTED_LANGUAGES.find(l => l.code === code);
  return found || SUPPORTED_LANGUAGES[0]; // fallback to Hindi
}
