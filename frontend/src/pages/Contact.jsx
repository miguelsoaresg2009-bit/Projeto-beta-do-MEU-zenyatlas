import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Check } from 'lucide-react';
import { toast } from 'sonner';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulação — integrar com endpoint real se necessário
    toast.success('Mensagem enviada com sucesso! Responderemos em breve.');
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Fale Conosco</h1>
          <p className="text-gray-500 mt-1">Estamos aqui para ajudar na sua próxima aventura</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Info de contato */}
          <div className="space-y-4">
            {[
              { icon: Mail, title: 'E-mail', value: 'contato@zenyatlas.com', color: 'blue' },
              { icon: Phone, title: 'Telefone', value: '+55 (11) 9999-9999', color: 'green' },
              { icon: MapPin, title: 'Endereço', value: 'São Paulo, SP — Brasil', color: 'purple' },
            ].map(({ icon: Icon, title, value, color }) => (
              <div key={title} className={`bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4`}>
                <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-5 w-5 text-${color}-600`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{title}</p>
                  <p className="font-semibold text-gray-800">{value}</p>
                </div>
              </div>
            ))}

            <div className="bg-blue-600 rounded-2xl p-5 text-white">
              <h3 className="font-bold mb-2">Horário de Atendimento</h3>
              <p className="text-sm text-blue-100">Segunda a Sexta: 9h às 18h</p>
              <p className="text-sm text-blue-100">Sábado: 9h às 13h</p>
            </div>
          </div>

          {/* Formulário */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
            {sent ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Mensagem Enviada!</h2>
                <p className="text-gray-500">Entraremos em contato em até 24 horas.</p>
                <button onClick={() => setSent(false)}
                  className="mt-4 px-5 py-2 border border-gray-200 hover:bg-gray-50 rounded-xl text-sm transition-colors">
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-bold mb-4">Envie sua mensagem</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                    <input required value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
                    <input required type="email" value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assunto</label>
                  <input value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem *</label>
                  <textarea required rows={5} value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
                <button type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors">
                  <Send className="h-4 w-4" /> Enviar Mensagem
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
