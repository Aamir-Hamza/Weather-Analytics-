import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'weather_settings';

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const saveToStorage = (obj) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch (_) {}
};

const defaults = {
  unit: 'celsius', // 'celsius' | 'fahrenheit'
  theme: 'light',  // 'light' | 'dark'
  autoRefresh: true,
  refreshIntervalSeconds: 60,
};

const stored = loadFromStorage();
const initialState = {
  ...defaults,
  ...stored,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setUnit: (state, { payload }) => {
      state.unit = payload === 'fahrenheit' ? 'fahrenheit' : 'celsius';
      saveToStorage(state);
    },
    setTheme: (state, { payload }) => {
      state.theme = payload === 'dark' ? 'dark' : 'light';
      saveToStorage(state);
    },
    setAutoRefresh: (state, { payload }) => {
      state.autoRefresh = payload !== false;
      saveToStorage(state);
    },
    setRefreshInterval: (state, { payload }) => {
      const n = Number(payload);
      if (n >= 30 && n <= 300) state.refreshIntervalSeconds = n;
      saveToStorage(state);
    },
    resetSettings: () => {
      saveToStorage(defaults);
      return { ...defaults };
    },
  },
});

export const { setUnit, setTheme, setAutoRefresh, setRefreshInterval, resetSettings } =
  settingsSlice.actions;

export const selectUnit = (state) => state.settings.unit;
export const selectTheme = (state) => state.settings.theme;
export const selectAutoRefresh = (state) => state.settings.autoRefresh;
export const selectRefreshInterval = (state) => state.settings.refreshIntervalSeconds;

export default settingsSlice.reducer;
