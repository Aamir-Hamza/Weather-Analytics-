/**
 * Format timestamp to "Last updated HH:MM" or relative time
 */
export const formatLastUpdated = (timestamp) => {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  const now = new Date();
  const diffMs = now - d;
  if (diffMs < 60000) return 'Just now';
  if (diffMs < 3600000) return `${Math.floor(diffMs / 60000)}m ago`;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/**
 * Format date for forecast (e.g. "Mon 27")
 */
export const formatForecastDate = (dt) => {
  if (!dt) return '';
  return new Date(dt * 1000).toLocaleDateString([], { weekday: 'short', day: 'numeric' });
};

/**
 * Format time for hourly (e.g. "14:00")
 */
export const formatHour = (dt) => {
  if (!dt) return '';
  return new Date(dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
