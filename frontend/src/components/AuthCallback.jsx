import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Página de callback do Google OAuth.
 * URL: /auth/callback?session_id=xxx&name=...&email=...&picture=...
 */
const AuthCallback = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { processGoogleCallback } = useAuth();
  const [msg, setMsg] = useState('Finalizando login com Google...');

  useEffect(() => {
    const run = async () => {
      const sessionId = params.get('session_id');
      const error     = params.get('error');

      if (error || !sessionId) {
        const msg = error === 'google_not_configured'
          ? 'Google OAuth não configurado. Configure o Client ID no servidor.'
          : 'Falha no login com Google.';
        setMsg(msg);
        setTimeout(() => navigate('/login?error=google_failed'), 2500);
        return;
      }

      const userData = {
        name:    decodeURIComponent(params.get('name')    || ''),
        email:   decodeURIComponent(params.get('email')   || ''),
        picture: decodeURIComponent(params.get('picture') || ''),
      };

      const ok = await processGoogleCallback(sessionId, userData.email ? userData : null);
      if (ok) {
        navigate('/catalog', { replace: true });
      } else {
        setMsg('Sessão inválida. Tente novamente.');
        setTimeout(() => navigate('/login?error=google_failed'), 2000);
      }
    };
    run();
  }, []); // eslint-disable-line

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700">
      <div className="bg-white rounded-2xl p-10 shadow-2xl text-center max-w-sm w-full">
        <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-5" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Zenyatlas</h2>
        <p className="text-gray-500 text-sm">{msg}</p>
      </div>
    </div>
  );
};

export default AuthCallback;
