import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000, // 10 segundos
});

// Injeta session_id em toda requisição automaticamente
api.interceptors.request.use(config => {
  const sessionId = localStorage.getItem('session_id');
  if (sessionId) {
    config.headers['Authorization'] = `Bearer ${sessionId}`;
  }
  return config;
});

// 401 → limpa sessão e redireciona para login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      const path = window.location.pathname;
      // Não redirecionar se já está no login ou no callback
      if (path !== '/login' && path !== '/auth/callback') {
        localStorage.removeItem('session_id');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ── Destinos ──────────────────────────────────────────────
export const destinationsAPI = {
  getAll:  (params = {}) => api.get('/destinations', { params }),
  getById: (id)          => api.get(`/destinations/${id}`),
  search:  (q)           => api.get('/destinations', { params: { search: q } }),
};

// ── Pacotes ───────────────────────────────────────────────
export const packagesAPI = {
  getAll:  (params = {}) => api.get('/packages', { params }),
  getById: (id)          => api.get(`/packages/${id}`),
};

// ── Reservas ──────────────────────────────────────────────
export const bookingsAPI = {
  getAll:        ()         => api.get('/bookings'),
  create:        (data)     => api.post('/bookings', data),
  cancel:        (id)       => api.delete(`/bookings/${id}`),
  updatePayment: (id, data) => api.put(`/bookings/${id}/payment`, data),
};

// ── Favoritos ─────────────────────────────────────────────
export const favoritesAPI = {
  getAll:              ()        => api.get('/favorites'),
  add:                 (data)    => api.post('/favorites', data),
  remove:              (id)      => api.delete(`/favorites/${id}`),
  removeByDestination: (destId)  => api.delete(`/favorites/by-destination/${destId}`),
};

// ── Promoções ─────────────────────────────────────────────
export const promotionsAPI = {
  getAll: () => api.get('/promotions'),
};

// ── Transportes ───────────────────────────────────────────
export const transportsAPI = {
  getAll: (params = {}) => api.get('/transports', { params }),
};

// ── Admin ─────────────────────────────────────────────────
export const adminAPI = {
  getStats:            ()           => api.get('/admin/stats'),
  getAllBookings:       ()           => api.get('/admin/bookings'),
  updateBookingStatus: (id, status) =>
    api.put(`/admin/bookings/${id}/status`, null, { params: { status } }),
};

export default api;
