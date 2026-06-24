import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, User, CreditCard, Plane, Bus, Car, Check, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { bookingsAPI, destinationsAPI, packagesAPI, transportsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const STEPS = ['Destino', 'Passageiros', 'Transporte', 'Pagamento', 'Confirmação'];

const transportIcons = { flight: Plane, bus: Bus, car: Car };
const transportLabels = { flight: 'Voo', bus: 'Ônibus', car: 'Carro' };

const NewBooking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [transports, setTransports] = useState([]);

  const [form, setForm] = useState({
    destination_id: searchParams.get('destination') || '',
    destination_name: searchParams.get('name') || '',
    package_id: '',
    package_name: '',
    travel_date: '',
    transport_method: '',
    payment_method: 'credit_card',
    total_price: 0,
    passengers: [
      { name: user?.name || '', email: user?.email || '', phone: '', document: '' },
    ],
  });

  useEffect(() => {
    destinationsAPI.getAll().then(r => setDestinations(r.data)).catch(() => {});
    packagesAPI.getAll().then(r => setPackages(r.data)).catch(() => {});
    transportsAPI.getAll().then(r => setTransports(r.data)).catch(() => {});
  }, []);

  const updateForm = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const updatePassenger = (index, key, value) => {
    const updated = [...form.passengers];
    updated[index] = { ...updated[index], [key]: value };
    updateForm('passengers', updated);
  };

  const addPassenger = () => {
    if (form.passengers.length >= 6) return;
    updateForm('passengers', [...form.passengers, { name: '', email: '', phone: '', document: '' }]);
  };

  const removePassenger = (i) => {
    if (form.passengers.length <= 1) return;
    updateForm('passengers', form.passengers.filter((_, idx) => idx !== i));
  };

  const handleDestinationSelect = (dest) => {
    updateForm('destination_id', dest.id);
    updateForm('destination_name', dest.name);
  };

  const handlePackageSelect = (pkg) => {
    updateForm('package_id', pkg.id);
    updateForm('package_name', pkg.name);
    updateForm('total_price', parseFloat(pkg.price));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await bookingsAPI.create(form);
      toast.success('Reserva criada com sucesso! 🎉');
      setStep(4);
    } catch (e) {
      toast.error('Erro ao criar reserva: ' + (e.response?.data?.error || 'Tente novamente'));
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return form.destination_id && form.travel_date;
    if (step === 1) return form.passengers.every(p => p.name && p.phone);
    if (step === 2) return true;
    if (step === 3) return form.payment_method;
    return true;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Nova Reserva</h1>
            <p className="text-gray-500 text-sm">Passo {step + 1} de {STEPS.length}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex items-center mb-8">
          {STEPS.map((label, i) => (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  i < step ? 'bg-green-500 text-white' :
                  i === step ? 'bg-blue-600 text-white' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span className="text-xs mt-1 text-gray-500 hidden sm:block">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-1 mx-1 rounded transition-colors ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Conteúdo dos passos */}
        <div className="bg-white rounded-2xl shadow-sm p-6">

          {/* PASSO 0 - Destino */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Escolha o Destino</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Destino *</label>
                <select
                  value={form.destination_id}
                  onChange={e => {
                    const dest = destinations.find(d => d.id === e.target.value);
                    if (dest) handleDestinationSelect(dest);
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="destination-select"
                >
                  <option value="">Selecione um destino...</option>
                  {destinations.map(d => (
                    <option key={d.id} value={d.id}>{d.name} — {d.country}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Data da Viagem *</label>
                <input
                  type="date"
                  value={form.travel_date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => updateForm('travel_date', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="travel-date-input"
                />
              </div>

              {packages.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pacote (opcional)</label>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {packages.map(pkg => (
                      <button key={pkg.id}
                        onClick={() => handlePackageSelect(pkg)}
                        className={`w-full text-left p-3 border rounded-xl transition-all ${
                          form.package_id === pkg.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                        }`}
                        data-testid={`package-option-${pkg.id}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-sm">{pkg.name}</p>
                            <p className="text-xs text-gray-500">{pkg.duration_days} dias / {pkg.duration_nights} noites</p>
                          </div>
                          <span className="text-blue-600 font-bold text-sm">
                            R$ {Number(pkg.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PASSO 1 - Passageiros */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Dados dos Passageiros</h2>
              {form.passengers.map((p, i) => (
                <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                      <User className="h-4 w-4" /> Passageiro {i + 1}
                    </h3>
                    {i > 0 && (
                      <button onClick={() => removePassenger(i)}
                        className="text-red-500 text-xs hover:underline">Remover</button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <input placeholder="Nome completo *" value={p.name}
                        onChange={e => updatePassenger(i, 'name', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        data-testid={`passenger-name-${i}`} />
                    </div>
                    <input placeholder="E-mail" value={p.email}
                      onChange={e => updatePassenger(i, 'email', e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input placeholder="Telefone *" value={p.phone}
                      onChange={e => updatePassenger(i, 'phone', e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      data-testid={`passenger-phone-${i}`} />
                    <input placeholder="CPF/Passaporte" value={p.document}
                      onChange={e => updatePassenger(i, 'document', e.target.value)}
                      className="col-span-2 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              ))}
              {form.passengers.length < 6 && (
                <button onClick={addPassenger}
                  className="w-full border-2 border-dashed border-gray-300 hover:border-blue-400 text-gray-500 hover:text-blue-500 py-3 rounded-xl text-sm transition-colors">
                  + Adicionar Passageiro
                </button>
              )}
            </div>
          )}

          {/* PASSO 2 - Transporte */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Escolha o Transporte</h2>
              <div className="grid gap-3">
                {[
                  { value: 'flight', label: 'Voo', icon: Plane, desc: 'Mais rápido e confortável' },
                  { value: 'bus', label: 'Ônibus', icon: Bus, desc: 'Econômico e acessível' },
                  { value: 'car', label: 'Carro', icon: Car, desc: 'Flexibilidade total' },
                ].map(({ value, label, icon: Icon, desc }) => (
                  <button key={value}
                    onClick={() => updateForm('transport_method', value)}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl transition-all text-left ${
                      form.transport_method === value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                    }`}
                    data-testid={`transport-${value}`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      form.transport_method === value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">{label}</p>
                      <p className="text-sm text-gray-500">{desc}</p>
                    </div>
                    {form.transport_method === value && (
                      <Check className="h-5 w-5 text-blue-500 ml-auto" />
                    )}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-400 text-center">* Opcional — escolha o transporte de sua preferência</p>
            </div>
          )}

          {/* PASSO 3 - Pagamento */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Forma de Pagamento</h2>
              <div className="grid gap-3">
                {[
                  { value: 'credit_card', label: 'Cartão de Crédito', icon: '💳' },
                  { value: 'debit_card', label: 'Cartão de Débito', icon: '💳' },
                  { value: 'pix', label: 'PIX', icon: '📱' },
                  { value: 'bank_slip', label: 'Boleto Bancário', icon: '📄' },
                ].map(({ value, label, icon }) => (
                  <button key={value}
                    onClick={() => updateForm('payment_method', value)}
                    className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all text-left ${
                      form.payment_method === value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                    }`}
                    data-testid={`payment-${value}`}
                  >
                    <span className="text-2xl">{icon}</span>
                    <span className="font-semibold">{label}</span>
                    {form.payment_method === value && (
                      <Check className="h-5 w-5 text-blue-500 ml-auto" />
                    )}
                  </button>
                ))}
              </div>

              {/* Resumo de preço */}
              {form.total_price > 0 && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Pacote selecionado</span>
                    <span className="font-semibold">
                      R$ {Number(form.total_price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2 mt-2">
                    <span>Total</span>
                    <span className="text-blue-600">
                      R$ {Number(form.total_price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PASSO 4 - Confirmação */}
          {step === 4 && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Reserva Confirmada!</h2>
              <p className="text-gray-500 mb-6">
                Sua reserva para <strong>{form.destination_name}</strong> foi criada com sucesso.
                Você receberá um e-mail de confirmação em breve.
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => navigate('/bookings')}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors">
                  Ver Minhas Reservas
                </button>
                <button onClick={() => navigate('/catalog')}
                  className="px-6 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-semibold rounded-xl transition-colors">
                  Explorar Mais
                </button>
              </div>
            </div>
          )}

          {/* Botões de navegação */}
          {step < 4 && (
            <div className="flex justify-between mt-8 pt-5 border-t border-gray-100">
              <button
                onClick={() => setStep(s => Math.max(0, s - 1))}
                disabled={step === 0}
                className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 disabled:opacity-40 text-gray-600 font-medium rounded-xl transition-colors"
              >
                Voltar
              </button>

              {step < 3 ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  disabled={!canProceed()}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-xl transition-colors"
                  data-testid="next-step-btn"
                >
                  Próximo
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading || !canProceed()}
                  className="px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold rounded-xl transition-colors flex items-center gap-2"
                  data-testid="confirm-booking-btn"
                >
                  {loading ? 'Criando...' : <><Check className="h-4 w-4" /> Confirmar Reserva</>}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewBooking;
