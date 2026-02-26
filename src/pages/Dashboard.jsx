import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadWeatherForCity } from '../features/weather/weatherSlice';
import {
  selectAllCitiesData,
  selectWeatherLoading,
  selectWeatherLoadingCity,
  selectWeatherError,
  selectWeatherErrorStatus,
  clearError,
} from '../features/weather/weatherSlice';
import { selectFavorites } from '../features/favorites/favoritesSlice';
import { selectAutoRefresh, selectRefreshInterval } from '../features/settings/settingsSlice';
import { WeatherCard } from '../components/dashboard/WeatherCard';
import { DashboardChartsPreview } from '../components/dashboard/DashboardChartsPreview';
import { WeatherCardSkeleton } from '../components/ui/Skeleton';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { SearchBar } from '../components/search/SearchBar';
import { isWeatherApiConfigured, isPlaceholderKey } from '../features/weather/weatherAPI';

export function Dashboard() {
  const dispatch = useDispatch();
  const allData = useSelector(selectAllCitiesData);
  const loading = useSelector(selectWeatherLoading);
  const loadingCity = useSelector(selectWeatherLoadingCity);
  const error = useSelector(selectWeatherError);
  const errorStatus = useSelector(selectWeatherErrorStatus);
  const favorites = useSelector(selectFavorites);
  const autoRefresh = useSelector(selectAutoRefresh);
  const refreshInterval = useSelector(selectRefreshInterval);

  const orderedCities = useMemo(() => {
    const withCity = allData.map((entry) => ({
      ...entry,
      cityName: entry?.current?.name,
    })).filter(Boolean);
    const favSet = new Set(favorites.map((f) => f.toLowerCase()));
    const pinned = withCity.filter((c) => favSet.has((c.cityName || '').toLowerCase()));
    const rest = withCity.filter((c) => !favSet.has((c.cityName || '').toLowerCase()));
    return [...pinned, ...rest];
  }, [allData, favorites]);

  // Load favorites on mount (and when favorites list changes) so dashboard shows them
  useEffect(() => {
    favorites.forEach((city) => {
      dispatch(loadWeatherForCity(city));
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- run once on mount for initial favorites

  useEffect(() => {
    if (!autoRefresh || orderedCities.length === 0) return;
    const interval = refreshInterval * 1000;
    const id = setInterval(() => {
      orderedCities.forEach(({ cityName }) => {
        if (cityName) dispatch(loadWeatherForCity(cityName));
      });
    }, interval);
    return () => clearInterval(id);
  }, [autoRefresh, refreshInterval, orderedCities, dispatch]);

  const isLoadingAny = loading && loadingCity;
  const loadingNewCity =
    loading &&
    loadingCity &&
    !orderedCities.some(
      (c) => (c.cityName || '').toLowerCase() === (loadingCity || '').toLowerCase()
    );
  const skeletonCount =
    isLoadingAny && orderedCities.length === 0 ? 4 : loadingNewCity ? 1 : 0;

  return (
    <div className="max-w-7xl mx-auto w-full min-w-0 space-y-4 sm:space-y-6">
      {!isWeatherApiConfigured() && (
        <div
          className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3 sm:px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200 break-words"
          role="alert"
        >
          {isPlaceholderKey() ? (
            <>
              <strong>Replace the placeholder key.</strong> Your <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">.env</code> still has <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key_here</code>. Get a free key at{' '}
              <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer" className="underline font-medium">openweathermap.org/api</a>, put it in <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">.env</code> (e.g. <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_OPENWEATHER_API_KEY=your_actual_key</code>), then restart the dev server.
            </>
          ) : (
            <>
              <strong>API key required.</strong> Add <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_OPENWEATHER_API_KEY</code> to your <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">.env</code> file. Get a free key at{' '}
              <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer" className="underline font-medium">openweathermap.org/api</a>, then restart the app (<code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">npm run dev</code>).
            </>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow shrink-0">Weather Dashboard</h1>
        <div className="w-full sm:w-auto sm:min-w-[200px] flex-1 sm:flex-initial">
          <SearchBar />
        </div>
      </div>

      {error && (
        <div>
          <ErrorMessage message={error} onRetry={() => dispatch(clearError())} />
          {errorStatus != null && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400" aria-live="polite">
              HTTP status: {errorStatus}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {orderedCities.map((data) => (
          <WeatherCard key={data?.current?.name || data?.current?.id} data={data} />
        ))}
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <WeatherCardSkeleton key={`skeleton-${i}`} />
        ))}
      </div>

      {orderedCities.length > 0 && <DashboardChartsPreview />}

      {orderedCities.length === 0 && !isLoadingAny && (
        <div className="glass-card p-6 sm:p-12 text-center">
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4">
            Search for a city above to add it to your dashboard.
          </p>
          <div className="max-w-md mx-auto">
            <SearchBar />
          </div>
        </div>
      )}
    </div>
  );
}
