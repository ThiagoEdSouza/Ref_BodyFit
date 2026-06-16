import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Dumbbell, Calendar, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function PlanDetail() {
  const planId = window.location.pathname.split('/').pop();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: plans = [] } = useQuery({
    queryKey: ['plan-detail', planId],
    queryFn: () => base44.entities.TrainingPlan.list(),
  });
  const plan = plans.find(p => p.id === planId);

  const { data: students = [] } = useQuery({
    queryKey: ['students-all'],
    queryFn: () => base44.entities.User.filter({ role: 'aluno' }),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['plan-logs', planId],
    queryFn: () => base44.entities.WorkoutLog.filter({ plan_id: planId }, '-date', 50),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TrainingPlan.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['plan-detail'] }),
  });

  if (!plan) return <div className="p-8 text-center text-muted-foreground">Carregando...</div>;

  const student = students.find(s => s.id === plan.student_id);
  const completedLogs = logs.filter(l => l.status === 'completo').length;

  const statusColors = {
    ativo: 'bg-green-100 text-green-700',
    pausado: 'bg-yellow-100 text-yellow-700',
    concluido: 'bg-blue-100 text-blue-700',
    expirado: 'bg-red-100 text-red-700',
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate('/cronogramas')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">{plan.name}</h1>
          <p className="text-sm text-muted-foreground">Aluno: {student?.full_name || 'Desconhecido'}</p>
        </div>
        <Select value={plan.status} onValueChange={v => updateMutation.mutate({ id: plan.id, data: { status: v } })}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ativo">Ativo</SelectItem>
            <SelectItem value="pausado">Pausado</SelectItem>
            <SelectItem value="concluido">Concluído</SelectItem>
            <SelectItem value="expirado">Expirado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Dumbbell className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{plan.workouts?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Treinos</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Target className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{completedLogs}</p>
            <p className="text-xs text-muted-foreground">Completos</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Calendar className="w-5 h-5 text-accent mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{plan.type === 'por_periodo' ? 'Período' : 'Execução'}</p>
            <p className="text-xs text-muted-foreground">Tipo</p>
          </CardContent>
        </Card>
      </div>

      {plan.type === 'por_periodo' && (plan.start_date || plan.end_date) && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex justify-between text-sm">
            <span>Início: {plan.start_date ? format(new Date(plan.start_date), 'dd/MM/yyyy') : '-'}</span>
            <span>Fim: {plan.end_date ? format(new Date(plan.end_date), 'dd/MM/yyyy') : '-'}</span>
          </CardContent>
        </Card>
      )}

      {plan.type === 'por_execucao' && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm">Progresso de execuções</span>
              <span className="text-sm font-medium">{plan.current_executions || 0}/{plan.total_executions || 0}</span>
            </div>
            <div className="h-2 bg-muted rounded-full">
              <div className="h-2 bg-primary rounded-full transition-all" style={{ width: `${plan.total_executions ? ((plan.current_executions || 0) / plan.total_executions) * 100 : 0}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-display font-bold">Treinos</h2>
        {plan.workouts?.map((workout) => (
          <Card key={workout.label} className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-display font-bold text-primary text-sm">
                  {workout.label}
                </div>
                {workout.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {workout.exercises?.map((ex, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                    <span>{ex.exercise_name || 'Exercício'}</span>
                    <span className="text-muted-foreground">{ex.sets}x{ex.reps} • {ex.rest_seconds}s</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {plan.notes && (
        <Card className="border-0 shadow-sm bg-primary/5">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-1">Observações</p>
            <p className="text-sm text-muted-foreground">{plan.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}