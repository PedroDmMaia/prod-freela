import React, { useState } from 'react';
import { Calendar, Clock, Plus, Filter, Settings, User, ChevronLeft, ChevronRight, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockLessons, mockSubjects, mockAvailability, mockTeachers, mockSpecialDays } from '../../data/mockData';
import { TimeSlot, SpecialDay } from '../../types';

const daysOfWeek = [
  { id: 0, name: 'Domingo', short: 'Dom' },
  { id: 1, name: 'Segunda-feira', short: 'Seg' },
  { id: 2, name: 'Terça-feira', short: 'Ter' },
  { id: 3, name: 'Quarta-feira', short: 'Qua' },
  { id: 4, name: 'Quinta-feira', short: 'Qui' },
  { id: 5, name: 'Sexta-feira', short: 'Sex' },
  { id: 6, name: 'Sábado', short: 'Sáb' },
];

interface ScheduleProps {
  setActiveSection?: (section: string) => void;
}

export function Schedule({ setActiveSection }: ScheduleProps = {}) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTeacher, setSelectedTeacher] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showNewLessonModal, setShowNewLessonModal] = useState(false);
  const [showAvailability, setShowAvailability] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSpecialDays, setShowSpecialDays] = useState(false);
  const [showAddSpecialDay, setShowAddSpecialDay] = useState(false);
  const [availability, setAvailability] = useState(mockAvailability);
  const [specialDays, setSpecialDays] = useState(mockSpecialDays);

  // Load availability and special days from localStorage
  React.useEffect(() => {
    // Carrega disponibilidade do usuário atual (professor)
    if (user?.role === 'teacher') {
      const savedAvailability = localStorage.getItem(`eduScheduleAvailability_${user.id}`);
      if (savedAvailability) {
        try {
          setAvailability(JSON.parse(savedAvailability));
        } catch (error) {
          console.error('Erro ao carregar disponibilidade:', error);
        }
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
    if (user?.id && user?.role === 'teacher') {
      localStorage.setItem(`eduScheduleAvailability_${user.id}`, JSON.stringify(availability));
    }
  }, [availability, user?.id]);

  // Save special days to localStorage whenever it changes
  React.useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`eduScheduleSpecialDays_${user.id}`, JSON.stringify(specialDays));
    }
  }, [specialDays, user?.id]);

  const [refreshKey, setRefreshKey] = useState(0);
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:00',
  });
  const [newSpecialDay, setNewSpecialDay] = useState({
    date: '',
    reason: '',
    type: 'personal' as SpecialDay['type']
  });

  // Listen for lesson updates
  React.useEffect(() => {
    const handleLessonsUpdate = () => {
      setRefreshKey(prev => prev + 1);
      // Force re-render by updating the lessons reference
      window.location.reload = window.location.reload;
    };
    
    window.addEventListener('lessonsUpdated', handleLessonsUpdate);
    
    return () => {
      window.removeEventListener('lessonsUpdated', handleLessonsUpdate);
    };
  }, []);

  // Get fresh lessons data on each render
  const getLessons = () => {
    console.log('📚 Carregando aulas para agenda...');
    
    // Primeiro tenta carregar do localStorage
    const saved = localStorage.getItem('eduScheduleLessons');
    let allLessons = [];
    
    if (saved) {
      try {
        const savedLessons = JSON.parse(saved);
        console.log('📚 Aulas encontradas no localStorage:', savedLessons.length);
        
        // Atualiza o array global mockLessons
        mockLessons.length = 0;
        mockLessons.push(...savedLessons);
        allLessons = savedLessons;
      } catch (error) {
        console.error('Erro ao carregar aulas:', error);
        allLessons = [...mockLessons];
      }
    } else {
      console.log('📚 Nenhuma aula no localStorage, usando padrão:', mockLessons.length);
      allLessons = [...mockLessons];
    }
    
    // Filter lessons based on user role
    if (user?.role === 'student') {
      const studentLessons = allLessons.filter(lesson => lesson.studentId === user.id);
      console.log('👨‍🎓 Aulas filtradas para aluno', user.name, ':', studentLessons.length);
      return studentLessons;
    } else if (user?.role === 'teacher') {
      const teacherLessons = allLessons.filter(lesson => lesson.teacherId === user.id);
      console.log('👨‍🏫 Aulas filtradas para professor', user.name, ':', teacherLessons.length);
      return teacherLessons;
    } else {
      console.log('👑 Admin vê todas as', allLessons.length, 'aulas');
      return allLessons; // Admin sees all lessons
    }
  };

  const lessons = getLessons();


  const getFilteredLessons = () => {
    let filtered = lessons;
    
    // Filter by date range based on view mode
    if (user?.role === 'admin') {
      const currentDateObj = new Date(currentDate);
      
      switch (viewMode) {
        case 'day':
          filtered = lessons.filter(lesson => lesson.date === selectedDate);
          break;
        case 'week':
          const startOfWeek = new Date(currentDateObj);
          startOfWeek.setDate(currentDateObj.getDate() - currentDateObj.getDay());
          const endOfWeek = new Date(startOfWeek);
          endOfWeek.setDate(startOfWeek.getDate() + 6);
          
          filtered = lessons.filter(lesson => {
            const lessonDate = new Date(lesson.date);
            return lessonDate >= startOfWeek && lessonDate <= endOfWeek;
          });
          break;
        case 'month':
          filtered = lessons.filter(lesson => {
            const lessonDate = new Date(lesson.date);
            return lessonDate.getMonth() === currentDateObj.getMonth() && 
                   lessonDate.getFullYear() === currentDateObj.getFullYear();
          });
          break;
        case 'year':
          filtered = lessons.filter(lesson => {
            const lessonDate = new Date(lesson.date);
            return lessonDate.getFullYear() === currentDateObj.getFullYear();
          });
          break;
      }
    } else {
      filtered = lessons.filter(lesson => lesson.date === selectedDate);
    }
    
    if (user?.role === 'admin' && selectedTeacher !== 'all') {
      filtered = filtered.filter(lesson => lesson.teacherId === selectedTeacher);
    }
    
    return filtered;
  };

  const filteredLessons = getFilteredLessons();

  const addTimeSlot = () => {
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

  const removeTimeSlot = (id: string) => {
    setAvailability(availability.filter(slot => slot.id !== id));
  };

  const toggleAvailability = (id: string) => {
    setAvailability(availability.map(slot => 
      slot.id === id ? { ...slot, isAvailable: !slot.isAvailable } : slot
    ));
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

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    
    switch (viewMode) {
      case 'day':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
        setSelectedDate(newDate.toISOString().split('T')[0]);
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
        break;
      case 'year':
        newDate.setFullYear(newDate.getFullYear() + (direction === 'next' ? 1 : -1));
        break;
    }
    
    setCurrentDate(newDate);
  };

  const getDateRangeText = () => {
    const currentDateObj = new Date(currentDate);
    
    switch (viewMode) {
      case 'day':
        return currentDateObj.toLocaleDateString('pt-BR', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
      case 'week':
        const startOfWeek = new Date(currentDateObj);
        startOfWeek.setDate(currentDateObj.getDate() - currentDateObj.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return `${startOfWeek.toLocaleDateString('pt-BR')} - ${endOfWeek.toLocaleDateString('pt-BR')}`;
      case 'month':
        return currentDateObj.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
      case 'year':
        return currentDateObj.getFullYear().toString();
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
          <p className="text-gray-600 mt-1">Gerencie suas aulas e horários</p>
        </div>
        
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <div className="flex space-x-3">
            {user?.role === 'teacher' && (
              <>
                <button
                  onClick={() => setShowAvailability(!showAvailability)}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  <span>Disponibilidade</span>
                </button>
                <button
                  onClick={() => setShowSpecialDays(!showSpecialDays)}
                  className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Dias Especiais</span>
                </button>
              </>
            )}
            {(user?.role === 'student') && (
              <button
                onClick={() => {
                  // Redireciona para o perfil na aba de disponibilidade
                  setActiveSection('profile');
                  // Simula clique na aba de disponibilidade após um pequeno delay
                  setTimeout(() => {
                    const availabilityTab = document.querySelector('[data-tab="availability"]');
                    if (availabilityTab) {
                      (availabilityTab as HTMLElement).click();
                    }
                  }, 100);
                }}
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Calendar className="h-4 w-4" />
                <span>Dias Especiais</span>
              </button>
            )}
            <button
              onClick={() => setShowNewLessonModal(true)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Aula</span>
            </button>
          </div>
        )}
      </div>

      {/* Availability Management for Teachers */}
      {user?.role === 'teacher' && showAvailability && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Gerenciar Disponibilidade</h3>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar Horário</span>
            </button>
          </div>

          {showAddForm && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Novo Horário</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dia da Semana</label>
                  <select
                    value={newSlot.dayOfWeek}
                    onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fim</label>
                  <input
                    type="time"
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-end space-x-2">
                  <button
                    onClick={addTimeSlot}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Adicionar
                  </button>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {daysOfWeek.map(day => {
              const daySlots = getSlotsByDay(day.id);
              return (
                <div key={day.id} className="flex items-center justify-between py-4 border-b border-gray-200 last:border-b-0">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1 capitalize">
                      {day.name.toLowerCase()}
                    </h4>
                    {daySlots.length === 0 ? (
                      <p className="text-sm text-gray-500">Nenhum horário configurado</p>
                    ) : (
                      <div className="space-y-1">
                        {daySlots.map(slot => (
                          <div key={slot.id} className="flex items-center justify-between p-2 bg-white rounded border">
                            <span className="text-sm text-gray-700">
                              {slot.startTime} - {slot.endTime}
                            </span>
                            <div className="flex items-center space-x-2 ml-4">
                              <button
                                onClick={() => {
                                  setNewSlot({
                                    dayOfWeek: day.id,
                                    startTime: '08:00',
                                    endTime: '09:00'
                                  });
                                  setShowAddForm(true);
                                }}
                                className="text-green-600 hover:text-green-800 transition-colors"
                                title="Adicionar novo horário"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setNewSlot({
                                    dayOfWeek: day.id,
                                    startTime: slot.startTime,
                                    endTime: slot.endTime
                                  });
                                  setShowAddForm(true);
                                }}
                                className="text-blue-600 hover:text-blue-800 transition-colors"
                                title="Editar horário"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => removeTimeSlot(slot.id)}
                                className="text-red-600 hover:text-red-800 transition-colors"
                                title="Excluir horário"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {daySlots.length === 0 && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => {
                          setNewSlot({
                            dayOfWeek: day.id,
                            startTime: '08:00',
                            endTime: '09:00'
                          });
                          setShowAddForm(true);
                        }}
                        className="text-green-600 hover:text-green-800 transition-colors"
                        title="Adicionar novo horário"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Special Days Management */}
      {showSpecialDays && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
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
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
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
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Calendário</h3>
            
            {user?.role === 'admin' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => navigateDate('prev')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="text-center">
                    <p className="font-medium text-gray-900">{getDateRangeText()}</p>
                  </div>
                  <button
                    onClick={() => navigateDate('next')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="flex space-x-1">
                  {['day', 'week', 'month', 'year'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode as any)}
                      className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
                        viewMode === mode
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {mode === 'day' ? 'Dia' : mode === 'week' ? 'Semana' : mode === 'month' ? 'Mês' : 'Ano'}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}

            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-3">Filtros</h4>
              <div className="space-y-2">
                {user?.role === 'admin' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="h-4 w-4 inline mr-2" />
                      Professor
                    </label>
                    <select
                      value={selectedTeacher}
                      onChange={(e) => setSelectedTeacher(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">Todos os professores</option>
                      {mockTeachers.map(teacher => (
                        <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <button className="w-full text-left px-3 py-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
                  Todas as aulas
                </button>
                <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  Apenas agendadas
                </button>
                <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  Concluídas
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Aulas de {new Date(selectedDate).toLocaleDateString('pt-BR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div className="p-6">
              {filteredLessons.length === 0 ? (
                <div className="text-center py-12">
                                    <button
                                      onClick={() => {
                                        setNewSlot({
                                          dayOfWeek: day.id,
                                          startTime: '08:00',
                                          endTime: '09:00'
                                        });
                                        setShowAddForm(true);
                                      }}
                                      className="text-green-600 hover:text-green-800 transition-colors"
                                      title="Adicionar novo horário"
                                    >
                                      <Plus className="h-4 w-4" />
                                    </button>
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma aula agendada</h3>
                  <p className="text-gray-600">Não há aulas agendadas para esta data.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredLessons.map((lesson) => {
                    const subject = mockSubjects.find(s => s.id === lesson.subjectId);
                    const teacher = mockTeachers.find(t => t.id === lesson.teacherId);
                    return (
                      <div key={lesson.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: subject?.color }}
                            />
                            <div>
                              <h4 className="font-medium text-gray-900">{subject?.name}</h4>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <div className="flex items-center space-x-1">
                                  <Clock className="h-4 w-4" />
                                  <span>{lesson.startTime} - {lesson.endTime}</span>
                                </div>
                                <span>•</span>
                                <span>
                                  {user?.role === 'teacher' ? 'Aluno: João Santos' :
                                   user?.role === 'student' ? `Prof: ${teacher?.name}` :
                                   `Prof: ${teacher?.name} - Aluno: João Santos`}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              lesson.status === 'completed' ? 'bg-green-100 text-green-800' :
                              lesson.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {lesson.status === 'completed' ? 'Concluída' :
                               lesson.status === 'scheduled' ? 'Agendada' :
                               'Cancelada'}
                            </span>
                            <span className="text-sm font-medium text-gray-900">R$ {lesson.price}</span>
                          </div>
                          {daySlots.length === 0 && (
                            <div className="flex justify-end mt-2">
                              <button
                                onClick={() => {
                                  setNewSlot({
                                    dayOfWeek: day.id,
                                    startTime: '08:00',
                                    endTime: '09:00'
                                  });
                                  setShowAddForm(true);
                                }}
                                className="text-green-600 hover:text-green-800 transition-colors"
                                title="Adicionar novo horário"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        {lesson.notes && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <p className="text-sm text-gray-600">{lesson.notes}</p>
                          </div>
                        )}

                        {lesson.meetingLink && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-700">Link da Aula:</span>
                              <a
                                href={lesson.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 underline"
                              >
                                Entrar na aula
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}