import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Dumbbell, CreditCard, BarChart3, ClipboardList, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function StudentDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const studentId = window.location.pathname.split('/').pop();
  const navigate = useNavigate();

  const { data: students = [] } = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => base44.entities.User.filter({ role: 'aluno' }),
  });
  const student = students.find(s => s.id === studentId);

  const { data: plans = [] } = useQuery({
    queryKey: ['plans-student', studentId],
    queryFn: () => base44.entities.TrainingPlan.filter({ student_id: studentId }),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['logs-student', studentId],
    queryFn: () => base44.entities.WorkoutLog.filter({ student_id: studentId }, '-date', 50),
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments-student', studentId],
    queryFn: () => base44.entities.Payment.filter({ student_id: studentId }, '-due_date', 20),
  });

  if (!student) return (
    <div className="p-8 text-center text-muted-foreground">Carregando...</div>
  );

  const completedLogs = logs.filter(l => l.status === 'completo').length;
  const activePlan = plans.find(p => p.status === 'ativo');

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      <button onClick={() => navigate('/alunos')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-display font-bold text-2xl">
          {student.avatar_url ? (
            <img src={student.avatar_url} alt="" className="w-16 h-16 rounded-2xl object-cover" />
          ) : (
            (student.full_name || 'A')[0].toUpperCase()
          )}
        </div>
        <div>
          <h1 className="text-xl font-display font-bold">{student.full_name}</h1>
          <p className="text-sm text-muted-foreground">{student.email}</p>
          <div className="flex gap-2 mt-1">
            {student.goal && <Badge variant="outline" className="text-xs">{student.goal}</Badge>}
            {student.weight_kg && <Badge variant="secondary" className="text-xs">{student.weight_kg}kg</Badge>}
            {student.height_cm && <Badge variant="secondary" className="text-xs">{student.height_cm}cm</Badge>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-display font-bold">{completedLogs}</p>
            <p className="text-xs text-muted-foreground">Treinos Completos</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-display font-bold">{plans.length}</p>
            <p className="text-xs text-muted-foreground">Cronogramas</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-display font-bold">{payments.filter(p => p.status === 'pago').length}</p>
            <p className="text-xs text-muted-foreground">Pagamentos</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="treinos">
        <TabsList className="w-full">
          <TabsTrigger value="treinos" className="flex-1">Treinos</TabsTrigger>
          <TabsTrigger value="historico" className="flex-1">Histórico</TabsTrigger>
          <TabsTrigger value="pagamentos" className="flex-1">Pagamentos</TabsTrigger>
        </TabsList>

        <TabsContent value="treinos" className="mt-4 space-y-3">
          <Link to={`/cronogramas/novo?student=${studentId}`}>
            <Button variant="outline" className="w-full">
              <Plus className="w-4 h-4 mr-2" /> Criar Novo Cronograma
            </Button>
          </Link>
          {plans.map(plan => (
            <Link key={plan.id} to={`/cronogramas/${plan.id}`}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-all cursor-pointer mt-2">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-primary" />
                      <p className="font-medium text-sm">{plan.name}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {plan.workouts?.length || 0} treinos • {plan.type === 'por_periodo' ? 'Por período' : 'Por execução'}
                    </p>
                  </div>
                  <Badge variant={plan.status === 'ativo' ? 'default' : 'secondary'} className="text-xs">
                    {plan.status}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </TabsContent>

        <TabsContent value="historico" className="mt-4 space-y-2">
          {logs.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Nenhum treino registrado</p>
          ) : logs.map(log => (
            <Card key={log.id} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Treino {log.workout_label}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.date ? format(new Date(log.date), 'dd/MM/yyyy') : ''}
                    {log.duration_minutes ? ` • ${log.duration_minutes} min` : ''}
                  </p>
                </div>
                <Badge variant={log.status === 'completo' ? 'default' : 'secondary'} className="text-xs">
                  {log.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="pagamentos" className="mt-4 space-y-2">
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Nenhum pagamento registrado</p>
          ) : payments.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">R$ {p.amount?.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{p.month_ref} • Venc. {p.due_date ? format(new Date(p.due_date), 'dd/MM/yyyy') : ''}</p>
                </div>
                <Badge className={`text-xs ${
                  p.status === 'pago' ? 'bg-green-100 text-green-700' :
                  p.status === 'atrasado' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {p.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}