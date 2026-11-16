import React, { useMemo, useRef, useEffect } from 'react';
import { LuSearch, LuArrowUpRight } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { regionalLocations } from '../constants/locationOptions';
import './SearchRecommendations.css';

/**
 * Compile authentic Ethiopian locations from official hierarchy dataset.
 */
const ETHIOPIA_LOCATIONS = [];
if (Array.isArray(regionalLocations)) {
  regionalLocations.forEach((reg) => {
    if (reg.regionEn && reg.regionAm) {
      ETHIOPIA_LOCATIONS.push({
        textEn: reg.regionEn,
        textAm: reg.regionAm,
        category: 'region',
      });
    }
    if (Array.isArray(reg.cities)) {
      reg.cities.forEach((c) => {
        if (c.en && c.am) {
          ETHIOPIA_LOCATIONS.push({
            textEn: `${c.en}, ${reg.regionEn}`,
            textAm: `${c.am}፣ ${reg.regionAm}`,
            category: 'city',
          });
          ETHIOPIA_LOCATIONS.push({
            textEn: c.en,
            textAm: c.am,
            category: 'city',
          });
        }
      });
    }
  });
}

/**
 * Highlights matching prefix or substring with visual emphasis.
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
  onSuggestionsCountChange,
}) {
  const { language, t } = useI18n();
  const listRef = useRef(null);

  // If query is empty, do NOT show any recommendations (no popular searches)
  const trimmed = (query || '').trim().toLowerCase();

  // Compile strictly matching suggestions with tiered relevance indexing
  const suggestions = useMemo(() => {
    if (!trimmed) {
      return [];
    }

    // 1. Live property titles & locations from loaded database listings
    const liveItems = [];
    const seenTexts = new Set();

    if (Array.isArray(properties) && properties.length > 0) {
      properties.forEach((p) => {
        if (!p) return;
        const title = (p.title || '').trim();
        if (title && !seenTexts.has(title.toLowerCase())) {
          seenTexts.add(title.toLowerCase());
          liveItems.push({
            text: title,
            type: 'listing',
          });
        }
        const loc = (p.location || '').trim();
        if (loc && !seenTexts.has(loc.toLowerCase())) {
          seenTexts.add(loc.toLowerCase());
          liveItems.push({
            text: loc,
            type: 'location',
          });
        }
      });
    }

    // 2. Authentic Ethiopian locations localized by active language
    const locationItems = [];
    ETHIOPIA_LOCATIONS.forEach((item) => {
      const localized = language === 'am' ? item.textAm : item.textEn;
      if (localized && !seenTexts.has(localized.toLowerCase())) {
        seenTexts.add(localized.toLowerCase());
        locationItems.push({
          text: localized,
          type: item.category,
        });
      }
    });

    const fullPool = [...liveItems, ...locationItems];

    // Tier 1: Exact prefix matches (starts with trimmed query) -> e.g. "L" -> "Lebu", "Lideta"
    const tier1Prefix = [];
    // Tier 2: Word-boundary prefix matches (any word in string starts with trimmed query)
    const tier2WordPrefix = [];
    // Tier 3: Substring contains matches anywhere else
    const tier3Contains = [];

    const added = new Set();

    for (const item of fullPool) {
      const lower = item.text.toLowerCase();
      if (added.has(lower)) continue;

      if (lower.startsWith(trimmed)) {
        added.add(lower);
        tier1Prefix.push(item);
      } else {
        const words = lower.split(/[\s,፣/\\-]+/);
        if (words.some((w) => w.startsWith(trimmed))) {
          added.add(lower);
          tier2WordPrefix.push(item);
        } else if (lower.includes(trimmed)) {
          added.add(lower);
          tier3Contains.push(item);
        }
      }

      if (tier1Prefix.length + tier2WordPrefix.length >= maxSuggestions * 2) {
        break;
      }
    }

    // Sort tier 1 by length (shorter / more concise matches first)
    tier1Prefix.sort((a, b) => a.text.length - b.text.length);
    tier2WordPrefix.sort((a, b) => a.text.length - b.text.length);

    return [...tier1Prefix, ...tier2WordPrefix, ...tier3Contains].slice(0, maxSuggestions);
  }, [trimmed, properties, language, maxSuggestions]);

  // Inform parent of suggestions length for keyboard navigation
  useEffect(() => {
    if (onSuggestionsCountChange) {
      onSuggestionsCountChange(suggestions.length);
    }
  }, [suggestions.length, onSuggestionsCountChange]);

  // Auto-scroll active item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const selectedEl = listRef.current.querySelector(`.search-rec-item.is-selected`);
      if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // If query is empty, render nothing
  if (!trimmed) {
    return null;
  }

  if (suggestions.length === 0) {
    return (
      <div className={`search-recommendations-box ${variant}`}>
        <div className="search-rec-empty">
          <span>
            {t('Press Enter to search for')} &ldquo;<strong>{query}</strong>&rdquo;
          </span>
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
        <span className="search-rec-header-title">{t('Suggested Searches')}</span>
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
