import axios from 'axios';

// OpenWeatherMap API (same as: .../weather?q=CITY&appid=KEY)
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';
const WEATHER_PATH = '/weather';

const PLACEHOLDER_KEYS = ['', 'your_openweathermap_api_key_here', 'your_api_key_here'];

export const getWeatherApiKey = () => {
  const raw = import.meta.env.VITE_OPENWEATHER_API_KEY || '';
  return typeof raw === 'string' ? raw.trim().replace(/^["']|["']$/g, '') : '';
};

export const isWeatherApiConfigured = () => {
  const key = getWeatherApiKey().trim();
  return key.length > 0 && !PLACEHOLDER_KEYS.includes(key);
};

/** True when .env still has the placeholder value (so user needs to replace it) */
export const isPlaceholderKey = () => PLACEHOLDER_KEYS.includes(getWeatherApiKey().trim());

/**
 * Create axios instance with base config and optional API key
 */
const createClient = () => {
  const apiKey = getWeatherApiKey();
  return axios.create({
    baseURL: BASE_URL,
    params: { appid: apiKey, units: 'metric' },
    timeout: 10000,
  });
};

const client = createClient();
const geoClient = axios.create({ baseURL: GEO_URL, timeout: 10000 });

/**
 * Fetch current weather for a city by name.
 * Uses: https://api.openweathermap.org/data/2.5/weather?q=CITY&appid=KEY&units=metric
 */
export const fetchCurrentWeatherByCity = async (cityName) => {
  const apiKey = getWeatherApiKey();
  const { data } = await client.get(WEATHER_PATH, {
    params: { q: cityName, appid: apiKey, units: 'metric' },
  });
  return data;
};

/**
 * Fetch current weather by coordinates (same API, lat/lon instead of q)
 */
export const fetchCurrentWeatherByCoords = async (lat, lon) => {
  const apiKey = getWeatherApiKey();
  const { data } = await client.get(WEATHER_PATH, {
    params: { lat, lon, appid: apiKey, units: 'metric' },
  });
  return data;
};

/**
 * Fetch 5-day forecast (3-hour steps; same base URL, /forecast)
 */
export const fetchForecast = async (lat, lon) => {
  const apiKey = getWeatherApiKey();
  const { data } = await client.get('/forecast', {
    params: { lat, lon, appid: apiKey, units: 'metric' },
  });
  return data;
};

/**
 * Search cities by name (OpenWeatherMap Geocoding API).
 * Used for search dropdown; then weather is fetched via data/2.5/weather?q=...&appid=...
 */
export const fetchGeocode = async (cityName) => {
  const apiKey = getWeatherApiKey();
  const { data } = await geoClient.get('/direct', {
    params: { q: cityName, limit: 5, appid: apiKey },
  });
  return data;
};

/**
 * Search/autocomplete: same geocode returns city names for dropdown
 */
export const searchCities = async (query) => {
  if (!query || query.length < 2) return [];
  if (!isWeatherApiConfigured()) {
    throw new Error('OpenWeatherMap API key is missing. Add VITE_OPENWEATHER_API_KEY to your .env file.');
  }
  try {
    const results = await fetchGeocode(query);
    return (results || []).map((r) => ({
      name: r.name,
      country: r.country,
      lat: r.lat,
      lon: r.lon,
      label: `${r.name}, ${r.country}`,
    }));
  } catch (err) {
    const status = err.response?.status;
    const msg = err.response?.data?.message || err.message;
    if (status === 401) {
      throw new Error('Invalid API key. Check VITE_OPENWEATHER_API_KEY in .env and restart the app.');
    }
    if (status === 429) {
      throw new Error('Too many requests. Please try again in a minute.');
    }
    throw new Error(msg || 'Search failed. Check your connection and API key.');
  }
};
