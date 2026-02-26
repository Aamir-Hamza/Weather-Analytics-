import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUnit } from '../../features/settings/settingsSlice';
import { TemperatureTrendChart } from '../charts/TemperatureTrendChart';
import { ForecastAreaChart } from '../charts/ForecastAreaChart';

/**
 * Shows a charts preview on the dashboard when at least one city has forecast data.
 * Links to full City Details page for all 4 charts + forecast.
 */
export function DashboardChartsPreview() {
  const unit = useSelector(selectUnit);
  const allData = useSelector((state) => state.weather.byCity);
  const entries = Object.values(allData).filter((e) => e?.current?.name && e?.forecast?.list?.length > 0);
  const first = entries[0];
  if (!first) return null;

  const cityName = first.current.name;
  const list = first.forecast.list || [];

  return (
    <section className="glass-card p-4 sm:p-6 rounded-2xl overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
          📈 Charts &amp; forecast
        </h2>
        <Link
          to={`/city/${encodeURIComponent(cityName)}`}
          className="inline-flex items-center gap-1 text-sm sm:text-base text-indigo-600 dark:text-indigo-400 font-medium hover:underline min-h-[44px] items-center"
        >
          View all charts for {cityName} →
        </Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-0">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Temperature trend</h3>
          <div className="h-44 sm:h-56 min-w-0">
            <TemperatureTrendChart data={list} unit={unit} />
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">7-day forecast</h3>
          <div className="h-44 sm:h-56 min-w-0">
            <ForecastAreaChart forecastList={list} unit={unit} />
          </div>
        </div>
      </div>
      <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
        Tap a city card or the link above for full details: hourly forecast, precipitation, wind speed, and more.
      </p>
    </section>
  );
}
