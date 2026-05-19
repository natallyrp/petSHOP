import { useState, FormEvent } from 'react';
import { PawPrint, ArrowLeft, CalendarDays, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { PublicAppointment } from '../types';

interface Props {
  onBack: () => void;
  preselectedService?: string;
}

const SERVICES = [
  { id: 'banho-tosa', name: 'Banho & Tosa', price: 45 },
  { id: 'consulta', name: 'Consulta Veterinária', price: 120 },
  { id: 'petshop', name: 'Pet Shop', price: 0 },
  { id: 'vacinacao', name: 'Vacinação', price: 80 },
];

export default function BookingPage({ onBack, preselectedService }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    client_name: '',
    client_phone: '',
    client_email: '',
    animal_name: '',
    service_id: preselectedService || '',
    date: '',
    time: '',
    notes: '',
  });

  const today = new Date().toISOString().split('T')[0];

  const validate = (): string | null => {
    if (!form.client_name.trim()) return 'Informe seu nome.';
    if (!form.client_phone.trim()) return 'Informe seu telefone.';
    if (!form.animal_name.trim()) return 'Informe o nome do animal.';
    if (!form.date) return 'Selecione a data.';
    if (form.date < today) return 'A data deve ser futura.';
    if (!form.time) return 'Selecione o horário.';
    const [h] = form.time.split(':').map(Number);
    if (h < 7 || h >= 19) return 'Horário deve ser entre 07:00 e 18:59.';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setSaving(true);
    setError('');

    const selectedService = SERVICES.find(s => s.id === form.service_id);
    const appointment: PublicAppointment = {
      id: Date.now().toString(),
      client_name: form.client_name.trim(),
      client_phone: form.client_phone.trim(),
      client_email: form.client_email.trim(),
      animal_name: form.animal_name.trim(),
      service_id: form.service_id || null,
      service_name: selectedService?.name || '',
      date: form.date,
      time: form.time,
      notes: form.notes.trim(),
      status: 'pending',
      origin: 'client',
      created_at: new Date().toISOString(),
    };

    const appointments = JSON.parse(localStorage.getItem('public_appointments') || '[]');
    appointments.push(appointment);
    localStorage.setItem('public_appointments', JSON.stringify(appointments));

    setSaving(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-emerald-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Agendamento realizado com sucesso!</h1>
          <p className="text-gray-500 mb-2">
            {form.date && new Date(form.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {form.time?.slice(0, 5)}
          </p>
          {SERVICES.find(s => s.id === form.service_id) && (
            <p className="text-sm text-gray-400 mb-6">
              Serviço: {SERVICES.find(s => s.id === form.service_id)?.name}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setSubmitted(false);
                setForm({ client_name: '', client_phone: '', client_email: '', animal_name: '', service_id: '', date: '', time: '', notes: '' });
              }}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-colors text-sm"
            >
              Fazer outro agendamento
            </button>
            <button
              onClick={onBack}
              className="w-full py-3 border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              Voltar ao site
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft size={16} /> Voltar
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <PawPrint size={16} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-sm">PetShop</span>
          </div>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CalendarDays size={28} className="text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Agendar Serviço</h1>
          <p className="text-sm text-gray-400 mt-1">Preencha os dados abaixo para agendar o atendimento do seu pet.</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 p-8">
          {error && (
            <div className="mb-5 flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle size={16} className="flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Client info */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Seus Dados</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome completo *</label>
                  <input
                    value={form.client_name}
                    onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    placeholder="Seu nome"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone *</label>
                    <input
                      value={form.client_phone}
                      onChange={e => setForm(f => ({ ...f, client_phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <input
                      type="email"
                      value={form.client_email}
                      onChange={e => setForm(f => ({ ...f, client_email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      placeholder="email@exemplo.com"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Animal info */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Dados do Pet</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome do animal *</label>
                <input
                  value={form.animal_name}
                  onChange={e => setForm(f => ({ ...f, animal_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  placeholder="Nome do seu pet"
                />
              </div>
            </div>

            {/* Service */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Serviço e Horário</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Serviço</label>
                  <select
                    value={form.service_id}
                    onChange={e => setForm(f => ({ ...f, service_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="">Selecione o serviço</option>
                    {SERVICES.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.price > 0 ? `— R$ ${s.price.toFixed(2).replace('.', ',')}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Data *</label>
                    <input
                      type="date"
                      value={form.date}
                      min={today}
                      onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Horário *</label>
                    <input
                      type="time"
                      value={form.time}
                      min="07:00"
                      max="18:59"
                      onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Observações</label>
              <textarea
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                rows={3}
                placeholder="Informações adicionais sobre o atendimento..."
              />
            </div>

            {/* Info box */}
            <div className="flex items-start gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <Clock size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-emerald-700">
                <p className="font-medium">Horário de funcionamento</p>
                <p className="text-emerald-600 mt-0.5">Seg a Sex: 7h às 19h | Sáb: 8h às 17h</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white font-semibold rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
            >
              <CalendarDays size={16} />
              {saving ? 'Agendando...' : 'Confirmar Agendamento'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
