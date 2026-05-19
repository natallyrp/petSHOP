import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Scissors, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Service } from '../../types';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';

const emptyForm = { name: '', description: '', price: '', type: '', active: true };

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('name');
    setServices(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = services.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.type.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setModal('add'); };
  const openEdit = (s: Service) => {
    setForm({ name: s.name, description: s.description, price: s.price.toString(), type: s.type, active: s.active });
    setEditId(s.id); setError(''); setModal('edit');
  };

  const save = async () => {
    if (!form.name.trim()) { setError('Nome é obrigatório.'); return; }
    setSaving(true); setError('');
    const payload = { name: form.name, description: form.description, price: parseFloat(form.price) || 0, type: form.type, active: form.active };
    if (modal === 'add') {
      await supabase.from('services').insert(payload);
    } else {
      await supabase.from('services').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editId!);
    }
    setSaving(false); setModal(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Remover este serviço?')) return;
    await supabase.from('services').delete().eq('id', id);
    load();
  };

  const toggleActive = async (s: Service) => {
    await supabase.from('services').update({ active: !s.active }).eq('id', s.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Serviços</h2>
          <p className="text-sm text-gray-400">{services.length} serviços cadastrados</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Novo Serviço
        </button>
      </div>

      <div className="max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nome ou tipo..." />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Scissors size={28} />} title="Nenhum serviço encontrado" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(s => (
            <div key={s.id} className={`bg-white rounded-2xl border p-5 transition-all hover:shadow-md ${s.active ? 'border-gray-100' : 'border-gray-100 opacity-60'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
                  <Scissors size={18} />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggleActive(s)} className={`p-1.5 rounded-lg transition-colors ${s.active ? 'text-emerald-500 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-50'}`}>
                    {s.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                  </button>
                  <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(s.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{s.name}</h3>
              {s.type && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{s.type}</span>}
              {s.description && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{s.description}</p>}
              <p className="text-lg font-bold text-emerald-600 mt-3">R$ {s.price.toFixed(2).replace('.', ',')}</p>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Novo Serviço' : 'Editar Serviço'} onClose={() => setModal(null)}>
          <div className="p-6 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="Nome do serviço" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
                <input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input" placeholder="Ex: Estética, Veterinária" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Preço (R$)</label>
                <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="input" placeholder="0,00" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Descrição</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input" rows={3} placeholder="Descrição do serviço..." />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="active" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 text-emerald-500 rounded" />
              <label htmlFor="active" className="text-sm text-gray-700">Serviço ativo</label>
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
