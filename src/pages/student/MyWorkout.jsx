import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dumbbell, ChevronRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyWorkout() {
  const { user } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const planParam = urlParams.get('plan');
  const workoutParam = urlParams.get('workout');

  const { data: plans = [] } = useQuery({
    queryKey: ['my-active-plans'],
    queryFn: () => base44.entities.TrainingPlan.filter({ student_id: user.id, status: 'ativo' }),
  });

  const activePlan = planParam ? plans.find(p => p.id === planParam) : plans[0];

  if (!activePlan) {
    return (
      <div className="p-4 lg:p-8 max-w-3xl mx-auto">
        <h1 className="text-2xl font-display font-bold mb-6">Meu Treino</h1>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Dumbbell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum treino ativo</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Aguarde seu instrutor definir seu cronograma</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">{activePlan.name}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {activePlan.type === 'por_periodo'
            ? `Período: ${activePlan.start_date || ''} a ${activePlan.end_date || ''}`
            : `${activePlan.current_executions || 0}/${activePlan.total_executions} execuções`
          }
        </p>
      </div>

      <div className="space-y-3">
        {activePlan.workouts?.map((workout) => (
          <Link key={workout.label} to={`/treino-execucao?plan=${activePlan.id}&workout=${workout.label}`}>
            <Card className="border-0 shadow-sm hover:shadow-md transition-all cursor-pointer mb-3">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center font-display font-bold text-white text-xl shadow-lg shadow-primary/20">
                      {workout.label}
                    </div>
                    <div>
                      <p className="font-medium">{workout.name}</p>
                      <p className="text-sm text-muted-foreground">{workout.exercises?.length || 0} exercícios</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost">
                    <Play className="w-4 h-4 mr-1" /> Iniciar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {activePlan.notes && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground font-medium mb-1">Observações do Instrutor:</p>
            <p className="text-sm">{activePlan.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}