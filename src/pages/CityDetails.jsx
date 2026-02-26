import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadForecastForCity } from '../features/weather/weatherSlice';
import {
  selectCurrentCityData,
  selectWeatherByCity,
  selectForecastLoading,
  selectForecastError,
} from '../features/weather/weatherSlice';
import { selectUnit } from '../features/settings/settingsSlice';
import { formatTemp } from '../utils/temp';
import { formatForecastDate, formatHour } from '../utils/date';
import { getWeatherIconUrl } from '../utils/weatherIcons';
import { dewPointCelsius } from '../utils/dewPoint';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { TemperatureTrendChart } from '../components/charts/TemperatureTrendChart';
import { ForecastAreaChart } from '../components/charts/ForecastAreaChart';
import { PrecipitationChart } from '../components/charts/PrecipitationChart';
import { WindSpeedChart } from '../components/charts/WindSpeedChart';

export function CityDetails() {
  const { name } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const unit = useSelector(selectUnit);
  const cityData = useSelector((state) =>
    name ? selectWeatherByCity(state, name) : selectCurrentCityData(state)
  );
  const forecastLoading = useSelector(selectForecastLoading);
  const forecastError = useSelector(selectForecastError);

  useEffect(() => {
    if (name) {
      dispatch(loadForecastForCity(decodeURIComponent(name)));
    }
  }, [name, dispatch]);

  const current = cityData?.current;
  const forecast = cityData?.forecast;
  const list = forecast?.list || [];

  if (forecastLoading && !cityData) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="glass-card p-8 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
          <div className="h-24 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    );
  }

  if (forecastError && !cityData) {
    return (
      <div className="max-w-5xl mx-auto">
        <ErrorMessage
          message={forecastError}
          onRetry={() => name && dispatch(loadForecastForCity(decodeURIComponent(name)))}
        />
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="max-w-5xl mx-auto">
        <p className="text-gray-600 dark:text-gray-400">No data for this city.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const pressure = current.main?.pressure;
  const humidity = current.main?.humidity;
  const tempC = current.main?.temp;
  const dewPoint = dewPointCelsius(tempC, humidity);
  const cityName = current.name;

  const dailyForecast = list.reduce((acc, item) => {
    const day = new Date(item.dt * 1000).toDateString();
    if (!acc[day]) acc[day] = item;
    return acc;
  }, {});
  const dailyList = Object.values(dailyForecast).slice(0, 7);

  return (
    <div className="max-w-5xl mx-auto w-full min-w-0 space-y-4 sm:space-y-6 pb-8">
      <Button variant="ghost" onClick={() => navigate('/')} className="mb-2 min-h-[44px]">
        ← Back to Dashboard
      </Button>

      <section className="glass-card p-4 sm:p-6 md:p-8 rounded-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <img
              src={getWeatherIconUrl(current.weather?.[0]?.icon, '@4x')}
              alt=""
              className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white truncate">{cityName}</h1>
              <p className="text-3xl sm:text-4xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                {formatTemp(current.main?.temp, unit)}
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 capitalize">
                {current.weather?.[0]?.description}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-xs sm:text-sm">
            <div className="rounded-xl bg-white/50 dark:bg-gray-700/50 p-2.5 sm:p-3">
              <p className="text-gray-500 dark:text-gray-400">Feels like</p>
              <p className="font-semibold truncate">{formatTemp(current.main?.feels_like, unit)}</p>
            </div>
            <div className="rounded-xl bg-white/50 dark:bg-gray-700/50 p-2.5 sm:p-3">
              <p className="text-gray-500 dark:text-gray-400">Pressure</p>
              <p className="font-semibold">{pressure != null ? `${pressure} hPa` : '—'}</p>
            </div>
            <div className="rounded-xl bg-white/50 dark:bg-gray-700/50 p-2.5 sm:p-3">
              <p className="text-gray-500 dark:text-gray-400">Dew point</p>
              <p className="font-semibold truncate">
                {dewPoint != null ? formatTemp(dewPoint, unit) : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-white/50 dark:bg-gray-700/50 p-2.5 sm:p-3">
              <p className="text-gray-500 dark:text-gray-400">UV Index</p>
              <p className="font-semibold">—</p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-4 sm:p-6 rounded-2xl overflow-hidden">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
          5–7 Day Forecast
        </h2>
        <div className="flex overflow-x-auto overflow-touch gap-3 sm:gap-4 pb-2 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
          {dailyList.map((item) => (
            <div
              key={item.dt}
              className="flex flex-col items-center rounded-xl bg-white/50 dark:bg-gray-700/50 p-3 sm:p-4 min-w-[80px] sm:min-w-[100px] flex-shrink-0 sm:flex-shrink"
            >
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {formatForecastDate(item.dt)}
              </span>
              <img
                src={getWeatherIconUrl(item.weather?.[0]?.icon)}
                alt=""
                className="h-10 w-10 my-2"
              />
              <span className="font-semibold">{formatTemp(item.main?.temp, unit)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card p-4 sm:p-6 rounded-2xl overflow-hidden">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
          Hourly Forecast
        </h2>
        <div className="overflow-x-auto overflow-touch flex gap-3 sm:gap-4 pb-2 -mx-1 px-1 sm:mx-0 sm:px-0">
          {list.slice(0, 24).map((item) => (
            <div
              key={item.dt}
              className="flex flex-col items-center flex-shrink-0 rounded-xl bg-white/50 dark:bg-gray-700/50 p-2.5 sm:p-3 min-w-[64px] sm:min-w-[70px]"
            >
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {formatHour(item.dt)}
              </span>
              <img
                src={getWeatherIconUrl(item.weather?.[0]?.icon)}
                alt=""
                className="h-8 w-8 my-1"
              />
              <span className="text-sm font-medium">{formatTemp(item.main?.temp, unit)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 sm:space-y-6 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          📈 Charts
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="glass-card p-4 sm:p-6 rounded-2xl min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
            Temperature Trend
          </h3>
          <div className="min-w-0 h-48 sm:h-64">
            <TemperatureTrendChart data={list} unit={unit} />
          </div>
        </div>
        <div className="glass-card p-4 sm:p-6 rounded-2xl min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
            7-Day Forecast (Area)
          </h3>
          <div className="min-w-0 h-48 sm:h-64">
            <ForecastAreaChart forecastList={list} unit={unit} />
          </div>
        </div>
        <div className="glass-card p-4 sm:p-6 rounded-2xl min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
            Precipitation
          </h3>
          <div className="min-w-0 h-48 sm:h-64">
            <PrecipitationChart forecastList={list} />
          </div>
        </div>
        <div className="glass-card p-4 sm:p-6 rounded-2xl min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">
            Wind Speed
          </h3>
          <div className="min-w-0 h-48 sm:h-64">
            <WindSpeedChart data={list} />
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
