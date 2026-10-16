const locationOptions = [
  'ጻምባ ጻላ',
  'ሳዝጋ',
  'ያላ',
  'ቦትሬ',
  'ቁፄ',
  'ቄራ',
  'መገናኛ',
  'ዚርቆ',
  'ቦላ',
  'ኩስቲ',
  'ጻላ',
  'ጉራዴ',
  'ሱካ',
  'ቱርጋ',
];

export const locationTranslations = {
  'ጻምባ ጻላ': 'Tsamba Tsala',
  'ሳዝጋ': 'Sazga',
  'ያላ': 'Yala',
  'ቦትሬ': 'Botre',
  'ቁፄ': 'Kutse',
  'ቄራ': 'Kera',
  'መገናኛ': 'Megenagna',
  'ዚርቆ': 'Zirko',
  'ቦላ': 'Bola',
  'ኩስቲ': 'Kusti',
  'ጻላ': 'Tsala',
  'ጉራዴ': 'Gurade',
  'ሱካ': 'Suka',
  'ቱርጋ': 'Turga',
};

export const getLocationLabel = (loc, lang = 'am') => {
  if (!loc) return '';
  const trimmed = String(loc).trim();

  // If language is English, return English translation if available
  if (lang === 'en') {
    if (locationTranslations[trimmed]) {
      return locationTranslations[trimmed];
    }
    return trimmed;
  }

  // If language is Amharic, convert from English if stored in English
  const reverseEntry = Object.entries(locationTranslations).find(
    ([, en]) => en.toLowerCase() === trimmed.toLowerCase()
  );
  if (reverseEntry) {
    return reverseEntry[0];
  }

  return trimmed;
};

export default locationOptions;
