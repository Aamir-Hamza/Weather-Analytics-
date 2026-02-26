import React from 'react';

export function ErrorMessage({ message, onRetry, className = '' }) {
  return (
    <div
      className={`rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 sm:p-4 ${className}`}
      role="alert"
    >
      <p className="text-red-800 dark:text-red-200 text-xs sm:text-sm break-words">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 min-h-[44px] text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}
