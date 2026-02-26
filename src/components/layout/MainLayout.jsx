import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col min-w-0">
      <Navbar />
      <main className="flex-1 w-full min-w-0 p-4 sm:p-5 md:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
