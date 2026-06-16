import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Dumbbell, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function InstructorDashboard({ user }) {
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'aluno', instructor_id: user.id }),
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments-instructor'],
    queryFn: () => base44.entities.Payment.filter({ instructor_id: user.id }),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['plans-instructor'],
    queryFn: () => base44.entities.TrainingPlan.filter({ instructor_id: user.id }),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['logs-recent'],
    queryFn: () => base44.entities.WorkoutLog.list('-date', 20),
  });

  const activeStudents = students.filter(s => s.is_active !== false).length;
  const pendingPayments = payments.filter(p => p.status === 'pendente' || p.status === 'atrasado').length;
  const activePlans = plans.filter(p => p.status === 'ativo').length;

  const today = format(new Date(), 'EEEE, d MMMM', { locale: ptBR });

  const stats = [
    { label: 'Alunos Ativos', value: activeStudents, icon: Users, color: 'text-primary', bg: 'bg-primary/10', to: '/alunos' },
    { label: 'Treinos Ativos', value: activePlans, icon: Dumbbell, color: 'text-accent', bg: 'bg-accent/10', to: '/cronogramas' },
    { label: 'Pagamentos Pendentes', value: pendingPayments, icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-500/10', to: '/pagamentos' },
    { label: 'Treinos Realizados', value: logs.length, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10', to: '/' },
  ];

  const overduePayments = payments.filter(p => p.status === 'atrasado');

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold">
          Olá, {user?.full_name?.split(' ')[0] || 'Instrutor'} 👋
        </h1>
        <p className="text-muted-foreground capitalize mt-1">{today}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, to }) => (
          <Link key={label} to={to}>
            <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-sm">
              <CardContent className="p-4 lg:p-6">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="text-2xl lg:text-3xl font-display font-bold">{value}</p>
                <p className="text-xs lg:text-sm text-muted-foreground mt-1">{label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {overduePayments.length > 0 && (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-orange-700">
              <AlertCircle className="w-4 h-4" />
              Pagamentos em Atraso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overduePayments.slice(0, 5).map(p => {
                const student = students.find(s => s.id === p.student_id);
                return (
                  <div key={p.id} className="flex justify-between items-center text-sm">
                    <span className="text-orange-800">{student?.full_name || 'Aluno'}</span>
                    <span className="font-semibold text-orange-700">R$ {p.amount?.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-display">Atividade Recente</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">Nenhuma atividade registrada ainda</p>
          ) : (
            <div className="space-y-3">
              {logs.slice(0, 8).map(log => {
                const student = students.find(s => s.id === log.student_id);
                return (
                  <div key={log.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {(student?.full_name || 'A')[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{student?.full_name || 'Aluno'}</p>
                        <p className="text-xs text-muted-foreground">Treino {log.workout_label}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        log.status === 'completo' ? 'bg-green-100 text-green-700' :
                        log.status === 'parcial' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {log.status === 'completo' ? 'Completo' : log.status === 'parcial' ? 'Parcial' : 'Em andamento'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}