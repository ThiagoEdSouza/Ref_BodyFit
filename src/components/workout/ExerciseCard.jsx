import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, CircleDot, Clock, Repeat, Layers } from 'lucide-react';
import RestTimer from '@/components/workout/RestTimer';
import MuscleIndicator from '@/components/workout/MuscleIndicator';

const MUSCLE_LABELS = {
  peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps',
  triceps: 'Tríceps', antebraco: 'Antebraço', abdomen: 'Abdômen',
  quadriceps: 'Quadríceps', posterior: 'Posterior', gluteos: 'Glúteos',
  panturrilha: 'Panturrilha', corpo_inteiro: 'Corpo Inteiro', cardio: 'Cardio'
};

export default function ExerciseCard({ exerciseConfig, exerciseData, completionStatus, onToggleCompletion }) {
  if (!exerciseConfig) return null;

  const name = exerciseData?.name || exerciseConfig.exercise_name || 'Exercício';
  const muscleGroup = exerciseData?.muscle_group;

  return (
    <div className="space-y-4">
      {/* Video */}
      {exerciseData?.video_url && (
        <div className="rounded-2xl overflow-hidden bg-black aspect-video">
          <video
            src={exerciseData.video_url}
            controls
            className="w-full h-full object-contain"
            poster={exerciseData.thumbnail_url}
          />
        </div>
      )}

      {/* Exercise Name & Info */}
      <div>
        <h2 className="text-xl font-display font-bold">{name}</h2>
        {muscleGroup && (
          <Badge variant="secondary" className="mt-2">{MUSCLE_LABELS[muscleGroup] || muscleGroup}</Badge>
        )}
      </div>

      {/* Sets, Reps, Rest */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Layers className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{exerciseConfig.sets || 0}</p>
            <p className="text-xs text-muted-foreground">Séries</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Repeat className="w-5 h-5 text-accent mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{exerciseConfig.reps || '0'}</p>
            <p className="text-xs text-muted-foreground">Repetições</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 text-orange-500 mx-auto mb-1" />
            <p className="text-xl font-display font-bold">{exerciseConfig.rest_seconds || 0}s</p>
            <p className="text-xs text-muted-foreground">Descanso</p>
          </CardContent>
        </Card>
      </div>

      {/* Rest Timer */}
      <RestTimer defaultSeconds={exerciseConfig.rest_seconds || 60} />

      {/* Muscle Indicator */}
      {muscleGroup && <MuscleIndicator muscleGroup={muscleGroup} />}

      {/* Instructions */}
      {exerciseData?.instructions && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-2">Instruções</p>
            <p className="text-sm text-muted-foreground whitespace-pre-line">{exerciseData.instructions}</p>
          </CardContent>
        </Card>
      )}

      {/* Notes from instructor */}
      {exerciseConfig.notes && (
        <Card className="border-0 shadow-sm bg-primary/5">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-1">Obs. do Instrutor</p>
            <p className="text-sm text-muted-foreground">{exerciseConfig.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Completion Toggle */}
      <div className="flex gap-2">
        <Button
          variant={completionStatus === 'completo' ? 'default' : 'outline'}
          className={`flex-1 ${completionStatus === 'completo' ? 'bg-green-600 hover:bg-green-700' : ''}`}
          onClick={() => onToggleCompletion(completionStatus === 'completo' ? null : 'completo')}
        >
          <Check className="w-4 h-4 mr-2" />
          Completo
        </Button>
        <Button
          variant={completionStatus === 'parcial' ? 'default' : 'outline'}
          className={`flex-1 ${completionStatus === 'parcial' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}`}
          onClick={() => onToggleCompletion(completionStatus === 'parcial' ? null : 'parcial')}
        >
          <CircleDot className="w-4 h-4 mr-2" />
          Parcial
        </Button>
      </div>
    </div>
  );
}