import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { favoritesAPI, destinationsAPI } from '../services/api';
import DestinationCard from '../components/DestinationCard';

const Favorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [favsRes, destsRes] = await Promise.all([
        favoritesAPI.getAll(),
        destinationsAPI.getAll(),
      ]);
      setFavorites(favsRes.data);
      setDestinations(destsRes.data);
    } catch {
      toast.error('Erro ao carregar favoritos');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (destination) => {
    try {
      await favoritesAPI.removeByDestination(destination.id);
      setFavorites(prev => prev.filter(f => f.destination_id !== destination.id));
      toast.success('Removido dos favoritos');
    } catch {
      toast.error('Erro ao remover favorito');
    }
  };

  const favDestinations = destinations.filter(d =>
    favorites.some(f => f.destination_id === d.id)
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="favorites-title">
              <Heart className="h-7 w-7 text-red-500 fill-red-500" /> Meus Favoritos
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {favDestinations.length} destino{favDestinations.length !== 1 ? 's' : ''} salvos
            </p>
          </div>
          <button onClick={() => navigate('/catalog')}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 font-medium rounded-xl transition-colors">
            <Plus className="h-4 w-4" /> Explorar Mais
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500" data-testid="loading-state">
            Carregando favoritos...
          </div>
        ) : favDestinations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm" data-testid="empty-favorites">
            <Heart className="h-20 w-20 mx-auto mb-4 text-gray-200" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">Nenhum favorito ainda</h2>
            <p className="text-gray-500 mb-6">Explore destinos e salve os que mais gostar!</p>
            <button onClick={() => navigate('/catalog')}
              className="flex items-center gap-2 mx-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors">
              <MapPin className="h-4 w-4" /> Explorar Destinos
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="favorites-grid">
            {favDestinations.map(destination => (
              <div key={destination.id} className="relative group">
                <DestinationCard
                  destination={destination}
                  isFavorite={true}
                  onFavoriteToggle={handleRemoveFavorite}
                />
                <button
                  onClick={() => handleRemoveFavorite(destination)}
                  className="absolute top-14 right-3 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  title="Remover dos favoritos"
                  data-testid={`remove-fav-${destination.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
