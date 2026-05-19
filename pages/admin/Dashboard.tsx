import { useEffect, useState } from 'react';
import { Users, PawPrint, CalendarDays, ShoppingCart, TrendingUp, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Stats {
  clients: number;
  animals: number;
  todayAppointments: number;
  todaySales: number;
  monthSalesTotal: number;
  pendingAppointments: number;
}

interface RecentAppointment {
  id: string;
  date: string;
  time: string;
  status: string;
  client?: { name: string };
  animal?: { name: string };
  service?: { name: string };
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    clients: 0, animals: 0, todayAppointments: 0,
    todaySales: 0, monthSalesTotal: 0, pendingAppointments: 0,
  });
  const [recent, setRecent] = useState<RecentAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0];
      const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

      const [
        { count: clients },
        { count: animals },
        { count: todayAppts },
        { count: pendingAppts },
        { count: todaySales },
        { data: monthlySales },
        { data: recentAppts },
      ] = await Promise.all([
        supabase.from('clients').select('*', { count: 'exact', head: true }),
        supabase.from('animals').select('*', { count: 'exact', head: true }),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('date', today),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('sales').select('*', { count: 'exact', head: true }).eq('date', today),
        supabase.from('sales').select('total').gte('date', firstOfMonth).neq('status', 'cancelled'),
        supabase.from('appointments')
          .select('id, date, time, status, client:clients(name), animal:animals(name), service:services(name)')
          .order('date', { ascending: false })
          .order('time', { ascending: false })
          .limit(5),
      ]);

      const monthTotal = (monthlySales || []).reduce((s: number, r: { total: number }) => s + (r.total || 0), 0);

      setStats({
        clients: clients || 0,
        animals: animals || 0,
        todayAppointments: todayAppts || 0,
        todaySales: todaySales || 0,
        monthSalesTotal: monthTotal,
        pendingAppointments: pendingAppts || 0,
      });
      setRecent((recentAppts as unknown as RecentAppointment[]) || []);
      setLoading(false);
    }
    load();
  }, []);

  const cards = [
    { label: 'Clientes', value: stats.clients, icon: <Users size={20} />, color: 'blue', sub: 'cadastrados' },
    { label: 'Animais', value: stats.animals, icon: <PawPrint size={20} />, color: 'green', sub: 'cadastrados' },
    { label: 'Agendamentos Hoje', value: stats.todayAppointments, icon: <CalendarDays size={20} />, color: 'amber', sub: `${stats.pendingAppointments} pendentes` },
    { label: 'Vendas Hoje', value: stats.todaySales, icon: <ShoppingCart size={20} />, color: 'emerald', sub: 'transações' },
    { label: 'Faturamento Mensal', value: `R$ ${stats.monthSalesTotal.toFixed(2).replace('.', ',')}`, icon: <TrendingUp size={20} />, color: 'teal', sub: 'no mês atual' },
    { label: 'Pendentes', value: stats.pendingAppointments, icon: <Clock size={20} />, color: 'orange', sub: 'aguardando' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    teal: 'bg-teal-50 text-teal-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  const statusLabel: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Pendente', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    completed: { label: 'Concluído', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    cancelled: { label: 'Cancelado', cls: 'bg-red-50 text-red-700 border-red-200' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Visão Geral</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:shadow-gray-100 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[card.color]}`}>
                {card.icon}
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-gray-800">Agendamentos Recentes</h3>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-400">Nenhum agendamento encontrado.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recent.map(a => (
              <div key={a.id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {(a.client as unknown as { name: string })?.name || '-'} — {(a.animal as unknown as { name: string })?.name || '-'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {(a.service as unknown as { name: string })?.name || 'Serviço'} · {new Date(a.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {a.time?.slice(0, 5)}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusLabel[a.status]?.cls}`}>
                  {statusLabel[a.status]?.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
