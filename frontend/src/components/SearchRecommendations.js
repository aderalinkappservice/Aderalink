import React, { useMemo, useRef } from 'react';
import { LuSearch, LuArrowUpRight } from 'react-icons/lu';
import { useI18n } from '../i18n';
import './SearchRecommendations.css';

/**
 * Curated list of popular Ethiopian destinations, categories, and realistic search phrases
 * in both English and Amharic.
 */
const BASE_RECOMMENDATIONS = [
  // Top Ethiopian Hubs & Neighborhoods
  { textEn: 'Bole, Addis Ababa', textAm: 'ቦሌ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Bole Bulbula, Addis Ababa', textAm: 'ቦሌ ቡልቡላ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Bole Atlas, Addis Ababa', textAm: 'ቦሌ አትላስ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Bole Medhanialem, Addis Ababa', textAm: 'ቦሌ መድኃኔዓለም፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Kazanchis, Addis Ababa', textAm: 'ካዛንቺስ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'CMC, Addis Ababa', textAm: 'ሲኤምሲ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Ayat, Addis Ababa', textAm: 'አያት፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Sarbet, Addis Ababa', textAm: 'ሳርቤት፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Old Airport, Addis Ababa', textAm: 'ኦልድ ኤርፖርት፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Megenagna, Addis Ababa', textAm: 'መገናኛ፣ አዲስ አበባ', category: 'location' },
  { textEn: '22 Mazoriya, Addis Ababa', textAm: '22 ማዞሪያ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Piassa, Addis Ababa', textAm: 'ፒያሳ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Lebu, Addis Ababa', textAm: 'ሌቡ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Lideta, Addis Ababa', textAm: 'ልደታ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Jemo, Addis Ababa', textAm: 'ጀሞ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Gerji, Addis Ababa', textAm: 'ገርጂ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Summit, Addis Ababa', textAm: 'ሰሚት፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Gotera, Addis Ababa', textAm: 'ጎተራ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Kera, Addis Ababa', textAm: 'ቄራ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Mexico, Addis Ababa', textAm: 'ሜክሲኮ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Gullele, Addis Ababa', textAm: 'ጉለሌ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Akaki Kality, Addis Ababa', textAm: 'አቃቂ ቃሊቲ፣ አዲስ አበባ', category: 'location' },
  { textEn: 'Hawassa, Sidama', textAm: 'ሐዋሳ፣ ሲዳማ', category: 'location' },
  { textEn: 'Hawassa Lake area, Sidama', textAm: 'ሐዋሳ ሐይቅ ዳርቻ፣ ሲዳማ', category: 'location' },
  { textEn: 'Adama, Oromia', textAm: 'አዳማ፣ ኦሮሚያ', category: 'location' },
  { textEn: 'Bahir Dar, Amhara', textAm: 'ባህር ዳር፣ አማራ', category: 'location' },
  { textEn: 'Dire Dawa Administration', textAm: 'ድሬዳዋ አስተዳደር', category: 'location' },
  { textEn: 'Mekelle, Tigray', textAm: 'መቐለ፣ ትግራይ', category: 'location' },
  { textEn: 'Hawelti, Mekelle', textAm: 'ሀወልቲ፣ መቐለ', category: 'location' },
  { textEn: 'Bishoftu, Oromia', textAm: 'ቢሾፍቱ፣ ኦሮሚያ', category: 'location' },
  { textEn: 'Gondar, Amhara', textAm: 'ጎንደር፣ አማራ', category: 'location' },
  { textEn: 'Arba Minch, South Ethiopia', textAm: 'አርባ ምንጭ፣ ደቡብ ኢትዮጵያ', category: 'location' },
  { textEn: 'Jimma, Oromia', textAm: 'ጅማ፣ ኦሮሚያ', category: 'location' },
  { textEn: 'Shashemene, Oromia', textAm: 'ሻሸመኔ፣ ኦሮሚያ', category: 'location' },

  // Property Types & Popular Search Queries
  { textEn: 'Apartment in Bole', textAm: 'አፓርታማ ቦሌ', category: 'popular' },
  { textEn: 'Furnished Studio in Kazanchis', textAm: 'ስቱዲዮ ካዛንቺስ', category: 'popular' },
  { textEn: 'Luxury Villa in CMC', textAm: 'ዘመናዊ ቪላ ሲኤምሲ', category: 'popular' },
  { textEn: 'Condominium in Ayat', textAm: 'ኮንዶሚኒየም አያት', category: 'popular' },
  { textEn: 'Villa in Old Airport', textAm: 'ቪላ ኦልድ ኤርፖርት', category: 'popular' },
  { textEn: 'Warehouse in Akaki', textAm: 'መጋዘን አቃቂ', category: 'popular' },
  { textEn: 'Commercial Office in Bole', textAm: 'የቢሮ ቦታ ቦሌ', category: 'popular' },
  { textEn: 'Toyota Vitz for rent', textAm: 'ቶዮታ ቪትዝ ኪራይ', category: 'popular' },
  { textEn: 'Commercial Shop in Piassa', textAm: 'የንግድ ሱቅ ፒያሳ', category: 'popular' },
  { textEn: 'Family House in Hawassa', textAm: 'መኖሪያ ቤት ሐዋሳ', category: 'popular' },
  { textEn: 'Lake View Villa in Bishoftu', textAm: 'ቪላ ቢሾፍቱ ሐይቅ', category: 'popular' },
  { textEn: 'Apartment in Bahir Dar', textAm: 'አፓርታማ ባህር ዳር', category: 'popular' },
  { textEn: 'Storage Depot in Gelan', textAm: 'የእቃ ዴፖ ገላን', category: 'popular' },
  { textEn: 'G+2 Villa in Summit', textAm: 'ቪላ ሰሚት', category: 'popular' },
  { textEn: 'Studio Apartment in Sarbet', textAm: 'ስቱዲዮ አፓርታማ ሳርቤት', category: 'popular' },
  { textEn: 'Land for rent', textAm: 'ባዶ መሬት ወይም ቦታ', category: 'popular' },
  { textEn: 'Minibus for rent in Adama', textAm: 'ሚኒባስ አዳማ', category: 'popular' },
  { textEn: 'Single Bedroom in Megenagna', textAm: 'አንድ መኝታ ቤት መገናኛ', category: 'popular' },
];

/**
 * Highlights matching substring with distinct visual emphasis.
 */
function HighlightedText({ text, query }) {
  if (!query || !query.trim()) {
    return <span>{text}</span>;
  }

  const q = query.trim().toLowerCase();
  const lowerText = text.toLowerCase();
  const matchIndex = lowerText.indexOf(q);

  if (matchIndex === -1) {
    return <span>{text}</span>;
  }

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + q.length);
  const after = text.slice(matchIndex + q.length);

  return (
    <span className="search-rec-label">
      {before}
      <span className="search-rec-highlight">{match}</span>
      {after}
    </span>
  );
}

