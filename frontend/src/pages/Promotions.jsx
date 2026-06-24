import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, Clock, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { promotionsAPI } from '../services/api';

const Promotions = () => {
  const navigate = useNavigate();
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    promotionsAPI.getAll()
      .then(r => setPromotions(r.data))
      .catch(() => toast.error('Erro ao carregar promoções'))
      .finally(() => setLoading(false));
  }, []);

  const fmtDate = d => new Date(d).toLocaleDateString('pt-BR');
  const fmtMoney = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        <div className="mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="promotions-title">
            <Tag className="h-7 w-7 text-red-500" /> Promoções Especiais
          </h1>
          <p className="text-gray-500 text-sm mt-1">Ofertas exclusivas por tempo limitado</p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500" data-testid="loading-state">Carregando...</div>
        ) : promotions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl" data-testid="empty-state">
            <Tag className="h-14 w-14 mx-auto mb-3 text-gray-200" />
            <p className="text-gray-500">Nenhuma promoção ativa no momento.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="promotions-grid">
            {promotions.map(promo => (
              <div key={promo.id}
                className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
                data-testid={`promo-card-${promo.id}`}>

                {/* Imagem */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={promo.image_url || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'}
                    alt={promo.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {/* Badge de desconto */}
                  <div className="absolute top-3 left-3 bg-red-500 text-white font-bold text-sm px-3 py-1 rounded-full shadow-md">
                    -{promo.discount_percentage}% OFF
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1 text-gray-800">{promo.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{promo.description}</p>

                  {/* Preços */}
                  {promo.original_price && (
                    <div className="flex items-baseline gap-3 mb-4">
                      <span className="text-gray-400 line-through text-sm">{fmtMoney(promo.original_price)}</span>
                      <span className="text-2xl font-bold text-red-500">{fmtMoney(promo.promotional_price)}</span>
                    </div>
                  )}

                  {/* Validade */}
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Válido até {fmtDate(promo.end_date)}</span>
                  </div>

                  <button
                    onClick={() => navigate('/nova-reserva')}
                    className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-xl transition-colors"
                    data-testid={`promo-cta-${promo.id}`}>
                    Aproveitar Oferta <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Promotions;
