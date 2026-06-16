import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, ClipboardList, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function TrainingPlans() {
  const { user } = useAuth();

  const { data: plans = [] } = useQuery({
    queryKey: ['plans-all'],
    queryFn: () => base44.entities.TrainingPlan.filter({ instructor_id: user.id }, '-created_date'),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'aluno', instructor_id: user.id }),
  });

  const getStudentName = (id) => students.find(s => s.id === id)?.full_name || 'Aluno';

  const statusColors = {
    ativo: 'bg-green-100 text-green-700',
    pausado: 'bg-yellow-100 text-yellow-700',
    concluido: 'bg-blue-100 text-blue-700',
    expirado: 'bg-red-100 text-red-700',
  };

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Cronogramas</h1>
          <p className="text-muted-foreground text-sm">{plans.length} cronogramas criados</p>
        </div>
        <Link to="/cronogramas/novo">
          <Button><Plus className="w-4 h-4 mr-2" />Novo</Button>
        </Link>
      </div>

      {plans.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <ClipboardList className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhum cronograma criado</p>
            <Link to="/cronogramas/novo">
              <Button variant="outline" className="mt-4">Criar primeiro cronograma</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {plans.map(plan => (
            <Link key={plan.id} to={`/cronogramas/${plan.id}`}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <ClipboardList className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{plan.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {getStudentName(plan.student_id)} • {plan.workouts?.length || 0} treinos •{' '}
                        {plan.type === 'por_periodo' ? 'Por período' : 'Por execução'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs ${statusColors[plan.status] || ''}`}>{plan.status}</Badge>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}