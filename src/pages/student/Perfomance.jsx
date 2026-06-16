import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Flame, Target, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from 'recharts';
import { format, subDays, startOfWeek, endOfWeek, eachWeekOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Performance() {
  const { user } = useAuth();

  const { data: logs = [] } = useQuery({
    queryKey: ['my-perf-logs'],
    queryFn: () => base44.entities.WorkoutLog.filter({ student_id: user.id }, '-date', 200),
  });

  const stats = useMemo(() => {
    const totalWorkouts = logs.length;
    const completedWorkouts = logs.filter(l => l.status === 'completo').length;
    const totalMinutes = logs.reduce((sum, l) => sum + (l.duration_minutes || 0), 0);
    const completionRate = totalWorkouts > 0 ? Math.round((completedWorkouts / totalWorkouts) * 100) : 0;

    // Weekly data for chart
    const last8Weeks = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = startOfWeek(subDays(new Date(), i * 7), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const weekLogs = logs.filter(l => {
        if (!l.date) return false;
        const d = new Date(l.date);
        return d >= weekStart && d <= weekEnd;
      });
      last8Weeks.push({
        week: format(weekStart, 'dd/MM'),
        treinos: weekLogs.length,
        completos: weekLogs.filter(l => l.status === 'completo').length,
      });
    }

    // Muscle group distribution
    const muscleCount = {};
    logs.forEach(l => {
      l.exercises_completed?.forEach(ex => {
        if (ex.status !== 'nao_realizado') {
          muscleCount[ex.exercise_name] = (muscleCount[ex.exercise_name] || 0) + 1;
        }
      });
    });

    return { totalWorkouts, completedWorkouts, totalMinutes, completionRate, weeklyData: last8Weeks, muscleCount };
  }, [logs]);

  const summaryCards = [
    { label: 'Total de Treinos', value: stats.totalWorkouts, icon: BarChart3, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Completos', value: stats.completedWorkouts, icon: Target, color: 'text-green-500', bg: 'bg-green-100' },
    { label: 'Taxa de Conclusão', value: `${stats.completionRate}%`, icon: TrendingUp, color: 'text-accent', bg: 'bg-accent/10' },
    { label: 'Tempo Total', value: `${Math.round(stats.totalMinutes / 60)}h`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-100' },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold">Desempenho</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mb-2`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className="text-xl font-display font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-display">Treinos por Semana</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData}>
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="treinos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completos" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {logs.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-display">Últimos 30 dias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 30 }, (_, i) => {
                const d = subDays(new Date(), 29 - i);
                const dateStr = format(d, 'yyyy-MM-dd');
                const dayLogs = logs.filter(l => l.date === dateStr);
                const hasComplete = dayLogs.some(l => l.status === 'completo');
                const hasPartial = dayLogs.some(l => l.status === 'parcial' || l.status === 'em_andamento');
                return (
                  <div
                    key={i}
                    title={format(d, 'dd/MM')}
                    className={`w-6 h-6 rounded-sm text-[9px] flex items-center justify-center font-medium ${
                      hasComplete ? 'bg-green-500 text-white' :
                      hasPartial ? 'bg-yellow-400 text-white' :
                      'bg-muted text-muted-foreground/50'
                    }`}
                  >
                    {d.getDate()}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500" /> Completo</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-yellow-400" /> Parcial</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-muted" /> Sem treino</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}