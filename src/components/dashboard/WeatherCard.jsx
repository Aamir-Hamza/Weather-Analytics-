import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectUnit } from '../../features/settings/settingsSlice';
import { selectIsFavorite, toggleFavorite } from '../../features/favorites/favoritesSlice';
import { formatTemp } from '../../utils/temp';
import { formatLastUpdated } from '../../utils/date';
import { getWeatherIconUrl } from '../../utils/weatherIcons';

export const WeatherCard = React.memo(function WeatherCard({ data }) {
  const dispatch = useDispatch();
  const unit = useSelector(selectUnit);
  const isFavorite = useSelector((state) => selectIsFavorite(state, data?.current?.name));
  const current = data?.current;
  const fetchedAt = data?.fetchedAt;

  if (!current) return null;

  const cityName = current.name;
  const temp = current.main?.temp;
  const feelsLike = current.main?.feels_like;
  const humidity = current.main?.humidity;
  const windSpeed = current.wind?.speed ?? 0;
  const icon = current.weather?.[0]?.icon;

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleFavorite(cityName));
  };

  return (
    <Link
      to={`/city/${encodeURIComponent(cityName)}`}
      className="block glass-card p-4 sm:p-6 transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-2xl touch-manipulation"
    >
      <div className="flex justify-between items-start gap-2 mb-3 sm:mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate min-w-0">
          {cityName}
        </h2>
        <button
          type="button"
          onClick={handleToggleFavorite}
          className="flex-shrink-0 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 active:bg-black/10 transition-colors -m-2"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span className="text-xl">{isFavorite ? '⭐' : '☆'}</span>
        </button>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
        <img
          src={getWeatherIconUrl(icon)}
          alt=""
          className="h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0"
        />
        <div className="min-w-0">
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {formatTemp(temp, unit)}
          </p>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Feels like {formatTemp(feelsLike, unit)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span>Humidity: {humidity}%</span>
        <span>Wind: {windSpeed} m/s</span>
      </div>

      <p className="mt-1.5 sm:mt-2 text-xs text-gray-500 dark:text-gray-500">
        Updated {formatLastUpdated(fetchedAt)}
      </p>
      <p className="mt-2 sm:mt-3 text-xs sm:text-sm font-medium text-indigo-600 dark:text-indigo-400">
        View details &amp; charts →
      </p>
    </Link>
  );
});
