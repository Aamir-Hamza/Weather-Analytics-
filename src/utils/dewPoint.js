/**
 * Approximate dew point in Celsius from temperature (°C) and relative humidity (0-100).
 * Magnus formula approximation.
 */
export function dewPointCelsius(tempC, humidity) {
  if (tempC == null || humidity == null) return null;
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(humidity / 100);
  return (b * alpha) / (a - alpha);
}
