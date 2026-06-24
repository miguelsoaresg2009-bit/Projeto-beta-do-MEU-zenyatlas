import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const SearchBar = ({ onSearch, onFilterChange, filters = {}, onPlaceSelect }) => {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch && onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch && onSearch('');
  };

  return (
    <div className="mb-6">
      {/* Barra de busca */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar destino, cidade, país..."
            className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
          />
          {query && (
            <button type="button" onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="submit"
          className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors shadow-sm">
          Buscar
        </button>
        <button type="button" onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 border rounded-xl transition-colors shadow-sm ${
            showFilters ? 'bg-blue-50 border-blue-400 text-blue-600' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}>
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      </form>

      {/* Filtros */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select
              value={filters.category || 'all'}
              onChange={(e) => onFilterChange?.({ ...filters, category: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas</option>
              <option value="beach">🏖️ Praia</option>
              <option value="mountain">🏔️ Montanha</option>
              <option value="city">🌆 Cidade</option>
              <option value="historic">🏛️ Histórico</option>
              <option value="adventure">🧗 Aventura</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Faixa de Preço</label>
            <select
              value={filters.price_range || 'all'}
              onChange={(e) => onFilterChange?.({ ...filters, price_range: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos</option>
              <option value="budget">💰 Econômico</option>
              <option value="moderate">💰💰 Moderado</option>
              <option value="luxury">💰💰💰 Luxo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
            <input
              type="text"
              value={filters.country || ''}
              onChange={(e) => onFilterChange?.({ ...filters, country: e.target.value })}
              placeholder="Ex: Brasil, França..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
