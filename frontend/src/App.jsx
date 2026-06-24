import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider }      from './contexts/AuthContext';
import AuthCallback          from './components/AuthCallback';
import ProtectedRoute        from './components/ProtectedRoute';
import Navbar                from './components/Navbar';

// Páginas públicas (sem login)
import Login                 from './pages/Login';
import Home                  from './pages/Home';
import Catalog               from './pages/Catalog';
import DestinationDetail     from './pages/DestinationDetail';
import Packages              from './pages/Packages';
import Promotions            from './pages/Promotions';
import Accommodations        from './pages/Accommodations';
import Contact               from './pages/Contact';

// Páginas protegidas (precisam de login)
import Favorites             from './pages/Favorites';
import MyBookings            from './pages/MyBookings';
import NewBooking            from './pages/NewBooking';

import './App.css';

const HIDE_NAVBAR = ['/login', '/auth/callback'];

function Layout() {
  const { pathname } = useLocation();
  const showNavbar = !HIDE_NAVBAR.includes(pathname);

  return (
    <div className="App min-h-screen bg-gray-50">
      {showNavbar && <Navbar />}
      <Routes>
        {/* ── Rotas PÚBLICAS (qualquer um acessa) ──────────── */}
        <Route path="/"              element={<Home />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Catálogo e detalhes — públicos */}
        <Route path="/catalog"         element={<Catalog />} />
        <Route path="/destination/:id" element={<DestinationDetail />} />
        <Route path="/packages"        element={<Packages />} />
        <Route path="/promotions"      element={<Promotions />} />
        <Route path="/accommodations"  element={<Accommodations />} />
        <Route path="/contact"         element={<Contact />} />

        {/* ── Rotas PROTEGIDAS (precisam de login) ─────────── */}
        <Route path="/favorites"       element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
        <Route path="/bookings"        element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/minhas-reservas" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/nova-reserva"    element={<ProtectedRoute><NewBooking /></ProtectedRoute>} />
      </Routes>
      <Toaster position="top-right" richColors />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
