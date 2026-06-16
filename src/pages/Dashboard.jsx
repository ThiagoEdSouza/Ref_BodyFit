import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import InstructorDashboard from '@/components/dashboard/InstructorDashboard';
import StudentDashboard from '@/components/dashboard/StudentDashboard';

export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === 'instrutor') {
    return <InstructorDashboard user={user} />;
  }
  return <StudentDashboard user={user} />;
}