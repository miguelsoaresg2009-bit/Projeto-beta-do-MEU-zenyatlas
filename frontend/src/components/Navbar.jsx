import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plane, LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const Navbar = () => {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/catalog',        label: 'Destinos'     },
    { path: '/accommodations', label: 'Hospedagens'  },
    { path: '/packages',       label: 'Pacotes'      },
    { path: '/promotions',     label: 'Promoções'    },
    { path: '/contact',        label: 'Contato'      },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success('Até logo! 👋');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
    : '?';

  return (
    <nav className="bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/catalog" className="flex items-center gap-2">
            <Plane className="h-7 w-7 text-white" />
            <span className="text-xl font-bold text-white">Zenyatlas</span>
          </Link>

          {/* Links desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <Link key={item.path} to={item.path}>
                <span className={`relative px-4 py-2 text-sm font-medium text-white transition-opacity block ${
                  isActive(item.path) ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                }`}>
                  {item.label}
                  {isActive(item.path) && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400 rounded-t" />
                  )}
                </span>
              </Link>
            ))}
          </div>

          {/* User menu desktop */}
          {user && (
            <div className="hidden md:block relative">
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity"
              >
                {user.picture ? (
                  <img src={user.picture} alt={user.name}
                    className="w-8 h-8 rounded-full border-2 border-white/50 object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-blue-400 border-2 border-white/50 flex items-center justify-center text-xs font-bold">
                    {initials}
                  </div>
                )}
                <span className="text-sm font-medium max-w-[120px] truncate">{user.name}</span>
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    {[
                      { path: '/favorites',    icon: '💖', label: 'Favoritos'       },
                      { path: '/nova-reserva', icon: '➕', label: 'Nova Reserva'    },
                      { path: '/bookings',     icon: '📅', label: 'Minhas Reservas' },
                    ].map(item => (
                      <button key={item.path}
                        onClick={() => { navigate(item.path); setUserMenuOpen(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        {item.icon} {item.label}
                      </button>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={() => { handleLogout(); setUserMenuOpen(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                        <LogOut className="h-4 w-4" /> Sair
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Botão mobile */}
          <button className="md:hidden text-white p-1"
            onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Menu mobile */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-blue-400 pt-3 space-y-1">
            {navItems.map(item => (
              <Link key={item.path} to={item.path} onClick={() => setMenuOpen(false)}>
                <div className={`px-3 py-2.5 text-white text-sm font-medium rounded-lg ${
                  isActive(item.path) ? 'bg-blue-700' : 'hover:bg-blue-700/50'
                }`}>
                  {item.label}
                </div>
              </Link>
            ))}
            {user && (
              <div className="mt-2 pt-2 border-t border-blue-400 space-y-1">
                <div className="px-3 py-1 text-blue-200 text-xs">{user.email}</div>
                {[
                  { path: '/favorites', label: '💖 Favoritos'        },
                  { path: '/bookings',  label: '📅 Minhas Reservas'  },
                ].map(item => (
                  <button key={item.path}
                    onClick={() => { navigate(item.path); setMenuOpen(false); }}
                    className="w-full px-3 py-2.5 text-left text-white text-sm hover:bg-blue-700/50 rounded-lg">
                    {item.label}
                  </button>
                ))}
                <button onClick={handleLogout}
                  className="w-full px-3 py-2.5 text-left text-red-300 text-sm hover:bg-blue-700/50 rounded-lg flex items-center gap-2">
                  <LogOut className="h-4 w-4" /> Sair
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
