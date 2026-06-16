import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Settings as SettingsIcon, Upload, Palette, Save, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  const { data: settingsArr = [] } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.filter({ instructor_id: user.id }),
  });

  const existingSettings = settingsArr[0];

  const [form, setForm] = useState({
    app_name: '',
    primary_color: '#1d72b8',
    secondary_color: '#0ea5e9',
    background_color: '#f8fafc',
    welcome_message: '',
    logo_url: '',
  });

  useEffect(() => {
    if (existingSettings) {
      setForm({
        app_name: existingSettings.app_name || '',
        primary_color: existingSettings.primary_color || '#1d72b8',
        secondary_color: existingSettings.secondary_color || '#0ea5e9',
        background_color: existingSettings.background_color || '#f8fafc',
        welcome_message: existingSettings.welcome_message || '',
        logo_url: existingSettings.logo_url || '',
      });
    }
  }, [existingSettings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existingSettings) {
        return base44.entities.AppSettings.update(existingSettings.id, data);
      }
      return base44.entities.AppSettings.create({ ...data, instructor_id: user.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-settings'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, logo_url: file_url }));
  };

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Configurações</h1>
        <p className="text-muted-foreground text-sm">Personalize a aparência do app</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <SettingsIcon className="w-4 h-4" /> Geral
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Nome do App</Label>
            <Input value={form.app_name} onChange={e => setForm({...form, app_name: e.target.value})} placeholder="BodyFit Planner" />
          </div>
          <div>
            <Label>Mensagem de Boas-vindas</Label>
            <Textarea value={form.welcome_message} onChange={e => setForm({...form, welcome_message: e.target.value})} placeholder="Bem-vindo ao seu treino!" rows={3} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="w-4 h-4" /> Logo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            {form.logo_url ? (
              <img src={form.logo_url} alt="Logo" className="w-20 h-20 rounded-2xl object-contain bg-muted p-2" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground text-xs">
                Sem logo
              </div>
            )}
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted transition-colors text-sm">
                <Upload className="w-4 h-4" /> Carregar Logo
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="w-4 h-4" /> Cores
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Cor Primária</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={form.primary_color} onChange={e => setForm({...form, primary_color: e.target.value})} className="w-10 h-10 rounded-lg cursor-pointer border-0" />
                <Input value={form.primary_color} onChange={e => setForm({...form, primary_color: e.target.value})} className="text-xs" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Cor Secundária</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={form.secondary_color} onChange={e => setForm({...form, secondary_color: e.target.value})} className="w-10 h-10 rounded-lg cursor-pointer border-0" />
                <Input value={form.secondary_color} onChange={e => setForm({...form, secondary_color: e.target.value})} className="text-xs" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Fundo</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={form.background_color} onChange={e => setForm({...form, background_color: e.target.value})} className="w-10 h-10 rounded-lg cursor-pointer border-0" />
                <Input value={form.background_color} onChange={e => setForm({...form, background_color: e.target.value})} className="text-xs" />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border" style={{ backgroundColor: form.background_color }}>
            <p className="text-sm font-medium mb-2" style={{ color: form.primary_color }}>Pré-visualização</p>
            <div className="flex gap-2">
              <div className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: form.primary_color }}>Botão Primário</div>
              <div className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: form.secondary_color }}>Botão Secundário</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={() => saveMutation.mutate(form)} className="w-full" size="lg" disabled={saveMutation.isPending}>
        {saved ? <><Check className="w-4 h-4 mr-2" /> Salvo!</> : <><Save className="w-4 h-4 mr-2" /> Salvar Configurações</>}
      </Button>
    </div>
  );
}