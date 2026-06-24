import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, MapPin, Globe, Calendar, ArrowRight, Star } from 'lucide-react';
import { destinationsAPI } from '../services/api';
import DestinationCard from '../components/DestinationCard';

const Home = () => {
  const [featuredDestinations, setFeaturedDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    destinationsAPI.getAll()
      .then(res => setFeaturedDestinations(res.data.slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">

      {/* Hero */}
      <section className="relative py-20 px-4" data-testid="hero-section">
        <div className="container mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Explore o Mundo com Zenyatlas
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Descubra destinos incríveis, reserve transportes e planeje sua próxima aventura com facilidade.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/catalog">
              <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-lg transition-colors shadow-lg" data-testid="explore-btn">
                <Globe className="h-5 w-5" /> Explorar Destinos
              </button>
            </Link>
            <Link to="/packages">
              <button className="flex items-center gap-2 px-6 py-3 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold rounded-xl text-lg transition-colors" data-testid="search-btn">
                <MapPin className="h-5 w-5" /> Ver Pacotes
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Por que escolher Zenyatlas?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Globe, color: 'blue', title: 'Destinos Incríveis', desc: 'Catálogo completo com os melhores destinos turísticos do mundo', testId: 'feature-card-destinations' },
              { icon: MapPin, color: 'purple', title: 'Mapas Interativos', desc: 'Visualize destinos no mapa e explore localizações em tempo real', testId: 'feature-card-maps' },
              { icon: Calendar, color: 'green', title: 'Reservas Fáceis', desc: 'Reserve passagens, escolha transportes e gerencie suas viagens', testId: 'feature-card-booking' },
            ].map(({ icon: Icon, color, title, desc, testId }) => (
              <div key={title} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow" data-testid={testId}>
                <div className={`w-16 h-16 bg-${color}-100 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className={`h-8 w-8 text-${color}-600`} />
                </div>
                <h3 className="text-xl font-bold mb-2 text-center">{title}</h3>
                <p className="text-gray-600 text-center">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinos em destaque */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Destinos em Destaque</h2>
            <Link to="/catalog">
              <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium" data-testid="view-all-btn">
                Ver Todos <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-500" data-testid="loading-state">
              Carregando destinos...
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="featured-destinations">
              {featuredDestinations.map(destination => (
                <DestinationCard key={destination.id} destination={destination} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Estatísticas */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: '200+', label: 'Destinos Disponíveis' },
              { value: '15k+', label: 'Viajantes Satisfeitos' },
              { value: '50+', label: 'Países Atendidos' },
              { value: '4.8', label: 'Avaliação Média', icon: Star },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="flex items-center justify-center gap-1">
                  {Icon && <Icon className="h-5 w-5 text-yellow-400 fill-yellow-400" />}
                  <span className="text-3xl font-bold text-blue-600">{value}</span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto text-center">
          <Plane className="h-14 w-14 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">Pronto para sua próxima aventura?</h2>
          <p className="text-xl mb-8 opacity-90">
            Comece a explorar destinos e planeje a viagem dos seus sonhos hoje mesmo!
          </p>
          <Link to="/catalog">
            <button className="flex items-center gap-2 mx-auto px-8 py-3 bg-white text-blue-600 font-bold rounded-xl text-lg hover:bg-blue-50 transition-colors shadow-lg" data-testid="cta-btn">
              Começar Agora <ArrowRight className="h-5 w-5" />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
