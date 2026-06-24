import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, ArrowLeft, Heart, Calendar, Plane, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { destinationsAPI, favoritesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoginPromptModal from '../components/LoginPromptModal';

const categoryLabels = {
  beach: '🏖️ Praia', mountain: '🏔️ Montanha', city: '🌆 Cidade',
  historic: '🏛️ Histórico', adventure: '🧗 Aventura',
};
const priceRangeLabels = {
  budget: 'Econômico 💰', moderate: 'Moderado 💰💰', luxury: 'Luxo 💰💰💰',
};

const DestinationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [destination, setDestination]   = useState(null);
  const [loading, setLoading]           = useState(true);
  const [isFavorite, setIsFavorite]     = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginAction, setLoginAction]   = useState('');

  useEffect(() => { loadDestination(); }, [id]);
  useEffect(() => { if (user) checkFavorite(); }, [user, id]);

  const loadDestination = async () => {
    try {
      const res = await destinationsAPI.getById(id);
      setDestination(res.data);
    } catch {
      toast.error('Destino não encontrado');
      navigate('/catalog');
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    try {
      const res = await favoritesAPI.getAll();
      setIsFavorite(res.data.some(f => f.destination_id === id));
    } catch {}
  };

  const handleFavoriteToggle = async () => {
    if (!user) {
      setLoginAction('adicionar aos favoritos');
      setShowLoginModal(true);
      return;
    }
    try {
      if (isFavorite) {
        await favoritesAPI.removeByDestination(id);
        setIsFavorite(false);
        toast.success('Removido dos favoritos');
      } else {
        await favoritesAPI.add({ destination_id: id });
        setIsFavorite(true);
        toast.success('Adicionado aos favoritos! 💖');
      }
    } catch {
      toast.error('Erro ao atualizar favoritos');
    }
  };

  const handleBook = () => {
    if (!user) {
      setLoginAction('fazer uma reserva');
      setShowLoginModal(true);
      return;
    }
    navigate(`/nova-reserva?destination=${id}&name=${encodeURIComponent(destination.name)}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!destination) return null;

  const images = destination.images || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        action={loginAction}
      />

      {/* Header com imagem */}
      <div className="relative h-80 md:h-96">
        <img
          src={images[selectedImage] || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200'}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <button onClick={() => navigate(-1)}
          className="absolute top-4 left-4 flex items-center gap-2 bg-white/90 hover:bg-white text-gray-800 font-medium px-4 py-2 rounded-xl shadow transition-all">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <button onClick={handleFavoriteToggle}
          className="absolute top-4 right-4 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow transition-all">
          <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
        </button>

        <div className="absolute bottom-6 left-6 text-white">
          <h1 className="text-4xl font-bold">{destination.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <MapPin className="h-4 w-4" />
            <span>{destination.city}, {destination.country}</span>
          </div>
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="bg-white border-b border-gray-100">
          <div className="container mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button key={i} onClick={() => setSelectedImage(i)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedImage === i ? 'border-blue-500' : 'border-transparent'
                }`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Conteúdo principal */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-lg">{destination.rating}</span>
              </div>
              <div className="text-sm">
                <span className="font-semibold">Categoria: </span>
                <span className="text-gray-600">{categoryLabels[destination.category] || destination.category}</span>
              </div>
              <div className="text-sm">
                <span className="font-semibold">Preço: </span>
                <span className="text-gray-600">{priceRangeLabels[destination.price_range] || destination.price_range}</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-3">Sobre o destino</h2>
              <p className="text-gray-600 leading-relaxed">{destination.description}</p>
            </div>

            {destination.amenities?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold mb-4">O que está incluso</h2>
                <div className="flex flex-wrap gap-2">
                  {destination.amenities.map((a, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-sm font-medium">
                      ✓ {a}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Fazer uma reserva</h3>
              <div className="flex items-center gap-2 text-gray-500 mb-4 text-sm">
                <MapPin className="h-4 w-4" />
                <span>{destination.city}, {destination.country}</span>
              </div>

              <button onClick={handleBook}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors mb-3">
                {user ? <Calendar className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {user ? 'Reservar Agora' : 'Login para Reservar'}
              </button>

              <button onClick={handleFavoriteToggle}
                className={`w-full flex items-center justify-center gap-2 border-2 font-semibold py-3 rounded-xl transition-colors ${
                  isFavorite
                    ? 'border-red-200 text-red-500 bg-red-50 hover:bg-red-100'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500' : ''}`} />
                {isFavorite ? 'Nos Favoritos' : user ? 'Adicionar aos Favoritos' : 'Login para Favoritar'}
              </button>
            </div>

            {/* Aviso de login se não autenticado */}
            {!user && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-amber-800 text-sm">Faça login para mais recursos</p>
                    <p className="text-amber-700 text-xs mt-1">
                      Reserve, favorite e gerencie suas viagens com uma conta gratuita.
                    </p>
                    <button onClick={() => navigate('/login')}
                      className="mt-2 text-xs text-amber-700 underline font-medium hover:text-amber-900">
                      Criar conta grátis →
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <Plane className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-blue-800 text-sm">Dica de viagem</p>
                  <p className="text-blue-700 text-xs mt-1">
                    Reserve com antecedência para garantir os melhores preços!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationDetail;
