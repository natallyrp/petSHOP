import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ShoppingCart, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Client, Product, Service, SaleItem } from '../../types';
import Modal from '../../components/ui/Modal';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';

type SaleStatus = 'open' | 'closed' | 'cancelled';

interface SaleRow {
  id: string;
  client_id: string | null;
  date: string;
  total: number;
  status: SaleStatus;
  notes: string;
  client: Client | null;
  items: SaleItem[];
}

interface ItemForm {
  type: 'product' | 'service';
  ref_id: string;
  description: string;
  quantity: string;
  unit_price: string;
}

const statusConfig: Record<SaleStatus, { label: string; badge: 'blue' | 'green' | 'red' }> = {
  open: { label: 'Aberta', badge: 'blue' },
  closed: { label: 'Fechada', badge: 'green' },
  cancelled: { label: 'Cancelada', badge: 'red' },
};

export default function Sales() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [viewId, setViewId] = useState<string | null>(null);

  const [saleForm, setSaleForm] = useState({
    client_id: '', date: new Date().toISOString().split('T')[0], status: 'open' as SaleStatus, notes: '',
  });
  const [items, setItems] = useState<ItemForm[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const [{ data: s }, { data: c }, { data: p }, { data: sv }] = await Promise.all([
      supabase.from('sales').select('*, client:clients(name), items:sale_items(*)').order('date', { ascending: false }),
      supabase.from('clients').select('id, name').order('name'),
      supabase.from('products').select('id, name, price').eq('active', true).order('name'),
      supabase.from('services').select('id, name, price').eq('active', true).order('name'),
    ]);
    setSales((s as unknown as SaleRow[]) || []);
    setClients(c || []);
    setProducts(p || []);
    setServices(sv || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = sales.filter(s =>
    (s.client as unknown as Client)?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.date.includes(search)
  );

  const calcTotal = () => items.reduce((sum, it) => sum + (parseFloat(it.unit_price) || 0) * (parseInt(it.quantity) || 0), 0);

  const openAdd = () => {
    setSaleForm({ client_id: '', date: new Date().toISOString().split('T')[0], status: 'open', notes: '' });
    setItems([]);
    setEditId(null); setError(''); setModal('add');
  };

  const openEdit = async (sale: SaleRow) => {
    setSaleForm({ client_id: sale.client_id || '', date: sale.date, status: sale.status, notes: sale.notes });
    const { data: its } = await supabase.from('sale_items').select('*').eq('sale_id', sale.id);
    setItems((its || []).map((it: SaleItem) => ({
      type: it.product_id ? 'product' : 'service',
      ref_id: it.product_id || it.service_id || '',
      description: it.description,
      quantity: it.quantity.toString(),
      unit_price: it.unit_price.toString(),
    })));
    setEditId(sale.id); setError(''); setModal('edit');
  };

  const addItem = () => {
    setItems(prev => [...prev, { type: 'product', ref_id: '', description: '', quantity: '1', unit_price: '0' }]);
  };

  const updateItem = (idx: number, field: keyof ItemForm, value: string) => {
    setItems(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      if (field === 'ref_id') {
        if (updated[idx].type === 'product') {
          const prod = products.find(p => p.id === value);
          if (prod) { updated[idx].description = prod.name; updated[idx].unit_price = prod.price.toString(); }
        } else {
          const svc = services.find(s => s.id === value);
          if (svc) { updated[idx].description = svc.name; updated[idx].unit_price = svc.price.toString(); }
        }
      }
      if (field === 'type') { updated[idx].ref_id = ''; updated[idx].description = ''; updated[idx].unit_price = '0'; }
      return updated;
    });
  };

  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));

  const save = async () => {
    setSaving(true); setError('');
    const total = calcTotal();
    if (modal === 'add') {
      const { data: sale } = await supabase.from('sales').insert({
        client_id: saleForm.client_id || null, date: saleForm.date,
        status: saleForm.status, notes: saleForm.notes, total,
      }).select().maybeSingle();
      if (sale && items.length > 0) {
        await supabase.from('sale_items').insert(items.map(it => ({
          sale_id: sale.id,
          product_id: it.type === 'product' ? it.ref_id || null : null,
          service_id: it.type === 'service' ? it.ref_id || null : null,
          description: it.description,
          quantity: parseInt(it.quantity) || 1,
          unit_price: parseFloat(it.unit_price) || 0,
          subtotal: (parseInt(it.quantity) || 1) * (parseFloat(it.unit_price) || 0),
        })));
      }
    } else {
      await supabase.from('sales').update({ ...saleForm, client_id: saleForm.client_id || null, total, updated_at: new Date().toISOString() }).eq('id', editId!);
      await supabase.from('sale_items').delete().eq('sale_id', editId!);
      if (items.length > 0) {
        await supabase.from('sale_items').insert(items.map(it => ({
          sale_id: editId!,
          product_id: it.type === 'product' ? it.ref_id || null : null,
          service_id: it.type === 'service' ? it.ref_id || null : null,
          description: it.description,
          quantity: parseInt(it.quantity) || 1,
          unit_price: parseFloat(it.unit_price) || 0,
          subtotal: (parseInt(it.quantity) || 1) * (parseFloat(it.unit_price) || 0),
        })));
      }
    }
    setSaving(false); setModal(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Remover esta venda?')) return;
    await supabase.from('sale_items').delete().eq('sale_id', id);
    await supabase.from('sales').delete().eq('id', id);
    load();
  };

  const viewedSale = sales.find(s => s.id === viewId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Vendas</h2>
          <p className="text-sm text-gray-400">{sales.length} vendas registradas</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Nova Venda
        </button>
      </div>

      <div className="max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por cliente ou data..." />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<ShoppingCart size={28} />} title="Nenhuma venda encontrada" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Data</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Cliente</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Total</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(s => {
                  const sc = statusConfig[s.status];
                  return (
                    <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{new Date(s.date + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                      <td className="px-6 py-4 text-gray-500 hidden md:table-cell">{(s.client as unknown as Client)?.name || 'Cliente avulso'}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">R$ {s.total.toFixed(2).replace('.', ',')}</td>
                      <td className="px-6 py-4"><Badge label={sc.label} variant={sc.badge} /></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setViewId(s.id)} className="text-xs text-emerald-600 hover:underline">Ver itens</button>
                          <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => remove(s.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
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

      {/* Sale form modal */}
      {modal && (
        <Modal title={modal === 'add' ? 'Nova Venda' : 'Editar Venda'} onClose={() => setModal(null)} size="xl">
          <div className="p-6 space-y-5">
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cliente</label>
                <select value={saleForm.client_id} onChange={e => setSaleForm(f => ({ ...f, client_id: e.target.value }))} className="input">
                  <option value="">Avulso</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Data</label>
                <input type="date" value={saleForm.date} onChange={e => setSaleForm(f => ({ ...f, date: e.target.value }))} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                <select value={saleForm.status} onChange={e => setSaleForm(f => ({ ...f, status: e.target.value as SaleStatus }))} className="input">
                  <option value="open">Aberta</option>
                  <option value="closed">Fechada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-700">Itens</h3>
                <button onClick={addItem} className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-medium">
                  <Plus size={13} /> Adicionar item
                </button>
              </div>
              {items.length === 0 ? (
                <div className="text-center py-6 bg-gray-50 rounded-xl text-sm text-gray-400">Nenhum item. Clique em "Adicionar item".</div>
              ) : (
                <div className="space-y-2">
                  {items.map((it, idx) => (
                    <div key={idx} className="flex gap-2 items-start p-3 bg-gray-50 rounded-xl">
                      <select value={it.type} onChange={e => updateItem(idx, 'type', e.target.value)} className="input !py-1.5 text-xs w-24 flex-shrink-0">
                        <option value="product">Produto</option>
                        <option value="service">Serviço</option>
                      </select>
                      <select value={it.ref_id} onChange={e => updateItem(idx, 'ref_id', e.target.value)} className="input !py-1.5 text-xs flex-1 min-w-0">
                        <option value="">Selecione</option>
                        {(it.type === 'product' ? products : services).map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                      <input
                        type="number" min="1" value={it.quantity}
                        onChange={e => updateItem(idx, 'quantity', e.target.value)}
                        className="input !py-1.5 text-xs w-16 flex-shrink-0"
                        placeholder="Qtd"
                      />
                      <input
                        type="number" step="0.01" value={it.unit_price}
                        onChange={e => updateItem(idx, 'unit_price', e.target.value)}
                        className="input !py-1.5 text-xs w-24 flex-shrink-0"
                        placeholder="Preço"
                      />
                      <span className="text-xs text-gray-500 font-medium py-1.5 flex-shrink-0 min-w-16 text-right">
                        R$ {((parseFloat(it.unit_price) || 0) * (parseInt(it.quantity) || 0)).toFixed(2).replace('.', ',')}
                      </span>
                      <button onClick={() => removeItem(idx)} className="p-1.5 text-gray-400 hover:text-red-500 flex-shrink-0">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <div className="flex justify-end pt-2">
                    <div className="bg-emerald-50 rounded-xl px-4 py-2">
                      <span className="text-sm text-gray-500">Total: </span>
                      <span className="text-lg font-bold text-emerald-600">R$ {calcTotal().toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Observações</label>
              <textarea value={saleForm.notes} onChange={e => setSaleForm(f => ({ ...f, notes: e.target.value }))} className="input" rows={2} placeholder="Observações..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancelar</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white rounded-xl text-sm font-medium transition-colors">{saving ? 'Salvando...' : 'Salvar'}</button>
            </div>
          </div>
        </Modal>
      )}

      {/* View items modal */}
      {viewId && viewedSale && (
        <Modal title={`Itens da Venda — ${new Date(viewedSale.date + 'T00:00:00').toLocaleDateString('pt-BR')}`} onClose={() => setViewId(null)}>
          <div className="p-6">
            {(!viewedSale.items || viewedSale.items.length === 0) ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum item registrado.</p>
            ) : (
              <div className="space-y-2">
                {viewedSale.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                    <div>
                      <p className="font-medium text-gray-800">{it.description || '-'}</p>
                      <p className="text-xs text-gray-400">{it.quantity}x R$ {Number(it.unit_price).toFixed(2).replace('.', ',')}</p>
                    </div>
                    <p className="font-semibold text-gray-800">R$ {Number(it.subtotal).toFixed(2).replace('.', ',')}</p>
                  </div>
                ))}
                <div className="flex justify-end pt-2">
                  <p className="font-bold text-gray-900">Total: R$ {viewedSale.total.toFixed(2).replace('.', ',')}</p>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
