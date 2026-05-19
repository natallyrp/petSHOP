import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Stethoscope } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Animal, Client } from '../../types';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';

interface AttendanceRow {
  id: string;
  animal_id: string;
  date: string;
  reason: string;
  diagnosis: string;
  treatment: string;
  notes: string;
  animal: Animal & { client: Client };
}

const emptyForm = {
  animal_id: '', date: new Date().toISOString().split('T')[0],
  reason: '', diagnosis: '', treatment: '', notes: '',
};

export default function Attendances() {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [animals, setAnimals] = useState<(Animal & { client: Client })[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const [{ data: att }, { data: anim }] = await Promise.all([
      supabase.from('attendances').select('*, animal:animals(*, client:clients(*))').order('date', { ascending: false }),
      supabase.from('animals').select('*, client:clients(name)').order('name'),
    ]);
    setRows((att as unknown as AttendanceRow[]) || []);
    setAnimals((anim as unknown as (Animal & { client: Client })[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r =>
    r.animal?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.animal?.client?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.reason.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setModal('add'); };
  const openEdit = (r: AttendanceRow) => {
    setForm({ animal_id: r.animal_id, date: r.date, reason: r.reason, diagnosis: r.diagnosis, treatment: r.treatment, notes: r.notes });
    setEditId(r.id); setError(''); setModal('edit');
  };

  const save = async () => {
    if (!form.animal_id) { setError('Selecione o animal.'); return; }
    if (!form.reason.trim()) { setError('Motivo é obrigatório.'); return; }
    setSaving(true); setError('');
    if (modal === 'add') {
      await supabase.from('attendances').insert(form);
    } else {
      await supabase.from('attendances').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editId!);
    }
    setSaving(false); setModal(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Remover este atendimento?')) return;
    await supabase.from('attendances').delete().eq('id', id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Atendimentos</h2>
          <p className="text-sm text-gray-400">{rows.length} registros</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Novo Atendimento
        </button>
      </div>

      <div className="max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por animal, tutor ou motivo..." />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Stethoscope size={28} />} title="Nenhum atendimento encontrado" />
      ) : (
        <div className="space-y-3">
          {filtered.map(r => (
            <div key={r.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-800">{r.animal?.name}</span>
                    <span className="text-gray-400">·</span>
                    <span className="text-sm text-gray-500">{(r.animal as unknown as { client: Client })?.client?.name}</span>
                    <span className="ml-auto text-xs text-gray-400">{new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Motivo</p>
                      <p className="text-gray-700">{r.reason || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Diagnóstico</p>
                      <p className="text-gray-700">{r.diagnosis || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Tratamento</p>
                      <p className="text-gray-700">{r.treatment || '-'}</p>
                    </div>
                  </div>
                  {r.notes && <p className="text-xs text-gray-400 mt-2 italic">{r.notes}</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => openEdit(r)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Novo Atendimento' : 'Editar Atendimento'} onClose={() => setModal(null)} size="lg">
          <div className="p-6 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Animal *</label>
                <select value={form.animal_id} onChange={e => setForm(f => ({ ...f, animal_id: e.target.value }))} className="input">
                  <option value="">Selecione o animal</option>
                  {animals.map(a => <option key={a.id} value={a.id}>{a.name} ({(a as unknown as { client: Client }).client?.name})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Data *</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Motivo *</label>
              <input value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} className="input" placeholder="Motivo do atendimento" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Diagnóstico</label>
              <textarea value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} className="input" rows={2} placeholder="Diagnóstico..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tratamento</label>
              <textarea value={form.treatment} onChange={e => setForm(f => ({ ...f, treatment: e.target.value }))} className="input" rows={2} placeholder="Tratamento prescrito..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Observações</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="input" rows={2} placeholder="Observações adicionais..." />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancelar</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white rounded-xl text-sm font-medium transition-colors">{saving ? 'Salvando...' : 'Salvar'}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
