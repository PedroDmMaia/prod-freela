import React, { useState } from 'react';
import { User, Mail, Phone, Save, Edit3, Settings, Calendar, Clock, Edit, Trash2, Plus, MapPin, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TimeSlot, SpecialDay } from '../../types';
import { mockAvailability, mockSpecialDays } from '../../data/mockData';

export function Profile() {
  const { user, updateUser } = useAuth();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'availability' | 'special-days'>('info');
  const [availability, setAvailability] = useState<TimeSlot[]>(mockAvailability);
  const [specialDays, setSpecialDays] = useState<SpecialDay[]>(mockSpecialDays);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddSpecialDay, setShowAddSpecialDay] = useState(false);
  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:00',
  });
  const [editSlot, setEditSlot] = useState({
    id: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:00',
  });
  const [newSpecialDay, setNewSpecialDay] = useState({
    date: '',
    reason: '',
    type: 'personal' as SpecialDay['type']
  });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    hourlyRate: user?.hourlyRate || 0,
    education: user?.education || '',
    gender: user?.gender || '',
    cpf: user?.cpf || '',
    cep: user?.cep || '',
    address: user?.address || '',
    birthDate: user?.birthDate || '',
    videoUrl: user?.videoUrl || '',
    pixKey: user?.pixKey || '',
  });
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  // Load availability and special days from localStorage
  React.useEffect(() => {
    const savedAvailability = localStorage.getItem(`eduScheduleAvailability_${user?.id}`);
    if (savedAvailability) {
      try {
        setAvailability(JSON.parse(savedAvailability));
      } catch (error) {
        console.error('Erro ao carregar disponibilidade:', error);
      }
    }

    const savedSpecialDays = localStorage.getItem(`eduScheduleSpecialDays_${user?.id}`);
    if (savedSpecialDays) {
      try {
        setSpecialDays(JSON.parse(savedSpecialDays));
      } catch (error) {
        console.error('Erro ao carregar dias especiais:', error);
      }
    }
  }, [user?.id]);

  // Save availability to localStorage whenever it changes
  React.useEffect(() => {
    if (user?.id) {
      const storageKey = `eduScheduleAvailability_${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(availability));
      console.log('💾 Disponibilidade salva:', storageKey, availability);
      
      // Dispatch event para notificar outros componentes
      window.dispatchEvent(new CustomEvent('availabilityUpdated', { 
        detail: { teacherId: user.id, availability } 
      }));
    }
  }, [availability, user?.id]);

  // Save special days to localStorage whenever it changes
  React.useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`eduScheduleSpecialDays_${user.id}`, JSON.stringify(specialDays));
    }
  }, [specialDays, user?.id]);

  const handleSaveField = (field: string) => {
    if (user) {
      updateUser({ ...user, [field]: formData[field as keyof typeof formData] });
      setEditingField(null);
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCepChange = async (cep: string) => {
    handleChange('cep', cep);
    
    // Remove non-numeric characters
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length === 8) {
      setIsLoadingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          const fullAddress = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
          handleChange('address', fullAddress);
        } else {
          handleChange('address', '');
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        handleChange('address', '');
      } finally {
        setIsLoadingCep(false);
      }
    } else {
      handleChange('address', '');
    }
  };

  const daysOfWeek = [
    { id: 0, name: 'Domingo', short: 'Dom' },
    { id: 1, name: 'Segunda-feira', short: 'Seg' },
    { id: 2, name: 'Terça-feira', short: 'Ter' },
    { id: 3, name: 'Quarta-feira', short: 'Qua' },
    { id: 4, name: 'Quinta-feira', short: 'Qui' },
    { id: 5, name: 'Sexta-feira', short: 'Sex' },
    { id: 6, name: 'Sábado', short: 'Sáb' },
  ];

  const addTimeSlot = () => {
    if (!newSlot.startTime || !newSlot.endTime || newSlot.startTime >= newSlot.endTime) {
      return;
    }
    
    const slot: TimeSlot = {
      id: Date.now().toString(),
      dayOfWeek: newSlot.dayOfWeek,
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      isAvailable: true,
    };
    setAvailability([...availability, slot]);
    setShowAddForm(false);
    setNewSlot({ dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
  };

  const updateTimeSlot = () => {
    if (!editSlot.startTime || !editSlot.endTime || editSlot.startTime >= editSlot.endTime) {
      return;
    }
    
    setAvailability(availability.map(slot => 
      slot.id === editSlot.id 
        ? { ...slot, startTime: editSlot.startTime, endTime: editSlot.endTime }
        : slot
    ));
    setEditingSlot(null);
    setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
  };

  const startEditingSlot = (slot: TimeSlot) => {
    setEditingSlot(slot.id);
    setEditSlot({
      id: slot.id,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime
    });
  };

  const cancelEditingSlot = () => {
    setEditingSlot(null);
    setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
  };

  const removeTimeSlot = (id: string) => {
    setAvailability(availability.filter(slot => slot.id !== id));
  };

  const addSpecialDay = () => {
    const specialDay: SpecialDay = {
      id: Date.now().toString(),
      userId: user?.id || '',
      date: newSpecialDay.date,
      reason: newSpecialDay.reason,
      type: newSpecialDay.type,
    };
    setSpecialDays([...specialDays, specialDay]);
    setShowAddSpecialDay(false);
    setNewSpecialDay({ date: '', reason: '', type: 'personal' });
  };

  const removeSpecialDay = (id: string) => {
    setSpecialDays(specialDays.filter(day => day.id !== id));
  };

  const getUserSpecialDays = () => {
    return specialDays.filter(day => day.userId === user?.id);
  };

  const getSlotsByDay = (dayId: number) => {
    return availability.filter(slot => slot.dayOfWeek === dayId);
  };

  const renderEditableField = (field: string, label: string, type: string = 'text', icon?: React.ReactNode, options?: { value: string; label: string }[]) => {
    const isEditing = editingField === field;
    const value = formData[field as keyof typeof formData];

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {icon && <span className="inline-block mr-2">{icon}</span>}
          {label}
        </label>
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              {type === 'select' && options ? (
                <select
                  value={value as string}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione...</option>
                  {options.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              ) : type === 'textarea' ? (
                <textarea
                  value={value as string}
                  onChange={(e) => handleChange(field, e.target.value)}
                  rows={4}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Digite ${label.toLowerCase()}...`}
                />
              ) : (
                <input
                  type={type}
                  value={value as string}
                  onChange={(e) => field === 'cep' ? handleCepChange(e.target.value) : handleChange(field, type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={field === 'cep' ? '00000-000' : field === 'cpf' ? '000.000.000-00' : `Digite ${label.toLowerCase()}...`}
                />
              )}
              <button
                onClick={() => handleSaveField(field)}
                className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors"
                title="Salvar"
              >
                <Save className="h-4 w-4" />
              </button>
              <button
                onClick={() => setEditingField(null)}
                className="bg-gray-300 text-gray-700 p-2 rounded-lg hover:bg-gray-400 transition-colors"
                title="Cancelar"
              >
                ✕
              </button>
            </>
          ) : (
            <>
              <div className="flex-1 text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                {field === 'gender' && value ? 
                  (value === 'male' ? 'Masculino' : value === 'female' ? 'Feminino' : 'Outro') :
                 field === 'birthDate' && value ? 
                  new Date(value as string).toLocaleDateString('pt-BR') :
                 field === 'hourlyRate' && value ?
                  `R$ ${value}` :
                 value || 'Não informado'}
                {field === 'cep' && isLoadingCep && (
                  <span className="ml-2 text-blue-600">Buscando...</span>
                )}
              </div>
              <button
                onClick={() => setEditingField(field)}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
                title="Editar"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Perfil</h1>
          <p className="text-gray-600 mt-1">Gerencie suas informações pessoais</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('info')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'info'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <User className="h-4 w-4 inline mr-2" />
              Informações Pessoais
            </button>
            {user?.role === 'teacher' && (
              <>
                <button
                  onClick={() => setActiveTab('availability')}
                  data-tab="availability"
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'availability'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Clock className="h-4 w-4 inline mr-2" />
                  Disponibilidade
                </button>
                <button
                  onClick={() => setActiveTab('special-days')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'special-days'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Calendar className="h-4 w-4 inline mr-2" />
                  Dias Especiais
                </button>
              </>
            )}
            {user?.role === 'student' && (
              <button
                onClick={() => setActiveTab('special-days')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'special-days'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Calendar className="h-4 w-4 inline mr-2" />
                Dias Especiais
              </button>
            )}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-8">
              {/* Profile Header */}
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                <div className="flex-shrink-0">
                  <img
                    src={user?.avatar || `https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop`}
                    alt={user?.name}
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                </div>
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-bold text-gray-900">{user?.name}</h3>
                  <p className="text-lg text-blue-600 capitalize font-medium">{user?.role}</p>
                  {user?.role === 'teacher' && user?.hourlyRate && (
                    <div className="mt-2 inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full">
                      <span className="text-sm font-medium">R$ {user.hourlyRate}/hora</span>
                    </div>
                  )}
                  {user?.subjects && user.subjects.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 justify-center md:justify-start">
                      {user.subjects.map((subject, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Informações Básicas
                  </h4>
                  
                  <div className="space-y-4">
                    {renderEditableField('name', 'Nome completo', 'text', <User className="h-4 w-4" />)}
                    {renderEditableField('email', 'Email', 'email', <Mail className="h-4 w-4" />)}
                    {renderEditableField('phone', 'Telefone', 'tel', <Phone className="h-4 w-4" />)}
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Dados Pessoais
                  </h4>
                  
                  <div className="space-y-4">
                    {renderEditableField('gender', 'Sexo', 'select', null, [
                      { value: 'male', label: 'Masculino' },
                      { value: 'female', label: 'Feminino' },
                      { value: 'other', label: 'Outro' }
                    ])}
                    {renderEditableField('cpf', 'CPF', 'text')}
                    {renderEditableField('cep', 'CEP', 'text')}
                    {renderEditableField('address', 'Endereço', 'text', <MapPin className="h-4 w-4" />)}
                    {user?.role === 'student' && renderEditableField('birthDate', 'Data de Nascimento', 'date')}
                  </div>
                </div>
              </div>

              {/* Professional Information (Teachers only) */}
              {user?.role === 'teacher' && (
                <div className="space-y-6">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Informações Profissionais
                  </h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      {renderEditableField('education', 'Formação', 'text')}
                      {renderEditableField('hourlyRate', 'Valor por hora (R$)', 'number')}
                    </div>
                    <div className="space-y-4">
                      {renderEditableField('pixKey', 'Chave PIX', 'text')}
                      {renderEditableField('videoUrl', 'Vídeo de Apresentação', 'url')}
                    </div>
                  </div>

                  <div>
                    {renderEditableField('bio', 'Descrição Profissional', 'textarea')}
                  </div>
                </div>
              )}

              {/* Student Biography */}
              {user?.role === 'student' && (
                <div className="space-y-6">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Sobre Você
                  </h4>
                  
                  <div>
                    {renderEditableField('bio', 'Biografia', 'textarea')}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'availability' && user?.role === 'teacher' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Configurar Disponibilidade</h3>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar Horário</span>
                </button>
              </div>

              {showAddForm && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <Plus className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium text-blue-900">Adicionar Novo Horário</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dia da Semana</label>
                      <select
                        value={newSlot.dayOfWeek}
                        onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        {daysOfWeek.map(day => (
                          <option key={day.id} value={day.id}>{day.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Hora Início</label>
                      <input
                        type="time"
                        value={newSlot.startTime}
                        onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                      <input
                        type="time"
                        value={newSlot.endTime}
                        onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 mt-4">
                    <button
                      onClick={addTimeSlot}
                      disabled={!newSlot.startTime || !newSlot.endTime || newSlot.startTime >= newSlot.endTime}
                      className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Adicionar</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowAddForm(false);
                        setNewSlot({ dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
                      }}
                      className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                  {newSlot.startTime && newSlot.endTime && newSlot.startTime >= newSlot.endTime && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">⚠️ A hora de início deve ser anterior à hora de fim</p>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                  <h4 className="font-medium text-gray-900">Horários por Dia da Semana</h4>
                  <p className="text-sm text-gray-600 mt-1">Configure seus horários disponíveis para cada dia</p>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {daysOfWeek.map(day => {
                    const daySlots = getSlotsByDay(day.id);
                    return (
                      <div key={day.id} className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${
                              daySlots.length > 0 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-gray-100 text-gray-500'
                            }`}>
                              {day.short}
                            </div>
                            <div>
                              <h5 className="font-medium text-gray-900">{day.name}</h5>
                              <p className="text-sm text-gray-500">
                                {daySlots.length === 0 
                                  ? 'Nenhum horário configurado' 
                                  : `${daySlots.length} horário${daySlots.length > 1 ? 's' : ''} configurado${daySlots.length > 1 ? 's' : ''}`
                                }
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setEditingSlot(`new-${day.id}`);
                              setEditSlot({
                                id: `new-${day.id}`,
                                dayOfWeek: day.id,
                                startTime: '08:00',
                                endTime: '09:00'
                              });
                            }}
                            className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            title={`Adicionar horário para ${day.name}`}
                          >
                            <Plus className="h-4 w-4" />
                            <span className="hidden sm:inline">Adicionar</span>
                          </button>
                        </div>
                        
                        {/* Formulário inline para adicionar novo horário */}
                        {editingSlot === `new-${day.id}` && (
                          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center space-x-2 mb-3">
                              <Plus className="h-5 w-5 text-blue-600" />
                              <h6 className="font-medium text-blue-900">Novo Horário - {day.name}</h6>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hora Início</label>
                                <input
                                  type="time"
                                  value={editSlot.startTime}
                                  onChange={(e) => setEditSlot({ ...editSlot, startTime: e.target.value })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                                <input
                                  type="time"
                                  value={editSlot.endTime}
                                  onChange={(e) => setEditSlot({ ...editSlot, endTime: e.target.value })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                />
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => {
                                  if (!editSlot.startTime || !editSlot.endTime || editSlot.startTime >= editSlot.endTime) {
                                    return;
                                  }
                                  
                                  const newSlot: TimeSlot = {
                                    id: Date.now().toString(),
                                    dayOfWeek: day.id,
                                    startTime: editSlot.startTime,
                                    endTime: editSlot.endTime,
                                    isAvailable: true,
                                  };
                                  setAvailability([...availability, newSlot]);
                                  setEditingSlot(null);
                                  setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
                                }}
                                disabled={!editSlot.startTime || !editSlot.endTime || editSlot.startTime >= editSlot.endTime}
                                className="flex items-center space-x-2 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Plus className="h-4 w-4" />
                                <span>Adicionar</span>
                              </button>
                              <button
                                onClick={() => {
                                  setEditingSlot(null);
                                  setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
                                }}
                                className="flex items-center space-x-2 bg-gray-500 text-white px-3 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                                <span>Cancelar</span>
                              </button>
                            </div>
                            {editSlot.startTime && editSlot.endTime && editSlot.startTime >= editSlot.endTime && (
                              <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                                <p className="text-sm text-red-600">⚠️ A hora de início deve ser anterior à hora de fim</p>
                              </div>
                            )}
                          </div>
                        )}

                        {daySlots.length > 0 && (
                          <div className="space-y-3">
                            {daySlots.map(slot => (
                              <div key={slot.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                {editingSlot === slot.id ? (
                                  <div>
                                    <div className="flex items-center space-x-2 mb-3">
                                      <Edit className="h-5 w-5 text-blue-600" />
                                      <h6 className="font-medium text-blue-900">Editando Horário</h6>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora Início</label>
                                        <input
                                          type="time"
                                          value={editSlot.startTime}
                                          onChange={(e) => setEditSlot({ ...editSlot, startTime: e.target.value })}
                                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                                        <input
                                          type="time"
                                          value={editSlot.endTime}
                                          onChange={(e) => setEditSlot({ ...editSlot, endTime: e.target.value })}
                                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-3 mt-4">
                                      <button
                                        onClick={() => {
                                          if (!editSlot.startTime || !editSlot.endTime || editSlot.startTime >= editSlot.endTime) {
                                            return;
                                          }
                                          
                                          setAvailability(availability.map(s => 
                                            s.id === editSlot.id 
                                              ? { ...s, startTime: editSlot.startTime, endTime: editSlot.endTime }
                                              : s
                                          ));
                                          setEditingSlot(null);
                                          setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
                                        }}
                                        disabled={!editSlot.startTime || !editSlot.endTime || editSlot.startTime >= editSlot.endTime}
                                        className="flex items-center space-x-2 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        <Save className="h-4 w-4" />
                                        <span>Salvar</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setEditingSlot(null);
                                          setEditSlot({ id: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
                                        }}
                                        className="flex items-center space-x-2 bg-gray-500 text-white px-3 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                                      >
                                        <X className="h-4 w-4" />
                                        <span>Cancelar</span>
                                      </button>
                                    </div>
                                    {editSlot.startTime && editSlot.endTime && editSlot.startTime >= editSlot.endTime && (
                                      <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                                        <p className="text-sm text-red-600">⚠️ A hora de início deve ser anterior à hora de fim</p>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <Clock className="h-4 w-4 text-blue-600" />
                                      </div>
                                      <div>
                                        <p className="font-medium text-gray-900">
                                          {slot.startTime} - {slot.endTime}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                          Duração: {(() => {
                                            const start = new Date(`2000-01-01T${slot.startTime}`);
                                            const end = new Date(`2000-01-01T${slot.endTime}`);
                                            const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                                            return `${diff}h`;
                                          })()}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => startEditingSlot(slot)}
                                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Editar este horário"
                                      >
                                        <Edit className="h-4 w-4" />
                                      </button>
                                      <button
                                        onClick={() => removeTimeSlot(slot.id)}
                                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Remover este horário"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'special-days' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Dias Especiais</h3>
                <button
                  onClick={() => setShowAddSpecialDay(true)}
                  className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar Dia Especial</span>
                </button>
              </div>

              {showAddSpecialDay && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Novo Dia Especial</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                      <input
                        type="date"
                        value={newSpecialDay.date}
                        onChange={(e) => setNewSpecialDay({ ...newSpecialDay, date: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                      <select
                        value={newSpecialDay.type}
                        onChange={(e) => setNewSpecialDay({ ...newSpecialDay, type: e.target.value as SpecialDay['type'] })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="personal">Pessoal</option>
                        <option value="holiday">Feriado</option>
                        <option value="unavailable">Indisponível</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                      <input
                        type="text"
                        value={newSpecialDay.reason}
                        onChange={(e) => setNewSpecialDay({ ...newSpecialDay, reason: e.target.value })}
                        placeholder="Ex: Viagem, compromisso..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 mt-4">
                    <button
                      onClick={addSpecialDay}
                      disabled={!newSpecialDay.date || !newSpecialDay.reason}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Adicionar
                    </button>
                    <button
                      onClick={() => {
                        setShowAddSpecialDay(false);
                        setNewSpecialDay({ date: '', reason: '', type: 'personal' });
                      }}
                      className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {getUserSpecialDays().length === 0 ? (
                  <p className="text-sm text-gray-500 italic text-center py-8">
                    Nenhum dia especial cadastrado
                  </p>
                ) : (
                  getUserSpecialDays().map(day => (
                    <div key={day.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <div className="flex items-center space-x-3">
                          <span className="font-medium text-gray-900">
                            {new Date(day.date).toLocaleDateString('pt-BR')}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            day.type === 'personal' ? 'bg-blue-100 text-blue-800' :
                            day.type === 'holiday' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {day.type === 'personal' ? 'Pessoal' :
                             day.type === 'holiday' ? 'Feriado' : 'Indisponível'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{day.reason}</p>
                      </div>
                      <button
                        onClick={() => removeSpecialDay(day.id)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                        title="Remover dia especial"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}