import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'weather_favorites';

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveToStorage = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (_) {}
};

const initialState = {
  list: loadFromStorage(),
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite: (state, { payload }) => {
      const city = typeof payload === 'string' ? payload : payload?.name || payload;
      const normalized = (city || '').trim();
      if (!normalized) return;
      const idx = state.list.findIndex((c) => c.toLowerCase() === normalized.toLowerCase());
      if (idx >= 0) {
        state.list.splice(idx, 1);
      } else {
        state.list.push(normalized);
      }
      saveToStorage(state.list);
    },
    addFavorite: (state, { payload }) => {
      const city = (typeof payload === 'string' ? payload : payload?.name || payload || '').trim();
      if (!city || state.list.some((c) => c.toLowerCase() === city.toLowerCase())) return;
      state.list.push(city);
      saveToStorage(state.list);
    },
    removeFavorite: (state, { payload }) => {
      const city = (typeof payload === 'string' ? payload : payload?.name || payload || '').trim();
      state.list = state.list.filter((c) => c.toLowerCase() !== city.toLowerCase());
      saveToStorage(state.list);
    },
    setFavorites: (state, { payload }) => {
      state.list = Array.isArray(payload) ? payload : [];
      saveToStorage(state.list);
    },
  },
});

export const { toggleFavorite, addFavorite, removeFavorite, setFavorites } = favoritesSlice.actions;

export const selectFavorites = (state) => state.favorites.list;
export const selectIsFavorite = (state, cityName) =>
  state.favorites.list.some((c) => c.toLowerCase() === (cityName || '').toLowerCase());

export default favoritesSlice.reducer;
