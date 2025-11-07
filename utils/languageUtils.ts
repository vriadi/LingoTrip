

// A simple map for common languages to their BCP 47 language codes for Web Speech API.
// This is not exhaustive and can be expanded.
const languageMap: { [key: string]: string } = {
  // English
  'english': 'en-US',
  
  // Romance Languages
  'spanish': 'es-ES',
  'french': 'fr-FR',
  'italian': 'it-IT',
  'portuguese': 'pt-PT',
  'romanian': 'ro-RO',
  
  // Germanic Languages
  'german': 'de-DE',
  'dutch': 'nl-NL',
  'swedish': 'sv-SE',
  'danish': 'da-DK',
  'norwegian': 'no-NO',
  
  // Slavic Languages
  'russian': 'ru-RU',
  'polish': 'pl-PL',
  'czech': 'cs-CZ',

  // Asian Languages
  'japanese': 'ja-JP',
  'mandarin': 'zh-CN',
  'korean': 'ko-KR',
  'cantonese': 'zh-HK',
  'thai': 'th-TH',
  'vietnamese': 'vi-VN',
  'indonesian': 'id-ID',
  'malay': 'ms-MY',
  'hindi': 'hi-IN',

  // Other
  'arabic': 'ar-SA',
  'turkish': 'tr-TR',
  'greek': 'el-GR',
  'hebrew': 'he-IL',
};

/**
 * Gets the BCP 47 language code for a given language name.
 * @param languageName The full name of the language (e.g., "Japanese").
 * @returns The corresponding language code (e.g., "ja-JP") or a default.
 */
export const getLanguageCode = (languageName: string): string => {
  const lowerCaseLang = languageName.toLowerCase().trim();
  return languageMap[lowerCaseLang] || 'en-US'; // Default to US English if not found
};
