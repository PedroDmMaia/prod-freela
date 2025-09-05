import React, { useState } from 'react';
import { Lightbulb, X, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Suggestion } from '../../types';

export function FloatingSuggestions() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [suggestion, setSuggestion] = useState({
    title: '',
    description: '',
    category: 'improvement' as Suggestion['category']
  });

  const handleSubmit = () => {
    if (!suggestion.title.trim() || !suggestion.description.trim()) return;
    
    // Simulate sending suggestion
    alert('Sugestão enviada com sucesso! Obrigado pelo feedback.');
    setSuggestion({ title: '', description: '', category: 'improvement' });
    setIsOpen(false);
  };

  if (user?.role === 'admin') return null;

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 hover:scale-110 z-40 flex items-center justify-center"
        title="Enviar sugestão"
      >
        <Lightbulb className="h-6 w-6" />
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Enviar Sugestão</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={suggestion.category}
                  onChange={(e) => setSuggestion({ ...suggestion, category: e.target.value as Suggestion['category'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="improvement">Melhoria</option>
                  <option value="feature">Nova Funcionalidade</option>
                  <option value="bug">Correção de Bug</option>
                  <option value="other">Outro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título
                </label>
                <input
                  type="text"
                  value={suggestion.title}
                  onChange={(e) => setSuggestion({ ...suggestion, title: e.target.value })}
                  placeholder="Resumo da sua sugestão"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={suggestion.description}
                  onChange={(e) => setSuggestion({ ...suggestion, description: e.target.value })}
                  rows={4}
                  placeholder="Descreva sua sugestão em detalhes..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSubmit}
                disabled={!suggestion.title.trim() || !suggestion.description.trim()}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Send className="h-4 w-4" />
                <span>Enviar</span>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}