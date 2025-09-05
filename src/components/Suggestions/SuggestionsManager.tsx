import React, { useState } from 'react';
import { MessageCircle, Send, CheckCircle, Clock, X, Eye, Filter, Users, GraduationCap, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockSuggestions } from '../../data/mockData';
import { Suggestion } from '../../types';

export function SuggestionsManager() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<Suggestion[]>(mockSuggestions);
  const [showNewSuggestion, setShowNewSuggestion] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [filterRole, setFilterRole] = useState<'all' | 'teacher' | 'student'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed'>('all');
  const [newSuggestion, setNewSuggestion] = useState({
    title: '',
    description: '',
    category: 'improvement' as Suggestion['category']
  });
  const [adminResponse, setAdminResponse] = useState('');

  const handleSubmitSuggestion = () => {
    if (!newSuggestion.title.trim() || !newSuggestion.description.trim()) return;

    const suggestion: Suggestion = {
      id: Date.now().toString(),
      userId: user?.id || '',
      userName: user?.name || '',
      userRole: user?.role as 'teacher' | 'student',
      title: newSuggestion.title,
      description: newSuggestion.description,
      category: newSuggestion.category,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setSuggestions([suggestion, ...suggestions]);
    setNewSuggestion({ title: '', description: '', category: 'improvement' });
    setShowNewSuggestion(false);
  };

  const handleUpdateSuggestionStatus = (suggestionId: string, status: Suggestion['status'], response?: string) => {
    setSuggestions(suggestions.map(s => 
      s.id === suggestionId 
        ? { ...s, status, adminResponse: response }
        : s
    ));
    setSelectedSuggestion(null);
    setAdminResponse('');
  };

  const getUserSuggestions = () => {
    if (user?.role === 'admin') {
      let filtered = suggestions;
      
      // Filtro por role
      if (filterRole !== 'all') {
        filtered = filtered.filter(s => s.userRole === filterRole);
      }
      
      // Filtro por status
      if (filterStatus !== 'all') {
        if (filterStatus === 'pending') {
          filtered = filtered.filter(s => s.status === 'pending');
        } else if (filterStatus === 'reviewed') {
          filtered = filtered.filter(s => s.status !== 'pending');
        }
      }
      
      return filtered;
    }
    return suggestions.filter(s => s.userId === user?.id);
  };

  const getStatusColor = (status: Suggestion['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      case 'implemented': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: Suggestion['status']) => {
    switch (status) {
      case 'pending': return Clock;
      case 'reviewed': return Eye;
      case 'implemented': return CheckCircle;
      case 'rejected': return X;
      default: return Clock;
    }
  };

  const getCategoryLabel = (category: Suggestion['category']) => {
    switch (category) {
      case 'feature': return 'Nova Funcionalidade';
      case 'improvement': return 'Melhoria';
      case 'bug': return 'Correção de Bug';
      case 'other': return 'Outro';
      default: return category;
    }
  };

  const getRoleIcon = (role: 'teacher' | 'student') => {
    return role === 'teacher' ? GraduationCap : User;
  };

  const getRoleColor = (role: 'teacher' | 'student') => {
    return role === 'teacher' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  const getRoleLabel = (role: 'teacher' | 'student') => {
    return role === 'teacher' ? 'Professor' : 'Aluno';
  };

  const userSuggestions = getUserSuggestions();
  const pendingSuggestions = userSuggestions.filter(s => s.status === 'pending');
  const reviewedSuggestions = userSuggestions.filter(s => s.status !== 'pending');

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {user?.role === 'admin' ? 'Gerenciar Sugestões' : 'Sugestões de Melhoria'}
        </h1>
        <p className="text-gray-600 mt-1">
          {user?.role === 'admin' 
            ? 'Visualize e responda às sugestões dos usuários'
            : 'Envie suas ideias para melhorar a plataforma'
          }
        </p>
      </div>

      {/* Admin Filters */}
      {user?.role === 'admin' && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center space-x-4 mb-4">
            <Filter className="h-5 w-5 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">Filtros</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por Usuário</label>
              <div className="flex space-x-2">
                {[
                  { key: 'all', label: 'Todos', icon: Users, count: suggestions.length },
                  { key: 'teacher', label: 'Professores', icon: GraduationCap, count: suggestions.filter(s => s.userRole === 'teacher').length },
                  { key: 'student', label: 'Alunos', icon: User, count: suggestions.filter(s => s.userRole === 'student').length }
                ].map(({ key, label, icon: Icon, count }) => (
                  <button
                    key={key}
                    onClick={() => setFilterRole(key as any)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterRole === key
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label} ({count})</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por Status</label>
              <div className="flex space-x-2">
                {[
                  { key: 'all', label: 'Todas', count: userSuggestions.length },
                  { key: 'pending', label: 'Pendentes', count: pendingSuggestions.length },
                  { key: 'reviewed', label: 'Analisadas', count: reviewedSuggestions.length }
                ].map(({ key, label, count }) => (
                  <button
                    key={key}
                    onClick={() => setFilterStatus(key as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === key
                        ? 'bg-purple-100 text-purple-800 border border-purple-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {label} ({count})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Statistics for Admin */}
      {user?.role === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-xl font-bold text-gray-900">{suggestions.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-xl font-bold text-gray-900">{suggestions.filter(s => s.status === 'pending').length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Implementadas</p>
                <p className="text-xl font-bold text-gray-900">{suggestions.filter(s => s.status === 'implemented').length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Professores</p>
                <p className="text-xl font-bold text-gray-900">{suggestions.filter(s => s.userRole === 'teacher').length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Suggestion Button for non-admin users */}
      {user?.role !== 'admin' && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowNewSuggestion(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Send className="h-4 w-4" />
            <span>Nova Sugestão</span>
          </button>
        </div>
      )}

      {/* New Suggestion Form */}
      {showNewSuggestion && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Nova Sugestão</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria
              </label>
              <select
                value={newSuggestion.category}
                onChange={(e) => setNewSuggestion({ ...newSuggestion, category: e.target.value as Suggestion['category'] })}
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
                value={newSuggestion.title}
                onChange={(e) => setNewSuggestion({ ...newSuggestion, title: e.target.value })}
                placeholder="Resumo da sua sugestão"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                value={newSuggestion.description}
                onChange={(e) => setNewSuggestion({ ...newSuggestion, description: e.target.value })}
                rows={4}
                placeholder="Descreva sua sugestão em detalhes..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleSubmitSuggestion}
                disabled={!newSuggestion.title.trim() || !newSuggestion.description.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4 inline mr-2" />
                Enviar Sugestão
              </button>
              <button
                onClick={() => {
                  setShowNewSuggestion(false);
                  setNewSuggestion({ title: '', description: '', category: 'improvement' });
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suggestions List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            {user?.role === 'admin' ? 'Sugestões dos Usuários' : 'Histórico de Sugestões'}
          </h3>
          {user?.role === 'admin' && (
            <p className="text-sm text-gray-600 mt-1">
              Mostrando {userSuggestions.length} de {suggestions.length} sugestões
            </p>
          )}
        </div>

        <div className="p-6">
          {userSuggestions.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma sugestão encontrada</h3>
              <p className="text-gray-600">
                {user?.role === 'admin' 
                  ? 'Não há sugestões que correspondam aos filtros selecionados.'
                  : 'Você ainda não enviou nenhuma sugestão.'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {userSuggestions.map(suggestion => {
                const StatusIcon = getStatusIcon(suggestion.status);
                const RoleIcon = getRoleIcon(suggestion.userRole);
                return (
                  <div key={suggestion.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-medium text-gray-900">{suggestion.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(suggestion.status)}`}>
                            <StatusIcon className="h-3 w-3 inline mr-1" />
                            {suggestion.status === 'pending' ? 'Pendente' :
                             suggestion.status === 'reviewed' ? 'Analisada' :
                             suggestion.status === 'implemented' ? 'Implementada' :
                             'Rejeitada'}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                            {getCategoryLabel(suggestion.category)}
                          </span>
                        </div>
                        
                        {user?.role === 'admin' && (
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(suggestion.userRole)}`}>
                              <RoleIcon className="h-3 w-3 inline mr-1" />
                              {getRoleLabel(suggestion.userRole)}
                            </span>
                            <span className="text-sm text-gray-600">
                              Por: {suggestion.userName}
                            </span>
                          </div>
                        )}
                        
                        <p className="text-gray-700 mb-3">{suggestion.description}</p>
                        
                        {suggestion.adminResponse && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                            <p className="text-sm font-medium text-blue-800 mb-1">Resposta da Administração:</p>
                            <p className="text-sm text-blue-700">{suggestion.adminResponse}</p>
                          </div>
                        )}
                        
                        <p className="text-xs text-gray-500">
                          {new Date(suggestion.createdAt).toLocaleDateString('pt-BR')} às {' '}
                          {new Date(suggestion.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      
                      {user?.role === 'admin' && suggestion.status === 'pending' && (
                        <button
                          onClick={() => setSelectedSuggestion(suggestion)}
                          className="ml-4 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                        >
                          Responder
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Admin Response Modal */}
      {selectedSuggestion && user?.role === 'admin' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Responder Sugestão
            </h3>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(selectedSuggestion.userRole)}`}>
                    {getRoleLabel(selectedSuggestion.userRole)}
                  </span>
                  <span className="text-sm text-gray-600">{selectedSuggestion.userName}</span>
                </div>
                <h4 className="font-medium text-gray-900">{selectedSuggestion.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{selectedSuggestion.description}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedSuggestion.status}
                  onChange={(e) => setSelectedSuggestion({ ...selectedSuggestion, status: e.target.value as Suggestion['status'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">Pendente</option>
                  <option value="reviewed">Analisada</option>
                  <option value="implemented">Implementada</option>
                  <option value="rejected">Rejeitada</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resposta (opcional)</label>
                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  rows={3}
                  placeholder="Resposta para o usuário..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => handleUpdateSuggestionStatus(selectedSuggestion.id, selectedSuggestion.status, adminResponse)}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Salvar
              </button>
              <button
                onClick={() => {
                  setSelectedSuggestion(null);
                  setAdminResponse('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}