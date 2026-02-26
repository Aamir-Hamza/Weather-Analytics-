import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectUser, selectIsAuthenticated, signOut } from '../../features/auth/authSlice';
import { selectTheme, setTheme } from '../../features/settings/settingsSlice';
import { Button } from '../ui/Button';
import { SettingsPanel } from '../settings/SettingsPanel';
import { signOut as firebaseSignOut } from '../../services/firebase';
import { isFirebaseConfigured } from '../../services/firebase';

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const isAuth = useSelector(selectIsAuthenticated);
  const theme = useSelector(selectTheme);

  const handleSignOut = () => {
    if (isFirebaseConfigured()) {
      firebaseSignOut().catch(() => {});
    }
    dispatch(signOut());
    navigate('/login');
  };

  const toggleTheme = () => {
    dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header className="sticky top-0 z-50 glass-card border-b border-white/20 dark:border-gray-700/50">
      <div className="mx-auto flex min-h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink text-base sm:text-xl font-bold text-indigo-600 dark:text-indigo-400"
        >
          <span className="text-xl sm:text-2xl shrink-0" aria-hidden>🌤</span>
          <span className="truncate">Weather Analytics</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 md:gap-4 shrink-0">
          <Link
            to="/"
            className="rounded-lg px-2.5 sm:px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            Dashboard
          </Link>

          <SettingsPanel />
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {isFirebaseConfigured() && (
            isAuth ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {user?.photoURL && (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="h-8 w-8 rounded-full border-2 border-indigo-500 shrink-0"
                  />
                )}
                <span className="hidden sm:inline text-sm text-gray-600 dark:text-gray-400 truncate max-w-[100px] md:max-w-[120px]">
                  {user?.displayName || user?.email}
                </span>
                <Button variant="ghost" onClick={handleSignOut} className="min-h-[44px]">
                  Sign out
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="primary" className="min-h-[44px] px-3 sm:px-4">Sign in</Button>
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
