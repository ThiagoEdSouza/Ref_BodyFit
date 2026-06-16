import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Dumbbell, ClipboardList, 
  CreditCard, Settings, LogOut, CalendarDays, BarChart3
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

const LOGO_URL = 'https://media.base44.com/images/public/user_6a18c5ac63fea99458c52c04/fbedfd56e_bodyfit_name_ico.png';

const instructorLinks = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/alunos', icon: Users, label: 'Alunos' },
  { to: '/exercicios', icon: Dumbbell, label: 'Exercícios' },
  { to: '/cronogramas', icon: ClipboardList, label: 'Cronogramas' },
  { to: '/pagamentos', icon: CreditCard, label: 'Pagamentos' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

const alunoLinks = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/meu-treino', icon: Dumbbell, label: 'Meu Treino' },
  { to: '/historico', icon: CalendarDays, label: 'Histórico' },
  { to: '/desempenho', icon: BarChart3, label: 'Desempenho' },
];

export default function Sidebar({ role }) {
  const location = useLocation();
  const links = role === 'instrutor' ? instructorLinks : alunoLinks;

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-sidebar flex-col z-40 border-r border-sidebar-border">
      <div className="p-6 flex items-center gap-3 border-b border-sidebar-border">
        <img src={LOGO_URL} alt="BodyFit Planner" className="h-10 w-10 rounded-lg object-contain" />
        <span className="font-display text-lg font-bold text-sidebar-foreground">BodyFit</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to || 
            (to !== '/' && location.pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={() => base44.auth.logout()}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-all w-full"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}