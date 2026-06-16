import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Dumbbell, ClipboardList, 
  CreditCard, CalendarDays, BarChart3, Settings
} from 'lucide-react';

const instructorLinks = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/alunos', icon: Users, label: 'Alunos' },
  { to: '/exercicios', icon: Dumbbell, label: 'Exercícios' },
  { to: '/cronogramas', icon: ClipboardList, label: 'Treinos' },
  { to: '/pagamentos', icon: CreditCard, label: 'Pagar' },
];

const alunoLinks = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/meu-treino', icon: Dumbbell, label: 'Treino' },
  { to: '/historico', icon: CalendarDays, label: 'Histórico' },
  { to: '/desempenho', icon: BarChart3, label: 'Progresso' },
];

export default function MobileNav({ role }) {
  const location = useLocation();
  const links = role === 'instrutor' ? instructorLinks : alunoLinks;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {links.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to || 
            (to !== '/' && location.pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : ''}`} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}