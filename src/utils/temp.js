/**
 * Convert Celsius to Fahrenheit
 */
export const celsiusToFahrenheit = (c) => (c * 9) / 5 + 32;

/**
 * Convert Fahrenheit to Celsius
 */
export const fahrenheitToCelsius = (f) => ((f - 32) * 5) / 9;

/**
 * Format temperature based on unit preference
 */
export const formatTemp = (celsius, unit = 'celsius') => {
  if (celsius == null || Number.isNaN(celsius)) return '--';
  const value = unit === 'fahrenheit' ? celsiusToFahrenheit(celsius) : celsius;
  const symbol = unit === 'fahrenheit' ? '°F' : '°C';
  return `${Math.round(value)}${symbol}`;
};
