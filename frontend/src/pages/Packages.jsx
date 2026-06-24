import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Clock, Check, MapPin, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { packagesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoginPromptModal from '../components/LoginPromptModal';

const categoryConfig = {
  standard: { label: 'Standard',  cls: 'bg-blue-100 text-blue-700'    },
  premium:  { label: 'Premium',   cls: 'bg-purple-100 text-purple-700' },
  luxury:   { label: 'Luxo',      cls: 'bg-amber-100 text-amber-700'   },
};

const Packages = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [packages, setPackages]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState('all');
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    packagesAPI.getAll()
      .then(r => setPackages(r.data))
      .catch(() => toast.error('Erro ao carregar pacotes'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? packages : packages.filter(p => p.category === filter);
  const fmtMoney = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleBook = (pkg) => {
    if (!user) { setShowLoginModal(true); return; }
    navigate(`/nova-reserva?package=${pkg.id}&name=${encodeURIComponent(pkg.name)}&destination=${pkg.destination_id}&destName=${encodeURIComponent(pkg.destination_name || '')}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        action="reservar um pacote"
      />

      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="h-7 w-7 text-blue-600" /> Pacotes de Viagem
          </h1>
          <p className="text-gray-500 text-sm mt-1">Pacotes completos com tudo incluído</p>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { value: 'all',      label: 'Todos'    },
            { value: 'standard', label: 'Standard' },
            { value: 'premium',  label: 'Premium'  },
            { value: 'luxury',   label: 'Luxo'     },
          ].map(({ value, label }) => (
            <button key={value} onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                filter === value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">Carregando pacotes...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(pkg => {
              const cat = categoryConfig[pkg.category] || categoryConfig.standard;
              return (
                <div key={pkg.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-5 text-white">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full">{cat.label}</span>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{fmtMoney(pkg.price)}</p>
                        <p className="text-white/80 text-xs">por pessoa</p>
                      </div>
                    </div>
                    <h3 className="font-bold text-lg leading-tight">{pkg.name}</h3>
                    {pkg.destination_name && (
                      <div className="flex items-center gap-1 mt-1 text-white/80 text-sm">
                        <MapPin className="h-3.5 w-3.5" /> {pkg.destination_name}
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <Clock className="h-4 w-4" />
                      <span>{pkg.duration_days} dias / {pkg.duration_nights} noites</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{pkg.description}</p>

                    {pkg.includes?.length > 0 && (
                      <div className="space-y-1 mb-5">
                        {pkg.includes.slice(0, 4).map((item, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                            <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                            <span>{item.name || item}</span>
                          </div>
                        ))}
                        {pkg.includes.length > 4 && (
                          <p className="text-xs text-gray-400 pl-5">+{pkg.includes.length - 4} itens inclusos</p>
                        )}
                      </div>
                    )}

                    <button onClick={() => handleBook(pkg)}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-colors">
                      {user ? <Check className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      {user ? 'Reservar Este Pacote' : 'Login para Reservar'}
                    </button>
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

export default Packages;
