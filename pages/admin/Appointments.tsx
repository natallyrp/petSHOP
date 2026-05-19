import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, CalendarDays, Eye, User, Globe } from 'lucide-react';
import { PublicAppointment, AppointmentStatus } from '../../types';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';

type Status = AppointmentStatus;

interface AppointmentRow extends PublicAppointment {
  origin: 'admin' | 'client';
}

const statusConfig: Record<Status, { label: string; badge: 'yellow' | 'green' | 'red' }> = {
  pending: { label: 'Pendente', badge: 'yellow' },
  completed: { label: 'Concluído', badge: 'green' },
  cancelled: { label: 'Cancelado', badge: 'red' },
};

const SERVICES = [
  { id: 'banho-tosa', name: 'Banho & Tosa' },
  { id: 'consulta', name: 'Consulta Veterinária' },
  { id: 'petshop', name: 'Pet Shop' },
  { id: 'vacinacao', name: 'Vacinação' },
];

export default function Appointments() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');
  const [filterOrigin, setFilterOrigin] = useState<'all' | 'admin' | 'client'>('all');
  const [loading, setLoading] = useState(true);
  const [detailRow, setDetailRow] = useState<AppointmentRow | null>(null);

  const load = () => {
    const appointments = JSON.parse(localStorage.getItem('public_appointments') || '[]') as PublicAppointment[];
    const withOrigin: AppointmentRow[] = appointments.map(a => ({
      ...a,
      origin: 'client' as const,
    }));
    setRows(withOrigin.sort((a, b) => new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime()));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const matchSearch =
      r.client_name.toLowerCase().includes(search.toLowerCase()) ||
      r.animal_name.toLowerCase().includes(search.toLowerCase()) ||
      r.service_name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchOrigin = filterOrigin === 'all' || r.origin === filterOrigin;
    return matchSearch && matchStatus && matchOrigin;
  });

  const remove = (id: string) => {
    if (!confirm('Remover este agendamento?')) return;
    const appointments = JSON.parse(localStorage.getItem('public_appointments') || '[]') as PublicAppointment[];
    const filtered = appointments.filter(a => a.id !== id);
    localStorage.setItem('public_appointments', JSON.stringify(filtered));
    setDetailRow(null);
    load();
  };

  const updateStatus = (id: string, newStatus: Status) => {
    const appointments = JSON.parse(localStorage.getItem('public_appointments') || '[]') as PublicAppointment[];
    const idx = appointments.findIndex(a => a.id === id);
    if (idx !== -1) {
      appointments[idx].status = newStatus;
      localStorage.setItem('public_appointments', JSON.stringify(appointments));
      setDetailRow(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Agendamentos</h2>
          <p className="text-sm text-gray-400">{rows.length} agendamentos no total</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-48 max-w-sm">
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar por cliente, animal ou serviço..." />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value as Status | 'all')}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
        >
          <option value="all">Todos os status</option>
          <option value="pending">Pendente</option>
          <option value="completed">Concluído</option>
          <option value="cancelled">Cancelado</option>
        </select>
        <select
          value={filterOrigin}
          onChange={e => setFilterOrigin(e.target.value as 'all' | 'admin' | 'client')}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
        >
          <option value="all">Todas as origens</option>
          <option value="admin">Admin</option>
          <option value="client">Cliente</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<CalendarDays size={28} />} title="Nenhum agendamento encontrado" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Data / Hora</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Cliente / Animal</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Serviço</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(r => {
                  const sc = statusConfig[r.status];
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                        <p className="text-xs text-gray-400">{r.time?.slice(0, 5)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{r.client_name}</p>
                        <p className="text-xs text-gray-400">{r.animal_name}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500 hidden md:table-cell">{r.service_name}</td>
                      <td className="px-6 py-4">
                        <Badge label={sc.label} variant={sc.badge} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setDetailRow(r)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Ver detalhes"
                          >
                            <Eye size={15} />
                          </button>
                          <button onClick={() => remove(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {detailRow && (
        <Modal title="Detalhes do Agendamento" onClose={() => setDetailRow(null)}>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Cliente</p>
                <p className="text-sm font-medium text-gray-800">{detailRow.client_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Animal</p>
                <p className="text-sm font-medium text-gray-800">{detailRow.animal_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Serviço</p>
                <p className="text-sm font-medium text-gray-800">{detailRow.service_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Data / Hora</p>
                <p className="text-sm font-medium text-gray-800">{new Date(detailRow.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {detailRow.time?.slice(0, 5)}</p>
              </div>
            </div>

            {detailRow.client_phone && (
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Telefone</p>
                  <p className="text-sm text-gray-700">{detailRow.client_phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Email</p>
                  <p className="text-sm text-gray-700">{detailRow.client_email || '-'}</p>
                </div>
              </div>
            )}

            {detailRow.notes && (
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-0.5">Observações</p>
                <p className="text-sm text-gray-700">{detailRow.notes}</p>
              </div>
            )}

            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2">Alterar status</p>
              <div className="flex gap-2">
                {(['pending', 'completed', 'cancelled'] as Status[]).map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(detailRow.id, s)}
                    disabled={detailRow.status === s}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-colors border ${
                      detailRow.status === s
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {statusConfig[s].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
