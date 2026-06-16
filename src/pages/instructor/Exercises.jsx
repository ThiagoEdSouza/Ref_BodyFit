import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Dumbbell, Play, Pencil, Trash2, Upload } from 'lucide-react';

const MUSCLE_GROUPS = {
  peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps',
  triceps: 'Tríceps', antebraco: 'Antebraço', abdomen: 'Abdômen',
  quadriceps: 'Quadríceps', posterior: 'Posterior', gluteos: 'Glúteos',
  panturrilha: 'Panturrilha', corpo_inteiro: 'Corpo Inteiro', cardio: 'Cardio'
};

const DIFFICULTIES = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };

export default function Exercises() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterMuscle, setFilterMuscle] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', muscle_group: '', difficulty: 'iniciante', equipment: '', instructions: '' });

  const { data: exercises = [], isLoading } = useQuery({
    queryKey: ['exercises'],
    queryFn: () => base44.entities.Exercise.filter({ instructor_id: user.id }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Exercise.create({ ...data, instructor_id: user.id }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['exercises'] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Exercise.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['exercises'] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Exercise.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exercises'] }),
  });

  const resetForm = () => {
    setForm({ name: '', description: '', muscle_group: '', difficulty: 'iniciante', equipment: '', instructions: '' });
    setEditing(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (!form.name || !form.muscle_group) return;
    if (editing) {
      updateMutation.mutate({ id: editing, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleEdit = (ex) => {
    setForm({ name: ex.name, description: ex.description || '', muscle_group: ex.muscle_group, difficulty: ex.difficulty || 'iniciante', equipment: ex.equipment || '', instructions: ex.instructions || '' });
    setEditing(ex.id);
    setShowForm(true);
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, video_url: file_url }));
  };

  const filtered = exercises.filter(ex => {
    const matchSearch = ex.name?.toLowerCase().includes(search.toLowerCase());
    const matchMuscle = filterMuscle === 'all' || ex.muscle_group === filterMuscle;
    return matchSearch && matchMuscle;
  });

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Exercícios</h1>
          <p className="text-muted-foreground text-sm">{exercises.length} exercícios cadastrados</p>
        </div>
        <Dialog open={showForm} onOpenChange={(v) => { if (!v) resetForm(); setShowForm(v); }}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Novo</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Exercício' : 'Novo Exercício'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Nome *</Label>
                <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: Supino Reto" />
              </div>
              <div>
                <Label>Grupo Muscular *</Label>
                <Select value={form.muscle_group} onValueChange={v => setForm({...form, muscle_group: v})}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(MUSCLE_GROUPS).map(([k,v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Dificuldade</Label>
                <Select value={form.difficulty} onValueChange={v => setForm({...form, difficulty: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(DIFFICULTIES).map(([k,v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Equipamento</Label>
                <Input value={form.equipment} onChange={e => setForm({...form, equipment: e.target.value})} placeholder="Ex: Barra, Halteres" />
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} />
              </div>
              <div>
                <Label>Instruções de Execução</Label>
                <Textarea value={form.instructions} onChange={e => setForm({...form, instructions: e.target.value})} rows={4} />
              </div>
              <div>
                <Label>Vídeo Demonstrativo</Label>
                <div className="mt-1">
                  <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer hover:border-primary transition-colors">
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {form.video_url ? 'Vídeo carregado ✓' : 'Carregar vídeo'}
                    </span>
                    <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                  </label>
                </div>
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                {editing ? 'Salvar Alterações' : 'Criar Exercício'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar exercício..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterMuscle} onValueChange={setFilterMuscle}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {Object.entries(MUSCLE_GROUPS).map(([k,v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Dumbbell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhum exercício encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(ex => (
            <Card key={ex.id} className="border-0 shadow-sm hover:shadow-md transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{ex.name}</p>
                    <Badge variant="secondary" className="text-xs mt-1">{MUSCLE_GROUPS[ex.muscle_group] || ex.muscle_group}</Badge>
                  </div>
                  {ex.video_url && <Play className="w-4 h-4 text-primary shrink-0" />}
                </div>
                {ex.equipment && <p className="text-xs text-muted-foreground">{ex.equipment}</p>}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" className="text-xs flex-1" onClick={() => handleEdit(ex)}>
                    <Pencil className="w-3 h-3 mr-1" /> Editar
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs text-destructive" onClick={() => deleteMutation.mutate(ex.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}