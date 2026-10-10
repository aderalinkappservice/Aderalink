import { createContext, useContext, useMemo, useState } from 'react';

const LanguageContext = createContext({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

const amharic = {
  'Home Renting App': 'የቤት ኪራይ መተግበሪያ',
  Home: 'ዋና ገጽ',
  Contact: 'ግንኙነት',
  Login: 'ግባ',
  'My Properties': 'የእኔ ንብረቶች',
  'Edit Profile': 'መገለጫን አድስ',
  Logout: 'ውጣ',
  Settings: 'ቅንብሮች',
  'Create Listing': 'አዲስ ዝርዝር ፍጠር',
  'Back to My Properties': 'ወደ እኔ ንብረቶች ተመለስ',
  'Listing Details': 'የዝርዝር መረጃዎች',
  'View Details': 'ዝርዝር ተመልከት',
  'Save Changes': 'ለውጦችን አስቀምጥ',
  Remove: 'አስወግድ',
  'Upload Photo': 'ፎቶ ጫን',
  'Remove image': 'ምስሉን አስወግድ',
  Available: 'ይገኛል',
  Unavailable: 'አይገኝም',
  Cancel: 'ሰርዝ',
  Save: 'አስቀምጥ',
  'Use Current Location': 'አሁን ያለሁበትን ቦታ ተጠቀም',
  'Locating...': 'ቦታ በመፈለግ ላይ...',
  'Pick Location on Map': 'በካርታው ላይ ቦታ ምረጥ',
  'Edit Map Location': 'የካርታ ቦታን አድስ',
  'Select Property Location': 'የንብረቱን ቦታ ምረጥ',
  'Map Preview': 'የካርታ ቅድመ-እይታ',
  'No coordinates available for this listing.': 'ለዚህ ዝርዝር የሚገኝ መጋጠሚያ የለም።',
  'Click the map to drop the pin.': 'ምልክቱን ለማስቀመጥ ካርታውን ይጫኑ።',
  'Search for a place or address': 'ቦታ ወይም አድራሻ ፈልግ',
  'Searching...': 'በመፈለግ ላይ...',
  Search: 'ፈልግ',
  'No results found. Try a different name.': 'ምንም ውጤት አልተገኘም። ሌላ ስም ይሞክሩ።',
  'Drag & drop an image here, or click to browse.': 'ምስሉን እዚህ ይጎትቱ፣ ወይም ለመምረጥ ይጫኑ።',
  'PNG, JPG up to 5MB': 'PNG፣ JPG እስከ 5 ሜጋ ባይት',
  Uploaded: 'ተጭኗል',
  'Uploading...': 'በመጫን ላይ...',
  'No photo': 'ፎቶ የለም',
  'No image': 'ምስል የለም',
  Profile: 'መገለጫ',
  'Profile Settings': 'የመገለጫ ቅንብሮች',
  'Update your profile details and profile photo.': 'የመገለጫ መረጃዎን እና ፎቶዎን ያድሱ።',
  'Please log in to edit your profile settings.': 'የመገለጫ ቅንብሮችን ለማስተካከል እባክዎ ይግቡ።',
  'Please select an image file.': 'እባክዎ የምስል ፋይል ይምረጡ።',
  'Phone number must be 9 digits.': 'ስልክ ቁጥር 9 አሃዝ መሆን አለበት።',
  'Profile settings saved.': 'የመገለጫ ቅንብሮች ተቀምጠዋል።',
  'Add your phone number': 'ስልክ ቁጥርዎን ያስገቡ',
  'Please add your phone number in profile settings before creating a listing.': 'ዝርዝር ከመፍጠርዎ በፊት እባክዎ በቅንብሮች ውስጥ ስልክ ቁጥርዎን ያስገቡ።',
  'Go to Settings': 'ወደ ቅንብሮች ሂድ',
  'Full Name': 'ሙሉ ስም',
  Email: 'ኢሜይል',
  Password: 'የይለፍ ቃል',
  Phone: 'ስልክ',
  '9-digit number': 'የ9 አሃዝ ቁጥር',
  Title: 'ርዕስ',
  Location: 'ቦታ',
  Description: 'መግለጫ',
  'Monthly Price': 'የወር ኪራይ',
  'Property Image (optional)': 'የንብረት ምስል (አማራጭ)',
  'City or neighborhood': 'ከተማ ወይም ሰፈር',
  'Min Price': 'ዝቅተኛ ዋጋ',
  'Max Price': 'ከፍተኛ ዋጋ',
  Availability: 'መገኘት',
  Any: 'ማንኛውም',
  Clear: 'አጽዳ',
  'Start Searching': 'መፈለግ ጀምር',
  'View Listings': 'ዝርዝሮችን ተመልከት',
  'Sign In': 'ግባ',
  'Create Account': 'አካውንት ፍጠር',
  'Create an account': 'አካውንት ይፍጠሩ',
  'Sign in': 'ይግቡ',
  'Already have an account?': 'ቀድሞ አካውንት አለዎት?',
  'New here?': 'አዲስ ነዎት?',
  'Save Property': 'ንብረቱን አስቀምጥ',
  'Edit Listing': 'ዝርዝሩን አድስ',
  'Close Editor': 'ማስተካከያውን ዝጋ',
  Delete: 'ሰርዝ',
  'Deleting...': 'በመሰረዝ ላይ...',
  'Saving...': 'በመቀመጥ ላይ...',
  'Registration successful!': 'ምዝገባ ተሳክቷል!',
  'Already have an account? Sign in': 'ቀድሞ አካውንት አለዎት? ይግቡ',
  'New here? Create an account': 'አዲስ ነዎት? አካውንት ይፍጠሩ',
  'Request failed': 'ጥያቄው አልተሳካም',
  'Loading property...': 'ንብረቱ በመጫን ላይ...',
  'Property not found.': 'ንብረቱ አልተገኘም።',
  'Back to listings': 'ወደ ዝርዝሮች ተመለስ',
  'No listings yet.': 'እስካሁን ምንም ዝርዝር የለም።',
  'No properties found.': 'ምንም ንብረት አልተገኘም።',
  'Please fill all required fields': 'እባክዎ አስፈላጊዎቹን ቦታዎች በሙሉ ይሙሉ',
  'Please add a price.': 'እባክዎ ዋጋ ያስገቡ።',
  'Please add a valid price.': 'እባክዎ ትክክለኛ ዋጋ ያስገቡ።',
  'Image upload failed. Please try again.': 'ምስል መጫን አልተሳካም። እባክዎ እንደገና ይሞክሩ።',
  'Please wait for the image upload to finish.': 'እባክዎ ምስሉ ተጭኖ እስኪያልቅ ይጠብቁ።',
  'Delete this property? This action cannot be undone.': 'ይህን ንብረት ይሰርዙ? ይህ ድርጊት ሊመለስ አይችልም።',
  'Unable to access your location. Please allow location access.': 'ቦታዎን ማግኘት አልተቻለም። እባክዎ የቦታ ፍቃድ ይስጡ።',
  'Geolocation is not supported by your browser.': 'የእርስዎ መቃኛ (browser) የቦታ አገልግሎትን አይደግፍም።',
  'We are here to help': 'እኛ እርስዎን ለመርዳት ዝግጁ ነን',
  'Reach out for listing support, viewing schedules, or tenant questions. We respond within one business day.': 'ስለ ዝርዝር ድጋፍ፣ የመጎብኛ ጊዜ ወይም የተከራይ ጥያቄዎች ያግኙን። በአንድ የስራ ቀን ውስጥ ምላሽ እንሰጣለን።',
  'Call us': 'ይደውሉልን',
  Visit: 'ይጎብኙ',
  Developer: 'አልሚ',
  'For technical issues and feedback': 'ለቴክኒካዊ ችግሮች እና አስተያየቶች',
  'Prefer a quick message?': 'አጭር መልእክት ይመርጣሉ?',
  'Share your request and our team will connect with you shortly.': 'ጥያቄዎን ያጋሩ፤ ቡድናችን በፍጥነት ያገኝዎታል።',
  'Email support': 'የኢሜይል ድጋፍ',
  'Mon - Sat, 8:00 AM - 6:00 PM': 'ከሰኞ - ቅዳሜ፣ ከጠዋቱ 2፡00 - ከሰዓት 12፡00',
  'We reply within 24 hours': 'በ24 ሰዓት ውስጥ ምላሽ እንሰጣለን',
  'Appointments available': 'ቀጠሮዎች ይገኛሉ',
  'Verified listings, transparent pricing, and a team ready to help you move with confidence.': 'የተረጋገጡ ዝርዝሮች፣ ግልጽ ዋጋዎች፣ እና በልበ ሙሉነት እንዲንቀሳቀሱ ለመርዳት ዝግጁ የሆነ ቡድን።',
  Explore: 'ያስሱ',
  Listings: 'ዝርዝሮች',
  '© 2026 Home Renting App. All rights reserved.': '© 2026 የቤት ኪራይ መተግበሪያ። መብቱ በህግ የተጠበቀ ነው።',
  'Curated listings': 'የተመረጡ ዝርዝሮች',
  'Transparent pricing': 'ግልጽ ዋጋ',
  'Instant contact': 'ፈጣን ግንኙነት',
  'Featured Today': 'ዛሬ የተመረጡ',
  'Add your first property to highlight it here.': 'እዚህ እንዲታይ የመጀመሪያ ንብረትዎን ያክሉ።',
  'No listings yet': 'እስካሁን ምንም ዝርዝር የለም',
  'Available Properties': 'የሚገኙ ንብረቶች',
  'Find your next home': 'ቀጣዩን ቤትዎን ያግኙ',
  'Rent smarter with verified listings.': 'በተረጋገጡ ዝርዝሮች በጥበብ ይከራዩ።',
  'Browse handpicked properties, compare prices, and secure your next place in minutes.': 'የተመረጡ ንብረቶችን ያስሱ፣ ዋጋዎችን ያወዳድሩ፣ በጥቂት ደቂቃዎች ውስጥ ቀጣዩን ቦታ ያረጋግጡ።',
  'Close without saving map changes?': 'የካርታ ለውጦችን ሳያስቀምጡ ይዝጉ?',
  'Map Location': 'የካርታ ቦታ',
  'Select Location': 'ቦታ ይምረጡ',
  'Your Listings': 'የእርስዎ ዝርዝሮች',
  'Search failed. Try again.': 'ፍለጋው አልተሳካም። እንደገና ይሞክሩ።',
  'Search failed.': 'ፍለጋው አልተሳካም።',
  Latitude: 'ኬክሮስ',
  Longitude: 'ኬንትሮስ',
  Dialog: 'መስኮት',
  Close: 'ዝጋ',
  Register: 'ይመዝገቡ',
  Status: 'ሁኔታ',
  'Listed by': 'የዝርዝሩ ባለቤት',
  'Switch to light mode': 'ወደ ብርሃን ገጽታ ቀይር',
  'Switch to dark mode': 'ወደ ጨለማ ገጽታ ቀይር',
  'Toggle navigation': 'መምሪያን አሳይ/ደብቅ',
  English: 'እንግሊዝኛ',
  Amharic: 'አማርኛ',
  'Search & Filters': 'ፍለጋ እና ማጣሪያዎች',
  'Where to?': 'የት ይፈልጋሉ?',
  'Any price • Any type': 'ማንኛውም ዋጋ • ማንኛውም አይነት',
  Filters: 'ማጣሪያዎች',
  'Search location or price': 'ቦታ ወይም ዋጋ ፈልግ',
  'Show Properties': 'ንብረቶችን አሳይ',
  'Clear Filters': 'ማጣሪያዎችን አጽዳ',
  'Open search filters': 'የፍለጋ ማጣሪያዎችን ክፈት',
  'Sign In Required': 'መግባት ያስፈልጋል',
  'You must sign in to view details': 'የንብረቱን ዝርዝር መረጃ ለማየት እባክዎ መጀመሪያ ይግቡ',
  'Show password': 'የይለፍ ቃል አሳይ',
  'Hide password': 'የይለፍ ቃል ደብቅ',
};

const dictionaries = {
  en: {},
  am: amharic,
};

function readStoredLanguage() {
  const stored = localStorage.getItem('lang');
  return stored === 'am' ? 'am' : 'en';
}

function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage);

  const setLanguage = (nextLanguage) => {
    const normalized = nextLanguage === 'am' ? 'am' : 'en';
    setLanguageState(normalized);
    localStorage.setItem('lang', normalized);
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: (key) => dictionaries[language]?.[key] || key,
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

function useI18n() {
  return useContext(LanguageContext);
}

export { LanguageProvider, useI18n };
