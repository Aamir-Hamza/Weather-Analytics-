import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectUnit,
  selectTheme,
  selectAutoRefresh,
  selectRefreshInterval,
  setUnit,
  setTheme,
  setAutoRefresh,
  setRefreshInterval,
} from '../../features/settings/settingsSlice';
import { Button } from '../ui/Button';

export function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const unit = useSelector(selectUnit);
  const theme = useSelector(selectTheme);
  const autoRefresh = useSelector(selectAutoRefresh);
  const refreshInterval = useSelector(selectRefreshInterval);

  return (
    <div className="relative">
      <Button variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        ⚙️ Settings
      </Button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-2rem)] max-w-72 sm:max-w-none sm:w-72 glass-card p-4 rounded-2xl shadow-xl max-h-[85vh] overflow-y-auto">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Preferences</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Temperature unit
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(setUnit('celsius'))}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                      unit === 'celsius'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    °C
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(setUnit('fahrenheit'))}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                      unit === 'fahrenheit'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    °F
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Theme
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(setTheme('light'))}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                      theme === 'light'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(setTheme('dark'))}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                      theme === 'dark'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Dark
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Auto-refresh (60s)
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoRefresh}
                  onClick={() => dispatch(setAutoRefresh(!autoRefresh))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors ${
                    autoRefresh ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      autoRefresh ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {autoRefresh && (
                <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                  <span aria-hidden>✓</span> Refreshing every {refreshInterval}s
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
