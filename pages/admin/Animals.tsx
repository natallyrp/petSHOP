import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, PawPrint } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Animal, Client } from '../../types';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';

interface AnimalWithClient extends Animal {
  client: Client;
}

const emptyForm = {
  client_id: '', name: '', species: '', breed: '',
  birth_date: '', weight: '', notes: '',
};

export default function Animals() {
  const [animals, setAnimals] = useState<AnimalWithClient[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const [{ data: animalsData }, { data: clientsData }] = await Promise.all([
      supabase.from('animals').select('*, client:clients(*)').order('name'),
      supabase.from('clients').select('id, name').order('name'),
    ]);
    setAnimals((animalsData as unknown as AnimalWithClient[]) || []);
    setClients(clientsData || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = animals.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.species.toLowerCase().includes(search.toLowerCase()) ||
    a.client?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setModal('add'); };
  const openEdit = (a: AnimalWithClient) => {
    setForm({
      client_id: a.client_id,
      name: a.name,
      species: a.species,
      breed: a.breed,
      birth_date: a.birth_date || '',
      weight: a.weight?.toString() || '',
      notes: a.notes,
    });
    setEditId(a.id);
    setError('');
    setModal('edit');
  };

  const save = async () => {
    if (!form.name.trim()) { setError('Nome é obrigatório.'); return; }
    if (!form.client_id) { setError('Selecione o tutor.'); return; }
    setSaving(true);
    setError('');
    const payload = {
      client_id: form.client_id,
      name: form.name,
      species: form.species,
      breed: form.breed,
      birth_date: form.birth_date || null,
      weight: form.weight ? parseFloat(form.weight) : null,
      notes: form.notes,
    };
    if (modal === 'add') {
      await supabase.from('animals').insert(payload);
    } else {
      await supabase.from('animals').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editId!);
    }
    setSaving(false);
    setModal(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Remover este animal?')) return;
    await supabase.from('animals').delete().eq('id', id);
    load();
  };

  const speciesIcon = (sp: string) => {
    const icons: Record<string, string> = { Cão: '🐕', Gato: '🐈', Ave: '🦜', Coelho: '🐇', Hamster: '🐹' };
    return icons[sp] || '🐾';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Animais</h2>
          <p className="text-sm text-gray-400">{animals.length} animais cadastrados</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Novo Animal
        </button>
      </div>

      <div className="max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nome, espécie ou tutor..." />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PawPrint size={28} />}
          title="Nenhum animal encontrado"
          description={search ? 'Tente outro termo.' : 'Cadastre o primeiro animal.'}
          action={!search ? <button onClick={openAdd} className="text-sm text-emerald-600 font-medium">Cadastrar animal</button> : undefined}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Animal</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Espécie / Raça</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Tutor</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden xl:table-cell">Peso</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(a => (
                  <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-emerald-50 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                          {speciesIcon(a.species)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{a.name}</p>
                          {a.birth_date && <p className="text-xs text-gray-400">{new Date(a.birth_date + 'T00:00:00').toLocaleDateString('pt-BR')}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <p className="text-gray-700">{a.species || '-'}</p>
                      <p className="text-xs text-gray-400">{a.breed || '-'}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-500 hidden lg:table-cell">{a.client?.name || '-'}</td>
                    <td className="px-6 py-4 text-gray-500 hidden xl:table-cell">{a.weight ? `${a.weight} kg` : '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(a)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => remove(a.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Novo Animal' : 'Editar Animal'} onClose={() => setModal(null)}>
          <div className="p-6 space-y-4">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tutor *</label>
              <select value={form.client_id} onChange={e => setForm(f => ({ ...f, client_id: e.target.value }))} className="input">
                <option value="">Selecione o tutor</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="Nome do animal" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Espécie</label>
                <select value={form.species} onChange={e => setForm(f => ({ ...f, species: e.target.value }))} className="input">
                  <option value="">Selecione</option>
                  {['Cão', 'Gato', 'Ave', 'Coelho', 'Hamster', 'Outro'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Raça</label>
                <input value={form.breed} onChange={e => setForm(f => ({ ...f, breed: e.target.value }))} className="input" placeholder="Raça" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Data de Nascimento</label>
                <input type="date" value={form.birth_date} onChange={e => setForm(f => ({ ...f, birth_date: e.target.value }))} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Peso (kg)</label>
                <input type="number" step="0.1" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="input" placeholder="0.0" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Observações</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="input" rows={3} placeholder="Informações adicionais..." />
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
