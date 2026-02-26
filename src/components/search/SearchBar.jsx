import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loadWeatherForCity } from '../../features/weather/weatherSlice';
import { addFavorite } from '../../features/favorites/favoritesSlice';
import { searchCities } from '../../features/weather/weatherAPI';
import { useDebounce } from '../../hooks/useDebounce';
import { Button } from '../ui/Button';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const dispatch = useDispatch();
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setSearchError(null);
    searchCities(debouncedQuery)
      .then((results) => {
        setSuggestions(results || []);
        setSearchError(null);
      })
      .catch((err) => {
        setSuggestions([]);
        setSearchError(err.message || 'Search failed');
      })
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    const cityName = item.name;
    dispatch(loadWeatherForCity(cityName));
    setQuery('');
    setSuggestions([]);
    setOpen(false);
  };

  const handleAddToDashboard = (e, item) => {
    e.stopPropagation();
    dispatch(loadWeatherForCity(item.name));
    dispatch(addFavorite(item.name));
    setQuery('');
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div className="relative w-full max-w-md min-w-0" ref={wrapperRef}>
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSearchError(null);
            setOpen(true);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search city..."
          className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 sm:px-4 py-2.5 text-base text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-autocomplete="list"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="search-suggestions"
          id="search-input"
        />
        {loading && (
          <span className="absolute right-12 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden>
            ⟳
          </span>
        )}
      </div>

      {open && (suggestions.length > 0 || loading || searchError) && (
        <ul
          id="search-suggestions"
          className="absolute z-10 mt-1 w-full left-0 right-0 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-lg max-h-[min(60vh,280px)] overflow-auto"
          role="listbox"
        >
          {searchError ? (
            <li className="px-4 py-3 text-sm text-red-600 dark:text-red-400 border-b border-gray-100 dark:border-gray-700">
              {searchError}
            </li>
          ) : loading && suggestions.length === 0 ? (
            <li className="px-4 py-3 text-sm text-gray-500">Searching...</li>
          ) : (
            suggestions.map((item) => (
              <li
                key={`${item.name}-${item.lat}-${item.lon}`}
                role="option"
                className="flex items-center justify-between gap-2 px-3 sm:px-4 py-3 min-h-[44px] hover:bg-gray-100 dark:hover:bg-gray-700 active:bg-gray-200 dark:active:bg-gray-600 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-0 touch-manipulation"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(item)}
              >
                <span className="text-gray-900 dark:text-white text-sm sm:text-base truncate flex-1 min-w-0">{item.label}</span>
                <Button
                  variant="ghost"
                  type="button"
                  className="text-xs shrink-0"
                  onClick={(e) => handleAddToDashboard(e, item)}
                >
                  Add
                </Button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
