import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const categoryColors = {
  beach: 'bg-blue-500', mountain: 'bg-green-500',
  city: 'bg-purple-500', historic: 'bg-amber-500', adventure: 'bg-red-500',
};
const categoryLabels = {
  beach: 'Praia', mountain: 'Montanha', city: 'Cidade',
  historic: 'Histórico', adventure: 'Aventura',
};
const priceLabels = { budget: '💰', moderate: '💰💰', luxury: '💰💰💰' };

const DestinationCard = ({ destination, onFavoriteToggle, isFavorite = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const imageUrl = destination.images?.[0]
    || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800';

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    onFavoriteToggle && onFavoriteToggle(destination);
  };

  return (
    <div className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
      <div className="relative overflow-hidden h-48">
        <img
          src={imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <button
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow transition-all"
          onClick={handleFavorite}
          title={user ? 'Favoritar' : 'Login para favoritar'}
        >
          {user
            ? <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
            : <Lock className="h-4 w-4 text-gray-400" />
          }
        </button>
        <div className="absolute bottom-3 left-3">
          <span className={`${categoryColors[destination.category] || 'bg-gray-500'} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}>
            {categoryLabels[destination.category] || destination.category}
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-xl font-bold mb-1 text-gray-800">{destination.name}</h3>
        <div className="flex items-center text-sm text-gray-500 mb-2">
          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span>{destination.city}, {destination.country}</span>
        </div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-gray-800">{destination.rating}</span>
          </div>
          <span className="text-sm text-gray-500">{priceLabels[destination.price_range]}</span>
        </div>
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">{destination.description}</p>

        <Link to={`/destination/${destination.id}`} className="block">
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-xl transition-colors">
            Ver Detalhes
          </button>
        </Link>
      </div>
    </div>
  );
};

export default DestinationCard;
