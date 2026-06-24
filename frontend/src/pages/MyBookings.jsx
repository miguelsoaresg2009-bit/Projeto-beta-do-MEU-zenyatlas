import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, X, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { bookingsAPI } from '../services/api';

const statusConfig = {
  pending:   { label: 'Pendente',   classes: 'bg-yellow-100 text-yellow-700 border border-yellow-200' },
  confirmed: { label: 'Confirmada', classes: 'bg-green-100  text-green-700  border border-green-200'  },
  cancelled: { label: 'Cancelada',  classes: 'bg-red-100    text-red-700    border border-red-200'    },
};

const paymentConfig = {
  pending:  { label: 'Aguardando Pgto', classes: 'text-yellow-600' },
  paid:     { label: 'Pago',           classes: 'text-green-600'  },
  refunded: { label: 'Reembolsado',    classes: 'text-blue-600'   },
};

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingsAPI.getAll();
      setBookings(res.data);
    } catch {
      toast.error('Erro ao carregar reservas');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancelar esta reserva?')) return;
    setCancelling(id);
    try {
      await bookingsAPI.cancel(id);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Reserva cancelada');
    } catch {
      toast.error('Erro ao cancelar reserva');
    } finally {
      setCancelling(null);
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  const fmt = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  const fmtMoney = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold" data-testid="bookings-title">Minhas Reservas</h1>
            <p className="text-gray-500 text-sm mt-1">{bookings.length} reserva{bookings.length !== 1 ? 's' : ''} no total</p>
          </div>
          <div className="flex gap-2">
            <button onClick={loadBookings}
              className="p-2.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-xl transition-colors text-gray-600"
              title="Atualizar">
              <RefreshCw className="h-4 w-4" />
            </button>
            <button onClick={() => navigate('/nova-reserva')}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
              data-testid="new-booking-btn">
              <Plus className="h-4 w-4" /> Nova Reserva
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { value: 'all', label: `Todas (${bookings.length})` },
            { value: 'pending', label: `Pendentes (${bookings.filter(b => b.status === 'pending').length})` },
            { value: 'confirmed', label: `Confirmadas (${bookings.filter(b => b.status === 'confirmed').length})` },
            { value: 'cancelled', label: `Canceladas (${bookings.filter(b => b.status === 'cancelled').length})` },
          ].map(({ value, label }) => (
            <button key={value} onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                filter === value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              data-testid={`filter-${value}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Lista */}
        {loading ? (
          <div className="text-center py-16 text-gray-500" data-testid="loading-state">
            Carregando reservas...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm" data-testid="empty-state">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-200" />
            <p className="text-gray-500 mb-4">Nenhuma reserva encontrada.</p>
            <button onClick={() => navigate('/nova-reserva')}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">
              Criar Primeira Reserva
            </button>
          </div>
        ) : (
          <div className="space-y-4" data-testid="bookings-list">
            {filtered.map(booking => {
              const status = statusConfig[booking.status] || statusConfig.pending;
              const payment = paymentConfig[booking.payment_status] || paymentConfig.pending;

              return (
                <div key={booking.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
                  data-testid={`booking-card-${booking.id}`}>

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg text-gray-800 truncate">
                          {booking.destination_name || booking.package_name || 'Reserva'}
                        </h3>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.classes}`}>
                          {status.label}
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span>{booking.destination_name || '—'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 flex-shrink-0" />
                          <span>{booking.travel_date ? fmt(booking.travel_date) : '—'}</span>
                        </div>
                        {booking.transport_method && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span className="capitalize">{booking.transport_method}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-medium ${payment.classes}`}>
                            {payment.label}
                          </span>
                        </div>
                      </div>

                      {booking.package_name && (
                        <p className="text-sm text-blue-600 font-medium">📦 {booking.package_name}</p>
                      )}
                    </div>

                    {/* Preço + Ações */}
                    <div className="text-right flex-shrink-0">
                      {booking.total_price > 0 && (
                        <p className="text-xl font-bold text-gray-800 mb-3">
                          {fmtMoney(booking.total_price)}
                        </p>
                      )}
                      {booking.status === 'pending' && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancelling === booking.id}
                          className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                          data-testid={`cancel-btn-${booking.id}`}>
                          <X className="h-3.5 w-3.5" />
                          {cancelling === booking.id ? 'Cancelando...' : 'Cancelar'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-gray-400 mt-2 pt-3 border-t border-gray-50">
                    Reserva #{booking.id.slice(0, 8).toUpperCase()} · Criada em {fmt(booking.created_at)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
