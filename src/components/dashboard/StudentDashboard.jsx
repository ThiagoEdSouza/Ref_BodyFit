import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dumbbell, Calendar, TrendingUp, ChevronRight, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function StudentDashboard({ user }) {
  const { data: plans = [] } = useQuery({
    queryKey: ['my-plans'],
    queryFn: () => base44.entities.TrainingPlan.filter({ student_id: user.id, status: 'ativo' }),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['my-logs'],
    queryFn: () => base44.entities.WorkoutLog.filter({ student_id: user.id }, '-date', 30),
  });

  const activePlan = plans[0];
  const completedWorkouts = logs.filter(l => l.status === 'completo').length;
  const today = format(new Date(), 'EEEE, d MMMM', { locale: ptBR });

  // Calculate streak
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    if (sortedLogs.some(l => l.date === dateStr)) {
      streak++;
    } else if (i > 0) break;
  }

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold">
          Olá, {user?.full_name?.split(' ')[0] || 'Aluno'} 💪
        </h1>
        <p className="text-muted-foreground capitalize mt-1">{today}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Flame className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-display font-bold">{streak}</p>
            <p className="text-xs text-muted-foreground">Dias seguidos</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Dumbbell className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-display font-bold">{completedWorkouts}</p>
            <p className="text-xs text-muted-foreground">Treinos</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Calendar className="w-6 h-6 text-accent mx-auto mb-2" />
            <p className="text-2xl font-display font-bold">{activePlan?.workouts?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Divisões</p>
          </CardContent>
        </Card>
      </div>

      {activePlan ? (
        <Card className="border-0 shadow-sm overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-primary to-accent pb-6">
            <CardTitle className="text-white text-lg font-display">{activePlan.name}</CardTitle>
            <p className="text-white/80 text-sm mt-1">
              {activePlan.type === 'por_periodo'
                ? `${activePlan.start_date ? format(new Date(activePlan.start_date), 'dd/MM') : ''} - ${activePlan.end_date ? format(new Date(activePlan.end_date), 'dd/MM') : ''}`
                : `${activePlan.current_executions || 0}/${activePlan.total_executions} execuções`
              }
            </p>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            {activePlan.workouts?.map((workout) => (
              <Link key={workout.label} to={`/meu-treino?plan=${activePlan.id}&workout=${workout.label}`}>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-display font-bold text-primary">
                      {workout.label}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{workout.name}</p>
                      <p className="text-xs text-muted-foreground">{workout.exercises?.length || 0} exercícios</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
            <Link to="/meu-treino">
              <Button className="w-full mt-2" size="lg">
                <Dumbbell className="w-4 h-4 mr-2" />
                Iniciar Treino
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Dumbbell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum cronograma ativo</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Aguarde seu instrutor definir seu treino</p>
          </CardContent>
        </Card>
      )}

      {logs.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-base font-display">Últimos Treinos</CardTitle>
              <Link to="/historico" className="text-sm text-primary font-medium">Ver todos</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {logs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">Treino {log.workout_label}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.date ? format(new Date(log.date), 'dd/MM/yyyy') : ''}
                    {log.duration_minutes ? ` • ${log.duration_minutes} min` : ''}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  log.status === 'completo' ? 'bg-green-100 text-green-700' :
                  log.status === 'parcial' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {log.status === 'completo' ? 'Completo' : log.status === 'parcial' ? 'Parcial' : 'Em andamento'}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}