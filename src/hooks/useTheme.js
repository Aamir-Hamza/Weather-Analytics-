import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectTheme } from '../features/settings/settingsSlice';

/**
 * Sync theme from Redux to document class for Tailwind dark mode
 */
export function useThemeSync() {
  const theme = useSelector(selectTheme);
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
}
