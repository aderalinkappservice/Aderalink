const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000/api`;

const apiErrorTranslations = {
  "API is running...": "ኤፒአይ (API) እየሰራ ነው...",
  "User not found": "ተጠቃሚው አልተገኘም",
  "Email already in use": "ኢሜይሉ ቀድሞ በስራ ላይ ውሏል",
  "Phone number must be in the format +251XXXXXXXXX": "ስልክ ቁጥር በዚህ ቅርጽ መሆን አለበት፡ +251XXXXXXXXX",
  "Failed to update user": "ተጠቃሚውን ማደስ አልተሳካም",
  "Please fill all required fields": "እባክዎ አስፈላጊ የሆኑትን ሁሉ ይሙሉ",
  "Please add a price": "እባክዎ ዋጋ ያስገቡ",
  "Please add a valid price": "እባክዎ ትክክለኛ ዋጋ ያስገቡ",
  "Invalid map coordinates": "የተሳሳተ የካርታ መጋጠሚያ",
  "Please add your phone number (+251XXXXXXXXX) in profile settings before creating a listing":
    "ዝርዝር ከመፍጠርዎ በፊት እባክዎ በመገለጫ ቅንብሮች ውስጥ ስልክ ቁጥርዎን (+251XXXXXXXXX) ያስገቡ",
  "No image uploaded": "ምንም ምስል አልተጫነም",
  "Property not found": "ንብረቱ አልተገኘም",
  "Not authorized": "ፍቃድ የለዎትም",
  "Not authorized to modify this property": "ይህን ንብረት ለማስተካከል ፍቃድ የለዎትም",
  "Not authorized to delete this property": "ይህን ንብረት ለማጥፋት ፍቃድ የለዎትም",
  "Not authorized, user not found": "ተጠቃሚው አልተገኘም",
  "Property removed": "ንብረቱ ተወግዷል",
  "User already exists": "ተጠቃሚው ቀድሞ አለ",
  "Invalid email or password": "የተሳሳተ ኢሜይል ወይም የይለፍ ቃል",
  "Not authorized, token failed": "ፍቃድ የለም፣ ቶከኑ አልሰራም",
  "Not authorized, no token": "ፍቃድ የለም፣ ቶከን አልተገኘም",
  "Please provide name, email, and password": "እባክዎ ስም፣ ኢሜይል እና የይለፍ ቃል ያስገቡ",
  "Password must be at least 6 characters long": "የይለፍ ቃል ቢያንስ 6 ፊደላት/ቁጥሮች መሆን አለበት",
};

async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const language = localStorage.getItem('lang') === 'am' ? 'am' : 'en';
  headers.set('x-lang', language);

  const adminToken = localStorage.getItem('adminToken');
  const userToken = localStorage.getItem('token');
  const token = path.startsWith('/admin') ? (adminToken || userToken) : (userToken || adminToken);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (path.startsWith('/admin')) {
      window.dispatchEvent(new Event('admin:expired'));
    } else {
      window.dispatchEvent(new Event('auth:expired'));
    }
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || "Request failed";
    if (language === 'am') {
      throw new Error(apiErrorTranslations[message] || (message === 'Request failed' ? 'ጥያቄው አልተሳካም' : message));
    }
    throw new Error(message);
  }

  return data;
}

export { API_BASE_URL, apiFetch };
