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
  if (lang === 'en' && locationTranslations[loc]) {
    return locationTranslations[loc];
  }
  return loc;
};

export default locationOptions;
