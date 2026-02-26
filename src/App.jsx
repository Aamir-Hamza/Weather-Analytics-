import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useThemeSync } from './hooks/useTheme';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { CityDetails } from './pages/CityDetails';
import { Login } from './pages/Login';

function App() {
  useThemeSync();

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route
          index
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="city/:name"
          element={
            <ProtectedRoute>
              <CityDetails />
            </ProtectedRoute>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
