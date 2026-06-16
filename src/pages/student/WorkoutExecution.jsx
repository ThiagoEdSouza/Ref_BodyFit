import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import ExerciseCard from '@/components/workout/ExerciseCard';

export default function WorkoutExecution() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const planId = urlParams.get('plan');
  const workoutLabel = urlParams.get('workout');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [completionMap, setCompletionMap] = useState({});
  const [logId, setLogId] = useState(null);
  const startTimeRef = useRef(Date.now());

  const { data: plans = [] } = useQuery({
    queryKey: ['plan-exec', planId],
    queryFn: () => base44.entities.TrainingPlan.filter({ student_id: user.id }),
  });

  const plan = plans.find(p => p.id === planId);
  const workout = plan?.workouts?.find(w => w.label === workoutLabel);
  const exerciseIds = workout?.exercises?.map(e => e.exercise_id) || [];

  const { data: allExercises = [] } = useQuery({
    queryKey: ['exercises-exec'],
    queryFn: () => base44.entities.Exercise.list(),
    enabled: exerciseIds.length > 0,
  });

  const createLogMutation = useMutation({
    mutationFn: (data) => base44.entities.WorkoutLog.create(data),
    onSuccess: (result) => setLogId(result.id),
  });

  const updateLogMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.WorkoutLog.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-logs'] }),
  });

  // Create log on mount
  useEffect(() => {
    if (planId && workoutLabel && !logId) {
      createLogMutation.mutate({
        student_id: user.id,
        plan_id: planId,
        workout_label: workoutLabel,
        date: format(new Date(), 'yyyy-MM-dd'),
        exercises_completed: [],
        status: 'em_andamento',
      });
    }
  }, [planId, workoutLabel]);

  if (!plan || !workout) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Treino não encontrado</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/meu-treino')}>Voltar</Button>
      </div>
    );
  }

  const exercisesList = workout.exercises || [];
  const currentExConfig = exercisesList[currentIndex];
  const currentExercise = allExercises.find(e => e.id === currentExConfig?.exercise_id);

  const toggleCompletion = (exerciseId, status) => {
    setCompletionMap(prev => ({
      ...prev,
      [exerciseId]: status,
    }));
  };

  const finishWorkout = async () => {
    const exercisesCompleted = exercisesList.map(ex => ({
      exercise_id: ex.exercise_id,
      exercise_name: ex.exercise_name,
      status: completionMap[ex.exercise_id] || 'nao_realizado',
      sets_completed: completionMap[ex.exercise_id] === 'completo' ? ex.sets : completionMap[ex.exercise_id] === 'parcial' ? Math.ceil(ex.sets / 2) : 0,
      sets_total: ex.sets,
    }));

    const allComplete = exercisesCompleted.every(e => e.status === 'completo');
    const anyComplete = exercisesCompleted.some(e => e.status !== 'nao_realizado');
    const duration = Math.round((Date.now() - startTimeRef.current) / 60000);

    if (logId) {
      await updateLogMutation.mutateAsync({
        id: logId,
        data: {
          exercises_completed: exercisesCompleted,
          status: allComplete ? 'completo' : anyComplete ? 'parcial' : 'em_andamento',
          duration_minutes: duration,
        }
      });
    }
    navigate('/meu-treino');
  };

  const totalExercises = exercisesList.length;
  const completedCount = Object.values(completionMap).filter(v => v === 'completo' || v === 'parcial').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-card/80 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <button onClick={() => navigate('/meu-treino')} className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <p className="font-display font-bold text-sm">Treino {workoutLabel}</p>
            <p className="text-xs text-muted-foreground">{currentIndex + 1} de {totalExercises}</p>
          </div>
          <div className="text-xs text-muted-foreground">{completedCount}/{totalExercises}</div>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-muted rounded-full mt-2 max-w-3xl mx-auto">
          <div
            className="h-1 bg-primary rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / totalExercises) * 100}%` }}
          />
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4">
        {currentExConfig && (
          <ExerciseCard
            exerciseConfig={currentExConfig}
            exerciseData={currentExercise}
            completionStatus={completionMap[currentExConfig.exercise_id]}
            onToggleCompletion={(status) => toggleCompletion(currentExConfig.exercise_id, status)}
          />
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Anterior
          </Button>

          {currentIndex < totalExercises - 1 ? (
            <Button
              onClick={() => setCurrentIndex(prev => Math.min(totalExercises - 1, prev + 1))}
              className="flex-1"
            >
              Próximo <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={finishWorkout} className="flex-1 bg-green-600 hover:bg-green-700">
              Finalizar Treino
            </Button>
          )}
        </div>

        {/* Exercise dots */}
        <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
          {exercisesList.map((ex, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${
                i === currentIndex ? 'bg-primary text-primary-foreground scale-110' :
                completionMap[ex.exercise_id] === 'completo' ? 'bg-green-500 text-white' :
                completionMap[ex.exercise_id] === 'parcial' ? 'bg-yellow-500 text-white' :
                'bg-muted text-muted-foreground'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}