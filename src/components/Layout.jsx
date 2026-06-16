import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import Sidebar from '@/components/navigation/Sidebar';
import MobileNav from '@/components/navigation/MobileNav';

export default function Layout() {
  const { user } = useAuth();
  const role = user?.role || 'aluno';

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar role={role} />
      <main className="flex-1 lg:ml-64 pb-20 lg:pb-0 min-h-screen">
        <Outlet />
      </main>
      <MobileNav role={role} />
    </div>
  );
}