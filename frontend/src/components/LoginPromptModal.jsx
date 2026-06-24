import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, X } from 'lucide-react';

/**
 * Modal que aparece quando o usuário tenta fazer algo que precisa de login.
 */
const LoginPromptModal = ({ isOpen, onClose, action = 'realizar esta ação' }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="h-8 w-8 text-blue-600" />
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Login necessário
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Para {action}, você precisa estar logado na sua conta.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium py-2.5 rounded-xl transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => navigate('/login')}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            Fazer Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPromptModal;
