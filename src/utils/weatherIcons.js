/**
 * OpenWeatherMap icon code -> icon URL
 * https://openweathermap.org/weather-conditions
 */
const ICON_BASE = 'https://openweathermap.org/img/wn';

export const getWeatherIconUrl = (iconCode, size = '@2x') => {
  if (!iconCode) return `${ICON_BASE}/01d${size}.png`;
  return `${ICON_BASE}/${iconCode}${size}.png`;
};