export default function SearchRecommendations({
  query = '',
  onSelect,
  onClose,
  properties = [],
  variant = 'mobile-sheet', // 'mobile-sheet' | 'desktop-dropdown'
  maxSuggestions = 8,
  selectedIndex = -1,
}) {
  const { language, t } = useI18n();
  const listRef = useRef(null);

  // Compile combined suggestion pool including live property titles from database
  const suggestions = useMemo(() => {
    const trimmed = (query || '').trim().toLowerCase();

    // 1. Dynamic titles & locations from loaded listings
    const liveItems = [];
    const seenTitles = new Set();

    if (Array.isArray(properties) && properties.length > 0) {
      properties.forEach((p) => {
        if (!p) return;
        const title = (p.title || '').trim();
        if (title && !seenTitles.has(title.toLowerCase())) {
          seenTitles.add(title.toLowerCase());
          liveItems.push({
            text: title,
            type: 'listing',
            property: p,
          });
        }
      });
    }

    // 2. Base curated items translated by active language
    const baseItems = BASE_RECOMMENDATIONS.map((item) => {
      const localized = language === 'am' ? item.textAm : item.textEn;
      return {
        text: localized,
        type: item.category,
      };
    });

    const fullPool = [...liveItems, ...baseItems];

    // If query is empty, surface popular trending suggestions
    if (!trimmed) {
      return baseItems
        .filter((i) => i.type === 'popular' || i.type === 'location')
        .slice(0, maxSuggestions);
    }

    // Filter by matching prefix or substring
    const startsWithMatches = [];
    const containsMatches = [];
    const addedTexts = new Set();

    for (const item of fullPool) {
      const lower = item.text.toLowerCase();
      if (addedTexts.has(lower)) continue;

      if (lower.startsWith(trimmed)) {
        addedTexts.add(lower);
        startsWithMatches.push(item);
      } else if (lower.includes(trimmed)) {
        addedTexts.add(lower);
        containsMatches.push(item);
      }

      if (startsWithMatches.length + containsMatches.length >= maxSuggestions * 2) {
        break;
      }
    }

    return [...startsWithMatches, ...containsMatches].slice(0, maxSuggestions);
  }, [query, properties, language, maxSuggestions]);

  if (suggestions.length === 0) {
    if (!query.trim()) return null;
    return (
      <div className={`search-recommendations-box ${variant}`}>
        <div className="search-rec-empty">
          <span>{t('Press Enter to search for')} &ldquo;<strong>{query}</strong>&rdquo;</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className={`search-recommendations-box ${variant}`}
      role="listbox"
      aria-label={t('Search suggestions')}
    >
      <div className="search-rec-header">
        <span className="search-rec-header-title">
          {query.trim() ? t('Suggested Searches') : t('Popular Searches')}
        </span>
      </div>

      <div className="search-rec-list">
        {suggestions.map((item, index) => {
          const isSelected = selectedIndex === index;
          return (
            <button
              key={`${item.text}-${index}`}
              type="button"
              className={`search-rec-item ${isSelected ? 'is-selected' : ''}`}
              onMouseDown={(e) => {
                // Prevent input blur before click registers
                e.preventDefault();
              }}
              onClick={() => {
                if (onSelect) onSelect(item.text);
              }}
              role="option"
              aria-selected={isSelected}
            >
              <div className="search-rec-icon-wrap">
                <LuSearch size={16} className="search-rec-icon" />
              </div>

              <div className="search-rec-content">
                <HighlightedText text={item.text} query={query} />
              </div>

              <div className="search-rec-action-icon">
                <LuArrowUpRight size={16} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
