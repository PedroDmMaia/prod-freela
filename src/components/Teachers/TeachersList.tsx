import React, { useState } from 'react';
import { Star, MessageCircle, Calendar, BookOpen, GraduationCap, User, Plus, Edit, Eye, EyeOff, Trash2, Clock, AlertCircle, Archive, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockTeachers, mockAvailability } from '../../data/mockData';
import { LessonBooking } from '../Schedule/LessonBooking';

export function TeachersList() {
  const { user, getAllTeachers, updateTeacher, deleteTeacher } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedTeacherForSchedule, setSelectedTeacherForSchedule] = useState<any>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [selectedPendingTeacher, setSelectedPendingTeacher] = useState<any>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'toggle' | 'visibility';
    teacher: any;
    message: string;
  } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    subjects: [] as string[],
    hourlyRate: 0,
    bio: '',
    education: '',
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
  });

  const subjects = ['all', 'Matemática', 'Física', 'Química', 'Biologia', 'Português', 'Literatura'];
  const teachers = getAllTeachers();
  const activeTeachers = teachers.filter(t => t.isActive !== false && t.isApproved !== false);
  const pendingTeachers = teachers.filter(t => t.isApproved === false);

  const filteredTeachers = selectedSubject === 'all' 
    ? (user?.role === 'admin' ? teachers : activeTeachers.filter(t => t.isVisible !== false))
    : (user?.role === 'admin' ? teachers : activeTeachers.filter(t => t.isVisible !== false)).filter(teacher => teacher.subjects?.includes(selectedSubject));

  // Check if student has active lessons with teacher (mock logic)
  const hasActiveLessons = (teacherId: string) => {
    // In real app, this would check if student has active/scheduled lessons with this teacher
    return user?.role === 'student' && Math.random() > 0.5; // Mock 50% chance
  };

  const handleAddTeacher = () => {
    const teacher = {
      id: Date.now().toString(),
      ...newTeacher,
      role: 'teacher' as const,
      isActive: true,
      totalStudents: 0,
      totalLessons: 0
    };
    // In real app, this would call an API
    setShowAddModal(false);
    setNewTeacher({
      name: '',
      email: '',
      subjects: [],
      hourlyRate: 0,
      bio: '',
      education: '',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
    });
  };

  const handleEditTeacher = (teacher: any) => {
    setEditingTeacher(teacher);
    setNewTeacher({
      name: teacher.name,
      email: teacher.email,
      subjects: teacher.subjects || [],
      hourlyRate: teacher.hourlyRate || 0,
      bio: teacher.bio || '',
      education: teacher.education || '',
      avatar: teacher.avatar,
      videoUrl: teacher.videoUrl || '',
      pixKey: teacher.pixKey || ''
    });
  };

  const handleUpdateTeacher = () => {
    if (editingTeacher) {
      updateTeacher({
        ...editingTeacher,
        ...newTeacher
      });
      // Manter na mesma página - não resetar o estado
      // setEditingTeacher(null);
      // setNewTeacher(...);
      
      // Mostrar feedback de sucesso
      alert('Professor atualizado com sucesso!');
    }
  };

  const handleInviteTeacher = () => {
    if (!inviteEmail.trim()) return;
    
    // Simulate sending invitation email
    alert(`Convite enviado para ${inviteEmail}! O professor receberá um link para se cadastrar.`);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const { approveTeacher, archiveTeacher } = useAuth();

  const handleApproveTeacher = (teacherId: string) => {
    if (confirm('Tem certeza que deseja aprovar este professor?')) {
      approveTeacher(teacherId);
    }
  };

  const handleArchiveTeacher = (teacherId: string) => {
    archiveTeacher(teacherId);
  };

  const handleToggleTeacher = (teacher: any) => {
    setConfirmAction({
      type: 'toggle',
      teacher,
      message: `Tem certeza que deseja ${teacher.isActive !== false ? 'pausar' : 'ativar'} este professor?`
    });
    setShowConfirmModal(true);
  };

  const handleToggleVisibility = (teacher: any) => {
    setConfirmAction({
      type: 'visibility',
      teacher,
      message: `Tem certeza que deseja ${teacher.isVisible !== false ? 'ocultar' : 'mostrar'} este professor para os alunos?`
    });
    setShowConfirmModal(true);
  };

  const handleDeleteTeacher = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
      setConfirmAction({
        type: 'delete',
        teacher,
        message: 'Tem certeza que deseja excluir este professor? Esta ação não pode ser desfeita.'
      });
      setShowConfirmModal(true);
    }
  };

  const handleConfirmAction = () => {
    if (!confirmAction) return;

    switch (confirmAction.type) {
      case 'toggle':
        updateTeacher({
          ...confirmAction.teacher,
          isActive: !confirmAction.teacher.isActive
        });
        break;
      case 'visibility':
        updateTeacher({
          ...confirmAction.teacher,
          isVisible: confirmAction.teacher.isVisible !== false ? false : true
        });
        break;
      case 'delete':
        deleteTeacher(confirmAction.teacher.id);
        setNewTeacher({ ...newTeacher });
        break;
    }

    setShowConfirmModal(false);
    setConfirmAction(null);
  };

  const handleScheduleLesson = (teacher: any) => {
    console.log('🎯 Iniciando agendamento com professor:', teacher.name, 'ID:', teacher.id);
    setSelectedTeacherForSchedule(teacher);
    setShowBookingModal(true);
  };

  const handleConfirmBookings = (bookings: any[]) => {
    alert(`${bookings.length} aula(s) agendada(s) com ${selectedTeacherForSchedule?.name}!`);
    setShowBookingModal(false);
  };

  const confirmSchedule = () => {
    if (!selectedDate || !selectedTime) return;
    
    // In real app, this would create a lesson in the database
    alert(`Aula agendada com ${selectedTeacherForSchedule?.name} para ${selectedDate} às ${selectedTime}`);
    setShowScheduleModal(false);
    setSelectedDate('');
    setSelectedTime('');
    setSelectedTeacherForSchedule(null);
  };

  const getAvailableSlots = (teacher: any) => {
    // Mock availability - in real app, this would come from teacher's availability
    return mockAvailability.filter(slot => slot.isAvailable);
  };

  if (selectedTeacher) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setSelectedTeacher(null)}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Voltar para lista
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-8">
            <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-8">
              <div className="flex-shrink-0">
                <img
                  src={selectedTeacher.avatar}
                  alt={selectedTeacher.name}
                  className="w-32 h-32 rounded-full object-cover"
                />
              </div>
              
              <div className="flex-1 space-y-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{selectedTeacher.name}</h1>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="font-medium">{selectedTeacher.rating}</span>
                      <span className="text-gray-500">({selectedTeacher.totalLessons} aulas)</span>
                    </div>
                    <span className="text-2xl font-bold text-green-600">R$ {selectedTeacher.hourlyRate}/h</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Informações Pessoais</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Nome Completo</label>
                        <p className="text-gray-900">{selectedTeacher.name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Disciplinas</label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedTeacher.subjects.map((subject: string, index: number) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                            >
                              {subject}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Formação</label>
                        <p className="text-gray-900">{selectedTeacher.education}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Contato</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <p className="text-gray-900">{selectedTeacher.email}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Telefone</label>
                        <p className="text-gray-900">(11) 99999-9999</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Descrição</h3>
                  <p className="text-gray-700 leading-relaxed">{selectedTeacher.bio}</p>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                    <Calendar className="h-5 w-5" />
                    <span>Agendar Aula</span>
                  </button>
                  {hasActiveLessons(selectedTeacher.id) && (
                    <button className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
                      <MessageCircle className="h-5 w-5" />
                      <span>Enviar Mensagem</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {user?.role === 'admin' ? 'Gerenciar Professores' : 'Professores Disponíveis'}
        </h1>
        <p className="text-gray-600 mt-1">
          {user?.role === 'admin' ? 'Adicione, edite ou gerencie professores' : 'Encontre o professor ideal para suas necessidades'}
        </p>
      </div>

      {user?.role === 'admin' && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors mr-3"
          >
            <Plus className="h-4 w-4" />
            <span>Convidar Professor</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Adicionar Professor</span>
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        {user?.role === 'admin' && pendingTeachers.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-3">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <h3 className="text-lg font-semibold text-yellow-800">
                Professores Pendentes de Aprovação ({pendingTeachers.length})
              </h3>
            </div>
            <div className="space-y-3">
              {pendingTeachers.map(teacher => (
                <div key={teacher.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div 
                    className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors flex-1"
                    onClick={() => setSelectedPendingTeacher(teacher)}
                  >
                    <img
                      src={teacher.avatar}
                      alt={teacher.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900">{teacher.name}</h4>
                      <p className="text-sm text-gray-600">{teacher.email}</p>
                      <p className="text-xs text-gray-500">{teacher.subjects?.join(', ')}</p>
                      <p className="text-xs text-gray-500">
                        Cadastrado em: {new Date(teacher.registrationDate || '').toLocaleDateString('pt-BR')}
                      </p>
                      {teacher.isVisible === false && (
                        <p className="text-xs text-red-600 font-medium mt-1">
                          ⚠️ Professor oculto para alunos
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        handleApproveTeacher(teacher.id);
                        // Force re-render by updating the component state
                        setRefreshKey(prev => prev + 1);
                      }}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Aprovar
                    </button>
                    <button
                      onClick={() => {
                        handleArchiveTeacher(teacher.id);
                        // Force re-render by updating the component state
                        setRefreshKey(prev => prev + 1);
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Arquivar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <span className="text-sm font-medium text-gray-700 mr-4">Filtrar por disciplina:</span>
          {subjects.map((subject) => (
            <button
              key={subject}
              onClick={() => setSelectedSubject(subject)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedSubject === subject
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {subject === 'all' ? 'Todas' : subject}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((teacher) => (
            <div key={teacher.id} className={`border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow ${
              teacher.isVisible === false ? 'bg-red-50 border-red-200' : 'bg-white'
            }`}>
              <div 
                className="text-center mb-4 cursor-pointer"
                onClick={() => setSelectedTeacher(teacher)}
              >
                <img
                  src={teacher.avatar}
                  alt={teacher.name}
                  className="w-20 h-20 rounded-full object-cover mx-auto mb-3 hover:ring-4 hover:ring-blue-100 transition-all"
                />
                <h3 className={`text-lg font-semibold hover:text-blue-600 transition-colors ${
                  teacher.isVisible === false ? 'text-red-700' : 'text-gray-900'
                }`}>{teacher.name}</h3>
                <p className="text-sm text-gray-600">{teacher.education}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium">4.8</span>
                    <span className="text-xs text-gray-500">({teacher.totalLessons || 0} aulas)</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">R$ {teacher.hourlyRate || 0}/h</span>
                </div>

                <div>
                  <div className="flex items-center space-x-1 mb-2">
                    <BookOpen className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Disciplinas:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {teacher.subjects.map((subject, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-gray-600">{teacher.bio}</p>

                <div className="flex space-x-2 pt-3">
                  {user?.role === 'admin' ? (
                    <>
                      <button
                        onClick={() => handleEditTeacher(teacher)}
                        className="flex-1 flex items-center justify-center space-x-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                        <span className="text-sm">Editar</span>
                      </button>
                      <button
                        onClick={() => handleToggleVisibility(teacher)}
                        className={`flex items-center justify-center py-2 px-3 rounded-lg transition-colors ${
                          teacher.isVisible !== false
                            ? 'bg-green-100 text-green-600 hover:bg-green-200'
                            : 'bg-red-100 text-red-600 hover:bg-red-200'
                        }`}
                        title={teacher.isVisible !== false ? 'Visível para alunos' : 'Oculto para alunos'}
                      >
                        {teacher.isVisible !== false ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        className="flex items-center justify-center bg-red-100 text-red-600 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors"
                        title="Excluir professor"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleScheduleLesson(teacher)}
                        className="flex-1 flex items-center justify-center space-x-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors"
                        title="Agendar aula"
                      >
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">Agendar</span>
                      </button>
                      {hasActiveLessons(teacher.id) && (
                        <button 
                          className="flex items-center justify-center bg-green-100 text-green-600 py-2 px-3 rounded-lg hover:bg-green-200 transition-colors"
                          title="Enviar mensagem"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTeachers.length === 0 && (
          <div className="text-center py-12">
            <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum professor encontrado</h3>
            <p className="text-gray-600">Tente ajustar os filtros de busca.</p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && confirmAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-red-100">
                {confirmAction.type === 'delete' ? (
                  <Trash2 className="h-8 w-8 text-red-600" />
                ) : (
                  confirmAction.teacher.isVisible !== false ? (
                    <EyeOff className="h-8 w-8 text-gray-600" />
                  ) : (
                    <Eye className="h-8 w-8 text-gray-600" />
                  )
                )}
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {confirmAction.type === 'delete' ? 'Excluir Professor' :
                 (confirmAction.teacher.isVisible !== false ? 'Ocultar Professor' : 'Mostrar Professor')
                }
              </h3>
              
              <p className="text-gray-600 mb-6">
                {confirmAction.message}
              </p>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    setConfirmAction(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmAction}
                  className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                    confirmAction.type === 'delete' 
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {confirmAction.type === 'delete' ? 'Excluir' : 'Confirmar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Teacher Details Modal */}
      {selectedPendingTeacher && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Detalhes do Professor Pendente
              </h3>
              <button
                onClick={() => setSelectedPendingTeacher(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <img
                  src={selectedPendingTeacher.avatar}
                  alt={selectedPendingTeacher.name}
                  className="w-20 h-20 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{selectedPendingTeacher.name}</h4>
                  <p className="text-gray-600">{selectedPendingTeacher.email}</p>
                  <p className="text-sm text-gray-500">
                    Cadastrado em: {new Date(selectedPendingTeacher.registrationDate || '').toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Disciplinas</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedPendingTeacher.subjects?.map((subject: string, index: number) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Valor por hora</h5>
                  <p className="text-lg font-bold text-green-600">R$ {selectedPendingTeacher.hourlyRate}</p>
                </div>
              </div>
              
              <div>
                <h5 className="font-medium text-gray-900 mb-2">Formação</h5>
                <p className="text-gray-700">{selectedPendingTeacher.education}</p>
              </div>
              
              <div>
                <h5 className="font-medium text-gray-900 mb-2">Biografia</h5>
                <p className="text-gray-700">{selectedPendingTeacher.bio}</p>
              </div>
              
              <div className="flex space-x-3 pt-4 border-t">
                <button
                  onClick={() => {
                    handleApproveTeacher(selectedPendingTeacher.id);
                    setSelectedPendingTeacher(null);
                  }}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Aprovar Professor
                </button>
                <button
                  onClick={() => {
                    handleArchiveTeacher(selectedPendingTeacher.id);
                    setSelectedPendingTeacher(null);
                  }}
                  className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Arquivar Solicitação
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Teacher Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Convidar Professor
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email do Professor</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="professor@email.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-800">
                  O professor receberá um email com link para se cadastrar na plataforma.
                  Após o cadastro, você precisará aprovar o acesso.
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleInviteTeacher}
                disabled={!inviteEmail.trim()}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Enviar Convite
              </button>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteEmail('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Booking Modal */}
      {showBookingModal && selectedTeacherForSchedule && (
        <LessonBooking
          teacher={selectedTeacherForSchedule}
          onClose={() => setShowBookingModal(false)}
          onConfirm={handleConfirmBookings}
        />
      )}

      {/* Schedule Lesson Modal */}
      {showScheduleModal && selectedTeacherForSchedule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Agendar Aula com {selectedTeacherForSchedule.name}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Horário Disponível</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione um horário...</option>
                  {getAvailableSlots(selectedTeacherForSchedule).map(slot => (
                    <option key={slot.id} value={slot.startTime}>
                      {slot.startTime} - {slot.endTime}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">
                    Valor: R$ {selectedTeacherForSchedule.hourlyRate}/hora
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={confirmSchedule}
                disabled={!selectedDate || !selectedTime}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirmar Agendamento
              </button>
              <button
                onClick={() => {
                  setShowScheduleModal(false);
                  setSelectedDate('');
                  setSelectedTime('');
                  setSelectedTeacherForSchedule(null);
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Teacher Modal */}
      {(showAddModal || editingTeacher) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingTeacher ? 'Editar Professor' : 'Adicionar Professor'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  value={newTeacher.name}
                  onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newTeacher.email}
                  onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Disciplinas</label>
                <div className="flex flex-wrap gap-2">
                  {subjects.filter(s => s !== 'all').map(subject => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => {
                        const updatedSubjects = newTeacher.subjects.includes(subject)
                          ? newTeacher.subjects.filter(s => s !== subject)
                          : [...newTeacher.subjects, subject];
                        setNewTeacher({ ...newTeacher, subjects: updatedSubjects });
                      }}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        newTeacher.subjects.includes(subject)
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>
              
              {user?.role === 'admin' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor por hora (R$)</label>
                  <input
                    type="number"
                    value={newTeacher.hourlyRate}
                    onChange={(e) => setNewTeacher({ ...newTeacher, hourlyRate: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Formação</label>
                <input
                  type="text"
                  value={newTeacher.education}
                  onChange={(e) => setNewTeacher({ ...newTeacher, education: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Biografia</label>
                <textarea
                  value={newTeacher.bio}
                  onChange={(e) => setNewTeacher({ ...newTeacher, bio: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={editingTeacher ? handleUpdateTeacher : handleAddTeacher}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingTeacher ? 'Atualizar' : 'Adicionar'}
              </button>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingTeacher(null);
                  setNewTeacher({
                    name: '',
                    email: '',
                    subjects: [],
                    hourlyRate: 0,
                    bio: '',
                    education: '',
                    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
                  });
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