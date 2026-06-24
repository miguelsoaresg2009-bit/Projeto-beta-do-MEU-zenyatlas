import React, { useState } from 'react';
import { Building, Star, Wifi, Coffee, Car, Waves } from 'lucide-react';

const mockAccommodations = [
  { id: 1, name: 'Hotel Paraíso', city: 'Rio de Janeiro', country: 'Brasil', stars: 5, price: 850, type: 'hotel', amenities: ['wifi', 'pool', 'coffee'], image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', description: 'Hotel de luxo à beira-mar com vista deslumbrante para o Atlântico.' },
  { id: 2, name: 'Pousada Charmosa', city: 'Paris', country: 'França', stars: 4, price: 420, type: 'pousada', amenities: ['wifi', 'coffee', 'parking'], image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', description: 'Charmosa pousada no coração de Paris, a passos da Torre Eiffel.' },
  { id: 3, name: 'Resort Maldivas', city: 'Malé', country: 'Maldivas', stars: 5, price: 2500, type: 'resort', amenities: ['wifi', 'pool', 'coffee', 'parking'], image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', description: 'Resort exclusivo com bangalôs sobre a água e recifes de coral.' },
  { id: 4, name: 'Hostel Urban', city: 'Tokyo', country: 'Japão', stars: 3, price: 120, type: 'hostel', amenities: ['wifi', 'coffee'], image: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=800', description: 'Hostel moderno no centro de Tokyo, ideal para mochileiros.' },
];

const amenityIcons = { wifi: Wifi, pool: Waves, coffee: Coffee, parking: Car };
const amenityLabels = { wifi: 'Wi-Fi', pool: 'Piscina', coffee: 'Café', parking: 'Estacionamento' };

const Accommodations = () => {
  const [filter, setFilter] = useState('all');
  const fmtMoney = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const filtered = filter === 'all'
    ? mockAccommodations
    : mockAccommodations.filter(a => a.type === filter);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        <div className="mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building className="h-7 w-7 text-blue-600" /> Hospedagens
          </h1>
          <p className="text-gray-500 text-sm mt-1">Hotéis, pousadas e resorts selecionados</p>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { value: 'all', label: 'Todos' },
            { value: 'hotel', label: '🏨 Hotel' },
            { value: 'resort', label: '🌴 Resort' },
            { value: 'pousada', label: '🏡 Pousada' },
            { value: 'hostel', label: '🎒 Hostel' },
          ].map(({ value, label }) => (
            <button key={value} onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                filter === value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              {label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map(acc => (
            <div key={acc.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">

              {/* Imagem */}
              <div className="relative h-52 overflow-hidden">
                <img src={acc.image} alt={acc.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 bg-white/90 px-2.5 py-1 rounded-full text-sm font-bold text-gray-800">
                  {fmtMoney(acc.price)}<span className="text-xs font-normal text-gray-500">/noite</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                {/* Cabeçalho */}
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-gray-800">{acc.name}</h3>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: acc.stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-gray-500 mb-3">{acc.city}, {acc.country}</p>
                <p className="text-sm text-gray-600 mb-4 flex-1">{acc.description}</p>

                {/* Amenidades */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {acc.amenities.map(a => {
                    const Icon = amenityIcons[a];
                    return (
                      <span key={a} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                        {Icon && <Icon className="h-3 w-3" />} {amenityLabels[a] || a}
                      </span>
                    );
                  })}
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-colors">
                  Ver Disponibilidade
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Accommodations;
