import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Layers, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { destinationsAPI, favoritesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import DestinationCard from '../components/DestinationCard';
import SearchBar from '../components/SearchBar';
import MapView from '../components/MapView';

const Catalog = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [destinations, setDestinations]       = useState([]);
  const [filteredDestinations, setFiltered]   = useState([]);
  const [favorites, setFavorites]             = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [viewMode, setViewMode]               = useState('map');
  const [filters, setFilters]                 = useState({ category: 'all', price_range: 'all', country: '' });
  const [mapCenter, setMapCenter]             = useState([20, 0]);
  const [mapZoom, setMapZoom]                 = useState(2);

  useEffect(() => { loadDestinations(); }, []);
  useEffect(() => { if (user) loadFavorites(); }, [user]);
  useEffect(() => { applyFilters(); }, [destinations, filters]);

  const loadDestinations = async () => {
    try {
      const res = await destinationsAPI.getAll();
      setDestinations(res.data);
      setFiltered(res.data);
    } catch {
      toast.error('Erro ao carregar destinos');
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const res = await favoritesAPI.getAll();
      setFavorites(res.data);
    } catch {}
  };

  const applyFilters = () => {
    let r = [...destinations];
    if (filters.category && filters.category !== 'all')
      r = r.filter(d => d.category === filters.category);
    if (filters.price_range && filters.price_range !== 'all')
      r = r.filter(d => d.price_range === filters.price_range);
    if (filters.country)
      r = r.filter(d => d.country?.toLowerCase().includes(filters.country.toLowerCase()));
    setFiltered(r);
  };

  const handleSearch = async (query) => {
    if (!query.trim()) { loadDestinations(); return; }
    try {
      const res = await destinationsAPI.search(query);
      setFiltered(res.data);
    } catch { toast.error('Erro na busca'); }
  };

  const handleFavoriteToggle = async (destination) => {
    if (!user) { navigate('/login'); return; }
    const isFav = favorites.some(f => f.destination_id === destination.id);
    try {
      if (isFav) {
        await favoritesAPI.removeByDestination(destination.id);
        setFavorites(favorites.filter(f => f.destination_id !== destination.id));
        toast.success('Removido dos favoritos');
      } else {
        const res = await favoritesAPI.add({ destination_id: destination.id });
        setFavorites([...favorites, { ...res.data, destination_id: destination.id }]);
        toast.success('Adicionado aos favoritos! 💖');
      }
    } catch { toast.error('Erro ao atualizar favoritos'); }
  };

  const isFavorite = (id) => favorites.some(f => f.destination_id === id);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-4xl font-bold mb-1">Destinos</h1>
            <p className="text-gray-500">🌍 Explore os melhores destinos do mundo</p>
          </div>
          {/* Banner de login para visitantes */}
          {!user && (
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
              <span className="text-sm text-blue-700">
                <strong>Navegação livre!</strong> Faça login para reservar e favoritar.
              </span>
              <button onClick={() => navigate('/login')}
                className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
                <LogIn className="h-3.5 w-3.5" /> Entrar
              </button>
            </div>
          )}
        </div>

        <SearchBar onSearch={handleSearch} onFilterChange={setFilters} filters={filters} />

        {/* Toggle de visualização */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors ${
              viewMode === 'map' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            <MapPin className="h-4 w-4" /> Mapa + Galeria
          </button>
          <button onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors ${
              viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            <Layers className="h-4 w-4" /> Grade
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">Carregando destinos...</div>
        ) : (
          <>
            {viewMode === 'map' && (
              <div className="space-y-6 mb-8">
                <div className="bg-white rounded-2xl shadow-md overflow-hidden h-[460px]">
                  <MapView
                    destinations={filteredDestinations}
                    center={mapCenter}
                    zoom={mapZoom}
                    onMarkerClick={d => {
                      setMapCenter([parseFloat(d.latitude), parseFloat(d.longitude)]);
                      setMapZoom(10);
                    }}
                  />
                </div>
                {filteredDestinations.length >= 2 && (
                  <div className="grid grid-cols-2 gap-4">
                    {filteredDestinations.slice(0, 2).map(d => (
                      <div key={d.id} className="relative h-60 rounded-2xl overflow-hidden shadow-md group">
                        <img
                          src={d.images?.[0] || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'}
                          alt={d.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="text-xl font-bold">{d.name}</h3>
                          <p className="text-sm opacity-90">{d.city}, {d.country}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDestinations.map(destination => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  onFavoriteToggle={handleFavoriteToggle}
                  isFavorite={isFavorite(destination.id)}
                />
              ))}
            </div>

            {filteredDestinations.length === 0 && (
              <div className="text-center py-16">
                <MapPin className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">Nenhum destino encontrado.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Catalog;
