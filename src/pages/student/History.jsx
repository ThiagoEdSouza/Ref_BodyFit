import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Dumbbell } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function History() {
  const { user } = useAuth();

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['my-history'],
    queryFn: () => base44.entities.WorkoutLog.filter({ student_id: user.id }, '-date', 100),
  });

  // Group logs by month
  const grouped = logs.reduce((acc, log) => {
    const month = log.date ? format(new Date(log.date), 'MMMM yyyy', { locale: ptBR }) : 'Sem data';
    if (!acc[month]) acc[month] = [];
    acc[month].push(log);
    return acc;
  }, {});

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Histórico</h1>
        <p className="text-muted-foreground text-sm">{logs.length} treinos registrados</p>
      </div>

      {logs.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhum treino registrado ainda</p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([month, monthLogs]) => (
          <div key={month}>
            <h2 className="text-sm font-medium text-muted-foreground mb-3 capitalize">{month}</h2>
            <div className="space-y-2">
              {monthLogs.map(log => {
                const completed = log.exercises_completed?.filter(e => e.status === 'completo').length || 0;
                const total = log.exercises_completed?.length || 0;
                return (
                  <Card key={log.id} className="border-0 shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm ${
                          log.status === 'completo' ? 'bg-green-100 text-green-700' :
                          log.status === 'parcial' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {log.workout_label}
                        </div>
                        <div>
                          <p className="text-sm font-medium">Treino {log.workout_label}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {log.date ? format(new Date(log.date), 'dd/MM') : ''}
                            </span>
                            {log.duration_minutes > 0 && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {log.duration_minutes} min
                              </span>
                            )}
                            {total > 0 && (
                              <span className="flex items-center gap-1">
                                <Dumbbell className="w-3 h-3" />
                                {completed}/{total}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Badge variant={log.status === 'completo' ? 'default' : 'secondary'} className="text-xs">
                        {log.status === 'completo' ? 'Completo' : log.status === 'parcial' ? 'Parcial' : 'Andamento'}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}