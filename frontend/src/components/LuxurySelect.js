import { useState, useEffect, useRef, useMemo } from 'react';
import { LuChevronDown, LuCheck, LuSearch, LuX } from 'react-icons/lu';
import './LuxurySelect.css';

export default function LuxurySelect({
  id,
  value = '',
  onChange,
  options = [],
  placeholder = '-- Select --',
  disabled = false,
  className = '',
  enableSearch,
  searchPlaceholder = 'Search...',
  noResultsText = 'No matches found',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const listRef = useRef(null);
  const searchInputRef = useRef(null);
  const triggerRef = useRef(null);

  // Auto-enable search if there are 7+ options, unless explicitly set
  const showSearch =
    enableSearch !== undefined ? enableSearch : options.filter((o) => o.value).length >= 7;

  // Find currently selected option
  const selectedOption = useMemo(() => {
    return options.find((opt) => String(opt.value) === String(value));
  }, [options, value]);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const term = searchTerm.trim().toLowerCase();
    return options.filter((opt) => {
      // Always allow reset/empty option to stay or filter it
      const labelMatch = opt.label && opt.label.toLowerCase().includes(term);
      const subMatch = opt.subLabel && opt.subLabel.toLowerCase().includes(term);
      const searchTermsMatch =
        opt.searchTerms && opt.searchTerms.toLowerCase().includes(term);
      return labelMatch || subMatch || searchTermsMatch;
    });
  }, [options, searchTerm]);

  // Handle open / close positioning
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // If less than 260px below and more room above, flip upward
      if (spaceBelow < 260 && spaceAbove > spaceBelow) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }

      // Auto-focus search input if present
      if (showSearch) {
        setTimeout(() => {
          if (searchInputRef.current) {
            searchInputRef.current.focus();
          }
        }, 30);
      }

      // Reset highlighted index
      const curIdx = filteredOptions.findIndex(
        (o) => String(o.value) === String(value)
      );
      setHighlightedIndex(curIdx >= 0 ? curIdx : 0);
    } else {
      setSearchTerm('');
      setHighlightedIndex(-1);
    }
  }, [isOpen, showSearch, filteredOptions, value]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape & keyboard navigation
  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        const targetOpt = filteredOptions[highlightedIndex];
        if (!targetOpt.disabled) {
          handleSelect(targetOpt.value);
        }
      }
    }
  };

  // Scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0) {
      const items = listRef.current.querySelectorAll('.lux-select-option');
      const targetItem = items[highlightedIndex];
      if (targetItem) {
        targetItem.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (optionValue) => {
    if (onChange) {
      onChange({ target: { value: optionValue } });
    }
    setIsOpen(false);
    setSearchTerm('');
    triggerRef.current?.focus();
  };

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      className={`lux-select-container ${className} ${disabled ? 'disabled' : ''} ${
        isOpen ? 'is-open' : ''
      }`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={`lux-select-trigger ${!selectedOption?.value ? 'is-placeholder' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="lux-select-label">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <LuChevronDown
          className={`lux-select-chevron ${isOpen ? 'rotated' : ''}`}
          size={16}
        />
      </button>

      {isOpen && (
        <div
          className={`lux-select-popover ${openUpward ? 'open-upward' : 'open-downward'}`}
          role="listbox"
        >
          {showSearch && (
            <div className="lux-select-search-wrap">
              <div className="lux-select-search-inner">
                <LuSearch className="lux-select-search-icon" size={14} />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="lux-select-search-input"
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="lux-select-search-clear"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchTerm('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                  >
                    <LuX size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          <div ref={listRef} className="lux-select-list">
            {filteredOptions.length === 0 ? (
              <div className="lux-select-empty">{noResultsText}</div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isHighlighted = idx === highlightedIndex;

                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    className={`lux-select-option ${isSelected ? 'is-selected' : ''} ${
                      isHighlighted ? 'is-highlighted' : ''
                    } ${opt.disabled ? 'is-disabled' : ''} ${
                      !opt.value ? 'is-default-opt' : ''
                    }`}
                    onClick={() => !opt.disabled && handleSelect(opt.value)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                  >
                    <div className="lux-option-text-group">
                      <span className="lux-option-label">{opt.label}</span>
                      {opt.subLabel && (
                        <span className="lux-option-sublabel">{opt.subLabel}</span>
                      )}
                    </div>
                    {isSelected && opt.value !== '' && (
                      <LuCheck className="lux-option-check" size={15} />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
