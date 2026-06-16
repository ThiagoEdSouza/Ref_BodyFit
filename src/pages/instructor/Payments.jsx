import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, CreditCard, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Payments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ student_id: '', amount: '', due_date: '', month_ref: '', payment_method: '' });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.filter({ instructor_id: user.id }, '-due_date'),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'aluno', instructor_id: user.id }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Payment.create({ ...data, instructor_id: user.id }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['payments'] }); setShowForm(false); setForm({ student_id: '', amount: '', due_date: '', month_ref: '', payment_method: '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Payment.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payments'] }),
  });

  const getStudentName = (id) => students.find(s => s.id === id)?.full_name || 'Aluno';

  const pendingPayments = payments.filter(p => p.status === 'pendente' || p.status === 'atrasado');
  const paidPayments = payments.filter(p => p.status === 'pago');

  const totalReceived = paidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalPending = pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

  const markAsPaid = (payment) => {
    updateMutation.mutate({
      id: payment.id,
      data: { status: 'pago', paid_date: format(new Date(), 'yyyy-MM-dd') }
    });
  };

  const statusColors = {
    pendente: 'bg-yellow-100 text-yellow-700',
    pago: 'bg-green-100 text-green-700',
    atrasado: 'bg-red-100 text-red-700',
    cancelado: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Pagamentos</h1>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Nova Cobrança</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Cobrança</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Aluno</Label>
                <Select value={form.student_id} onValueChange={v => setForm({...form, student_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name || s.email}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Valor (R$)</Label>
                <Input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
              <div>
                <Label>Vencimento</Label>
                <Input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />
              </div>
              <div>
                <Label>Mês Referência</Label>
                <Input value={form.month_ref} onChange={e => setForm({...form, month_ref: e.target.value})} placeholder="Ex: 2025-01" />
              </div>
              <Button onClick={() => createMutation.mutate({ ...form, amount: Number(form.amount), status: 'pendente' })} className="w-full" disabled={createMutation.isPending}>
                Criar Cobrança
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-xl font-display font-bold">R$ {totalReceived.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Total Recebido</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center mb-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
            </div>
            <p className="text-xl font-display font-bold">R$ {totalPending.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Total Pendente</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pendentes">
        <TabsList className="w-full">
          <TabsTrigger value="pendentes" className="flex-1">Pendentes ({pendingPayments.length})</TabsTrigger>
          <TabsTrigger value="pagos" className="flex-1">Pagos ({paidPayments.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pendentes" className="mt-4 space-y-2">
          {pendingPayments.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Nenhum pagamento pendente</p>
          ) : pendingPayments.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{getStudentName(p.student_id)}</p>
                  <p className="text-xs text-muted-foreground">
                    R$ {p.amount?.toFixed(2)} • Venc. {p.due_date ? format(new Date(p.due_date), 'dd/MM/yyyy') : ''}
                    {p.month_ref ? ` • Ref: ${p.month_ref}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${statusColors[p.status]}`}>{p.status}</Badge>
                  <Button size="sm" variant="outline" onClick={() => markAsPaid(p)}>
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Pago
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="pagos" className="mt-4 space-y-2">
          {paidPayments.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Nenhum pagamento registrado</p>
          ) : paidPayments.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{getStudentName(p.student_id)}</p>
                  <p className="text-xs text-muted-foreground">
                    R$ {p.amount?.toFixed(2)} • Pago em {p.paid_date ? format(new Date(p.paid_date), 'dd/MM/yyyy') : ''}
                  </p>
                </div>
                <Badge className="text-xs bg-green-100 text-green-700">pago</Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}