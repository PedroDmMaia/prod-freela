import React, { useState } from 'react';
import { Send, Search, MessageCircle, User, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockChatMessages, mockConversations, mockTeachers, mockStudents } from '../../data/mockData';

// Função para obter data/hora no fuso de São Paulo
const getSaoPauloTime = () => {
  return new Date().toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getSaoPauloTimeISO = () => {
  const now = new Date();
  const saoPauloTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  return saoPauloTime.toISOString();
};

export function Chat() {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState([...mockChatMessages]);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [selectedUserForNewChat, setSelectedUserForNewChat] = useState<string>('');

  // Definir todos os usuários do sistema
  const getAllUsers = () => {
    const adminUser = { 
      id: '1', 
      name: 'Administrador', 
      email: 'admin@escola.com', 
      role: 'admin' as const,
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop',
      isActive: true,
      isApproved: true
    };
    
    const activeTeachers = mockTeachers.filter(t => t.isActive && t.isApproved);
    const activeStudents = mockStudents.filter(s => s.isActive);
    
    return [adminUser, ...activeTeachers, ...activeStudents];
  };

  // Filter conversations based on user role
  const getFilteredConversations = () => {
    return mockConversations.filter(conv => 
      conv.participants.includes(user?.id || '')
    );
  };

  // Get available users to start new conversations
  const getAvailableUsers = () => {
    const allUsers = getAllUsers();
    
    // Remove o próprio usuário da lista e professores ocultos (exceto para admin)
    return allUsers.filter(availableUser => {
      if (availableUser.id === user?.id) return false;
      
      // Se for professor e estiver oculto, só mostra para admin
      if (availableUser.role === 'teacher' && availableUser.isVisible === false) {
        return user?.role === 'admin';
      }
      
      return true;
    });
  };

  const conversations = getFilteredConversations();
  const availableUsers = getAvailableUsers();

  const getOtherParticipant = (conversation: any) => {
    const otherUserId = conversation.participants.find((id: string) => id !== user?.id);
    const allUsers = getAllUsers();
    
    return allUsers.find(u => u.id === otherUserId) || { 
      id: otherUserId, 
      name: 'Usuário Desconhecido', 
      role: 'unknown', 
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop' 
    };
  };

  const startNewConversation = () => {
    if (!selectedUserForNewChat) return;
    
    // Check if conversation already exists
    const existingConversation = mockConversations.find(conv => 
      conv.participants.includes(user?.id || '') && conv.participants.includes(selectedUserForNewChat)
    );
    
    if (existingConversation) {
      setSelectedConversation(selectedUserForNewChat);
    } else {
      // Create new conversation
      const newConversation = {
        id: Date.now().toString(),
        participants: [user?.id || '', selectedUserForNewChat],
        updatedAt: getSaoPauloTimeISO()
      };
      mockConversations.push(newConversation);
      
      // Save conversations to localStorage
      localStorage.setItem('eduScheduleConversations', JSON.stringify(mockConversations));
      
      setSelectedConversation(selectedUserForNewChat);
    }
    
    setShowNewChatModal(false);
    setSelectedUserForNewChat('');
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const message = {
      id: Date.now().toString(),
      senderId: user?.id || '',
      receiverId: selectedConversation,
      message: newMessage,
      timestamp: getSaoPauloTimeISO(),
      isRead: false
    };

    // Add to both local state and global mock data
    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    mockChatMessages.push(message);
    
    // Update conversation's last message
    const conversationIndex = mockConversations.findIndex(conv => 
      conv.participants.includes(selectedConversation) && conv.participants.includes(user?.id || '')
    );
    if (conversationIndex !== -1) {
      mockConversations[conversationIndex].lastMessage = message;
      mockConversations[conversationIndex].updatedAt = getSaoPauloTimeISO();
    }
    
    setNewMessage('');
  };

  const conversationMessages = selectedConversation 
    ? messages.filter(msg => 
        (msg.senderId === user?.id && msg.receiverId === selectedConversation) ||
        (msg.senderId === selectedConversation && msg.receiverId === user?.id)
      )
    : [];

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'teacher': return 'Professor';
      case 'student': return 'Aluno';
      default: return 'Usuário';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
        <p className="text-gray-600 mt-1">
          Converse com outros usuários da plataforma
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-[600px] flex">
        {/* Conversations List */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900">Conversas</h3>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Nova conversa"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar conversas..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-4 text-center">
                <MessageCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Nenhuma conversa ainda</p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  Iniciar nova conversa
                </button>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {conversations.map(conversation => {
                  const otherUser = getOtherParticipant(conversation);
                  const otherUserId = conversation.participants.find(id => id !== user?.id);

                  return (
                    <button
                      key={conversation.id}
                      onClick={() => setSelectedConversation(otherUserId || null)}
                      className={`w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors ${
                        selectedConversation === otherUserId
                          ? 'bg-blue-50 border border-blue-200'
                          : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={otherUser.avatar}
                          alt={otherUser.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-gray-900 truncate">{otherUser.name}</p>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              otherUser.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                              otherUser.role === 'teacher' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {getRoleLabel(otherUser.role)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.lastMessage?.message || 'Sem mensagens'}
                          </p>
                        </div>
                        {conversation.lastMessage && !conversation.lastMessage.isRead && conversation.lastMessage.senderId !== user?.id && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <img
                    src={getOtherParticipant(conversations.find(c => c.participants.includes(selectedConversation))!).avatar}
                    alt="User"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium text-gray-900">
                        {getOtherParticipant(conversations.find(c => c.participants.includes(selectedConversation))!).name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        getOtherParticipant(conversations.find(c => c.participants.includes(selectedConversation))!).role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        getOtherParticipant(conversations.find(c => c.participants.includes(selectedConversation))!).role === 'teacher' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {getRoleLabel(getOtherParticipant(conversations.find(c => c.participants.includes(selectedConversation))!).role)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {conversationMessages.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Nenhuma mensagem ainda</p>
                    <p className="text-xs text-gray-400">Envie a primeira mensagem!</p>
                  </div>
                ) : (
                  conversationMessages.map(message => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderId === user?.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{message.message}</p>
                        <p className={`text-xs mt-1 ${
                          message.senderId === user?.id ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {new Date(message.timestamp).toLocaleTimeString('pt-BR', { 
                            timeZone: 'America/Sao_Paulo',
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Digite sua mensagem..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Selecione uma conversa</h3>
                <p className="text-gray-600 mb-4">Escolha uma conversa para começar a trocar mensagens</p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Iniciar Nova Conversa
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Nova Conversa</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selecionar usuário
                </label>
                <select
                  value={selectedUserForNewChat}
                  onChange={(e) => setSelectedUserForNewChat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Escolha um usuário...</option>
                  {availableUsers.map(availableUser => (
                    <option key={availableUser.id} value={availableUser.id}>
                      {availableUser.name} - {getRoleLabel(availableUser.role)}
                    </option>
                  ))}
                </select>
              </div>

              {availableUsers.length === 0 && (
                <div className="text-center py-4">
                  <User className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Nenhum usuário disponível</p>
                </div>
              )}
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={startNewConversation}
                disabled={!selectedUserForNewChat}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Iniciar Conversa
              </button>
              <button
                onClick={() => {
                  setShowNewChatModal(false);
                  setSelectedUserForNewChat('');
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