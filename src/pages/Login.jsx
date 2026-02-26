import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setUser, setAuthLoading, setAuthError, setGuestMode } from '../features/auth/authSlice';
import { selectAuthError } from '../features/auth/authSlice';
import { signInWithGoogle } from '../services/firebase';
import { isFirebaseConfigured } from '../services/firebase';
import { Button } from '../components/ui/Button';

export function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const from = location.state?.from?.pathname || '/';
  const authError = useSelector(selectAuthError);

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured()) {
      dispatch(setAuthError('Google Sign-In is not configured. Add Firebase env variables.'));
      return;
    }
    setLoading(true);
    dispatch(setAuthError(null));
    try {
      const { user } = await signInWithGoogle();
      dispatch(
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        })
      );
      navigate(from, { replace: true });
    } catch (err) {
      const code = err?.code || '';
      const message =
        code === 'auth/configuration-not-found'
          ? 'Enable Google Sign-In in Firebase Console: go to Authentication → Sign-in method → Google → Enable, then add your support email and save.'
          : err.message || 'Sign in failed';
      dispatch(setAuthError(message));
    } finally {
      setLoading(false);
    }
  };

  if (!isFirebaseConfigured()) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4 sm:p-6">
        <div className="glass-card p-6 sm:p-8 max-w-md w-full text-center mx-auto">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">Sign In</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 break-words">
            Google Sign-In is optional. Add <code className="text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 px-1 rounded">VITE_FIREBASE_*</code> to .env to enable.
          </p>
          <Button variant="primary" onClick={() => navigate('/')} className="w-full">
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4 sm:p-6">
      <div className="glass-card p-6 sm:p-8 max-w-md w-full text-center mx-auto">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">Sign In</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6">
          Sign in with Google to access your dashboard.
        </p>
        {authError && (
          <div
            className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 sm:px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300 break-words"
            role="alert"
          >
            {authError}
          </div>
        )}
        <Button
          variant="primary"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Signing in...' : 'Continue with Google'}
        </Button>
        <button
          type="button"
          onClick={() => {
            dispatch(setGuestMode(true));
            navigate(from, { replace: true });
          }}
          className="mt-4 min-h-[44px] flex items-center justify-center mx-auto text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-400"
        >
          Skip and use dashboard without account
        </button>
      </div>
    </div>
  );
}
