import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

// Auth pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// Layout
import Layout from '@/components/Layout';

// Pages
import Dashboard from '@/pages/Dashboard';
import Students from '@/pages/instructor/Students';
import StudentDetail from '@/pages/instructor/StudentDetail';
import Exercises from '@/pages/instructor/Exercises';
import TrainingPlans from '@/pages/instructor/TrainingPlans';
import CreatePlan from '@/pages/instructor/CreatePlan';
import PlanDetail from '@/pages/instructor/PlanDetail';
import Payments from '@/pages/instructor/Payments';
import Settings from '@/pages/instructor/Settings';
import MyWorkout from '@/pages/student/MyWorkout';
import WorkoutExecution from '@/pages/student/WorkoutExecution';
import History from '@/pages/student/History';
import Performance from '@/pages/student/Performance';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <img src="https://media.base44.com/images/public/user_6a18c5ac63fea99458c52c04/fbedfd56e_bodyfit_name_ico.png" alt="BodyFit" className="w-16 h-16 animate-pulse" />
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          {/* Instructor routes */}
          <Route path="/alunos" element={<Students />} />
          <Route path="/alunos/:id" element={<StudentDetail />} />
          <Route path="/exercicios" element={<Exercises />} />
          <Route path="/cronogramas" element={<TrainingPlans />} />
          <Route path="/cronogramas/novo" element={<CreatePlan />} />
          <Route path="/cronogramas/:id" element={<PlanDetail />} />
          <Route path="/pagamentos" element={<Payments />} />
          <Route path="/configuracoes" element={<Settings />} />
          {/* Student routes */}
          <Route path="/meu-treino" element={<MyWorkout />} />
          <Route path="/historico" element={<History />} />
          <Route path="/desempenho" element={<Performance />} />
        </Route>
        {/* Workout execution without layout (full screen) */}
        <Route path="/treino-execucao" element={<WorkoutExecution />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;