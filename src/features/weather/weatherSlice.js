import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchCurrentWeatherByCity,
  fetchCurrentWeatherByCoords,
  fetchForecast,
  fetchGeocode,
} from './weatherAPI';

const CACHE_TTL_MS = 60 * 1000; // 60 seconds

const isStale = (timestamp) => !timestamp || Date.now() - timestamp > CACHE_TTL_MS;

export const loadWeatherForCity = createAsyncThunk(
  'weather/loadForCity',
  async (cityName, { rejectWithValue }) => {
    try {
      const current = await fetchCurrentWeatherByCity(cityName);
      const forecast = await fetchForecast(current.coord.lat, current.coord.lon);
      return { current, forecast };
    } catch (err) {
      const status = err.response?.status;
      const message =
        status === 404
          ? 'City not found'
          : err.response?.data?.message || err.message || 'Failed to load weather';
      return rejectWithValue({ message, status });
    }
  }
);

export const loadWeatherByCoords = createAsyncThunk(
  'weather/loadByCoords',
  async ({ lat, lon }, { rejectWithValue }) => {
    try {
      const [current, forecast] = await Promise.all([
        fetchCurrentWeatherByCoords(lat, lon),
        fetchForecast(lat, lon),
      ]);
      return { current, forecast };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to load weather');
    }
  }
);

export const loadForecastForCity = createAsyncThunk(
  'weather/loadForecast',
  async (cityName, { rejectWithValue }) => {
    try {
      const geo = await fetchGeocode(cityName);
      if (!geo?.[0]) return rejectWithValue('City not found');
      const { lat, lon } = geo[0];
      const forecast = await fetchForecast(lat, lon);
      const current = await fetchCurrentWeatherByCoords(lat, lon);
      return { current, forecast };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to load forecast');
    }
  }
);

const initialState = {
  byCity: {}, // cityName -> { current, forecast, fetchedAt }
  currentCity: null, // for detail page
  loading: false,
  loadingCity: null,
  error: null,
  errorStatus: null, // HTTP status when error (for debugging)
  forecastLoading: false,
  forecastError: null,
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.errorStatus = null;
      state.forecastError = null;
    },
    setCurrentCity: (state, { payload }) => {
      state.currentCity = payload;
    },
    clearCurrentCity: (state) => {
      state.currentCity = null;
    },
    invalidateCache: (state, { payload }) => {
      if (payload) {
        delete state.byCity[payload];
      } else {
        state.byCity = {};
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadWeatherForCity.pending, (state, { meta }) => {
        state.loading = true;
        state.loadingCity = meta.arg;
        state.error = null;
        state.errorStatus = null;
      })
      .addCase(loadWeatherForCity.fulfilled, (state, { payload, meta }) => {
        state.loading = false;
        state.loadingCity = null;
        state.error = null;
        const cityKey = (payload.current?.name || meta.arg).toLowerCase();
        state.byCity[cityKey] = {
          current: payload.current,
          forecast: payload.forecast,
          fetchedAt: Date.now(),
        };
      })
      .addCase(loadWeatherForCity.rejected, (state, { payload }) => {
        state.loading = false;
        state.loadingCity = null;
        const resolved = typeof payload === 'object' && payload !== null ? payload : { message: payload, status: null };
        state.error = resolved.message || 'Failed to load weather';
        state.errorStatus = resolved.status ?? null;
      })
      .addCase(loadWeatherByCoords.fulfilled, (state, { payload }) => {
        const cityKey = (payload.current?.name || '').toLowerCase();
        if (cityKey) {
          state.byCity[cityKey] = {
            current: payload.current,
            forecast: payload.forecast,
            fetchedAt: Date.now(),
          };
        }
      })
      .addCase(loadForecastForCity.pending, (state) => {
        state.forecastLoading = true;
        state.forecastError = null;
      })
      .addCase(loadForecastForCity.fulfilled, (state, { payload }) => {
        state.forecastLoading = false;
        state.forecastError = null;
        state.currentCity = payload.current?.name || null;
        const cityKey = (payload.current?.name || '').toLowerCase();
        state.byCity[cityKey] = {
          current: payload.current,
          forecast: payload.forecast,
          fetchedAt: Date.now(),
        };
      })
      .addCase(loadForecastForCity.rejected, (state, { payload }) => {
        state.forecastLoading = false;
        state.forecastError = payload || 'Failed to load forecast';
      });
  },
});

export const { clearError, setCurrentCity, clearCurrentCity, invalidateCache } = weatherSlice.actions;

// Selectors (memoized at call site with createSelector if needed)
export const selectWeatherByCity = (state, cityName) =>
  state.weather.byCity[(cityName || '').toLowerCase()];

export const selectWeatherLoading = (state) => state.weather.loading;
export const selectWeatherLoadingCity = (state) => state.weather.loadingCity;
export const selectWeatherError = (state) => state.weather.error;
export const selectWeatherErrorStatus = (state) => state.weather.errorStatus;
export const selectCurrentCityData = (state) => {
  const name = state.weather.currentCity;
  return name ? state.weather.byCity[name.toLowerCase()] : null;
};
export const selectAllCitiesData = (state) => Object.values(state.weather.byCity);
export const selectIsDataStale = (state, cityName) => {
  const entry = state.weather.byCity[(cityName || '').toLowerCase()];
  return !entry || isStale(entry.fetchedAt);
};
export const selectForecastLoading = (state) => state.weather.forecastLoading;
export const selectForecastError = (state) => state.weather.forecastError;

export default weatherSlice.reducer;
