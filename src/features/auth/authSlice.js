import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'weather_auth';
const GUEST_KEY = 'weather_guest_skip';

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const loadGuestFromStorage = () => {
  try {
    return sessionStorage.getItem(GUEST_KEY) === 'true';
  } catch {
    return false;
  }
};

const saveToStorage = (user) => {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (_) {}
};

const saveGuestToStorage = (guest) => {
  try {
    if (guest) sessionStorage.setItem(GUEST_KEY, 'true');
    else sessionStorage.removeItem(GUEST_KEY);
  } catch (_) {}
};

const initialState = {
  user: loadFromStorage(),
  guestMode: loadGuestFromStorage(),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, { payload }) => {
      state.user = payload;
      state.error = null;
      saveToStorage(payload);
    },
    setAuthLoading: (state, { payload }) => {
      state.loading = payload;
    },
    setAuthError: (state, { payload }) => {
      state.error = payload;
    },
    signOut: (state) => {
      state.user = null;
      state.error = null;
      state.guestMode = false;
      saveToStorage(null);
      saveGuestToStorage(false);
    },
    setGuestMode: (state, { payload }) => {
      state.guestMode = payload === true;
      state.error = null;
      saveGuestToStorage(state.guestMode);
    },
  },
});

export const { setUser, setAuthLoading, setAuthError, signOut, setGuestMode } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => !!state.auth.user;
export const selectGuestMode = (state) => !!state.auth.guestMode;
/** Can access dashboard: either signed in or chose "Skip" */
export const selectCanAccessApp = (state) => !!state.auth.user || !!state.auth.guestMode;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
