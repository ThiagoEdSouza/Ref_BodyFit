import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2, GripVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CreatePlan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedStudent = urlParams.get('student') || '';

  const [form, setForm] = useState({
    name: '',
    student_id: preSelectedStudent,
    type: 'por_periodo',
    start_date: '',
    end_date: '',
    total_executions: '',
    notes: '',
    workouts: [{ label: 'A', name: 'Treino A', exercises: [] }],
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'aluno', instructor_id: user.id }),
  });

  const { data: exercises = [] } = useQuery({
    queryKey: ['exercises'],
    queryFn: () => base44.entities.Exercise.filter({ instructor_id: user.id }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TrainingPlan.create(data),
    onSuccess: () => navigate('/cronogramas'),
  });

  const addWorkout = () => {
    const labels = 'ABCDEFGH';
    const nextIndex = form.workouts.length;
    if (nextIndex >= 8) return;
    const label = labels[nextIndex];
    setForm(prev => ({
      ...prev,
      workouts: [...prev.workouts, { label, name: `Treino ${label}`, exercises: [] }]
    }));
  };

  const removeWorkout = (index) => {
    setForm(prev => ({
      ...prev,
      workouts: prev.workouts.filter((_, i) => i !== index)
    }));
  };

  const addExerciseToWorkout = (workoutIndex) => {
    setForm(prev => {
      const workouts = [...prev.workouts];
      workouts[workoutIndex] = {
        ...workouts[workoutIndex],
        exercises: [...workouts[workoutIndex].exercises, {
          exercise_id: '', exercise_name: '', sets: 3, reps: '12', rest_seconds: 60, notes: '', order: workouts[workoutIndex].exercises.length
        }]
      };
      return { ...prev, workouts };
    });
  };

  const updateExercise = (wIdx, eIdx, field, value) => {
    setForm(prev => {
      const workouts = [...prev.workouts];
      const exercises = [...workouts[wIdx].exercises];
      exercises[eIdx] = { ...exercises[eIdx], [field]: value };
      if (field === 'exercise_id') {
        const ex = (prev._exercises || []).find(e => e.id === value);
        exercises[eIdx].exercise_name = ex?.name || '';
      }
      workouts[wIdx] = { ...workouts[wIdx], exercises };
      return { ...prev, workouts };
    });
  };

  const removeExercise = (wIdx, eIdx) => {
    setForm(prev => {
      const workouts = [...prev.workouts];
      workouts[wIdx] = {
        ...workouts[wIdx],
        exercises: workouts[wIdx].exercises.filter((_, i) => i !== eIdx)
      };
      return { ...prev, workouts };
    });
  };

  const handleSubmit = () => {
    if (!form.name || !form.student_id) return;
    const data = {
      name: form.name,
      student_id: form.student_id,
      instructor_id: user.id,
      type: form.type,
      start_date: form.start_date || undefined,
      end_date: form.end_date || undefined,
      total_executions: form.total_executions ? Number(form.total_executions) : undefined,
      notes: form.notes,
      status: 'ativo',
      workouts: form.workouts.map(w => ({
        ...w,
        exercises: w.exercises.map((e, i) => ({ ...e, order: i }))
      })),
    };
    createMutation.mutate(data);
  };

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      <h1 className="text-2xl font-display font-bold">Novo Cronograma</h1>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 space-y-4">
          <div>
            <Label>Nome do Cronograma *</Label>
            <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: Hipertrofia - Fase 1" />
          </div>
          <div>
            <Label>Aluno *</Label>
            <Select value={form.student_id} onValueChange={v => setForm({...form, student_id: v})}>
              <SelectTrigger><SelectValue placeholder="Selecione o aluno" /></SelectTrigger>
              <SelectContent>
                {students.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.full_name || s.email}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Tipo de Cronograma</Label>
            <Select value={form.type} onValueChange={v => setForm({...form, type: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="por_periodo">Por Período (data inicial e final)</SelectItem>
                <SelectItem value="por_execucao">Por Execução (quantidade de conclusões)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {form.type === 'por_periodo' ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data Inicial</Label>
                <Input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} />
              </div>
              <div>
                <Label>Data Final</Label>
                <Input type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} />
              </div>
            </div>
          ) : (
            <div>
              <Label>Total de Execuções</Label>
              <Input type="number" value={form.total_executions} onChange={e => setForm({...form, total_executions: e.target.value})} placeholder="Ex: 20" />
            </div>
          )}
          <div>
            <Label>Observações</Label>
            <Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold">Treinos</h2>
          <Button variant="outline" size="sm" onClick={addWorkout}>
            <Plus className="w-4 h-4 mr-1" /> Adicionar Treino
          </Button>
        </div>

        {form.workouts.map((workout, wIdx) => (
          <Card key={wIdx} className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-display font-bold text-primary text-lg">
                    {workout.label}
                  </div>
                  <Input
                    value={workout.name}
                    onChange={e => {
                      const workouts = [...form.workouts];
                      workouts[wIdx] = { ...workouts[wIdx], name: e.target.value };
                      setForm({ ...form, workouts });
                    }}
                    className="max-w-[200px] font-medium"
                  />
                </div>
                {form.workouts.length > 1 && (
                  <Button variant="ghost" size="sm" onClick={() => removeWorkout(wIdx)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {workout.exercises.map((ex, eIdx) => (
                <div key={eIdx} className="p-3 bg-muted/50 rounded-xl space-y-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
                    <Select
                      value={ex.exercise_id}
                      onValueChange={v => {
                        const found = exercises.find(e => e.id === v);
                        updateExercise(wIdx, eIdx, 'exercise_id', v);
                        if (found) updateExercise(wIdx, eIdx, 'exercise_name', found.name);
                      }}
                    >
                      <SelectTrigger className="flex-1"><SelectValue placeholder="Selecione exercício" /></SelectTrigger>
                      <SelectContent>
                        {exercises.map(e => (
                          <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="sm" onClick={() => removeExercise(wIdx, eIdx)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label className="text-xs">Séries</Label>
                      <Input type="number" value={ex.sets} onChange={e => updateExercise(wIdx, eIdx, 'sets', Number(e.target.value))} />
                    </div>
                    <div>
                      <Label className="text-xs">Repetições</Label>
                      <Input value={ex.reps} onChange={e => updateExercise(wIdx, eIdx, 'reps', e.target.value)} placeholder="12" />
                    </div>
                    <div>
                      <Label className="text-xs">Descanso (s)</Label>
                      <Input type="number" value={ex.rest_seconds} onChange={e => updateExercise(wIdx, eIdx, 'rest_seconds', Number(e.target.value))} />
                    </div>
                  </div>
                  <Input
                    value={ex.notes}
                    onChange={e => updateExercise(wIdx, eIdx, 'notes', e.target.value)}
                    placeholder="Observações do exercício..."
                    className="text-sm"
                  />
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => addExerciseToWorkout(wIdx)}>
                <Plus className="w-4 h-4 mr-1" /> Adicionar Exercício
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button onClick={handleSubmit} className="w-full" size="lg" disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Salvando...' : 'Criar Cronograma'}
      </Button>
    </div>
  );
}