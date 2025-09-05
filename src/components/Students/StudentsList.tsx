import React, { useState } from 'react';
import { User, Mail, Phone, Calendar, BookOpen, Filter, Eye, EyeOff, Clock, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockLessons, mockSubjects, mockTeachers } from '../../data/mockData';

// Student Dashboard Mirror Component
function StudentDashboardMirror({ student }: { student: any }) {
  // Get student's lessons
  const studentLessons = mockLessons.filter((lesson: any) => lesson.studentId === student.id);
  const completedLessons = studentLessons.filter((lesson: any) => lesson.status === 'completed');
  const scheduledLessons = studentLessons.filter((lesson: any) => lesson.status === 'scheduled');
  
  // Get unique teachers and subjects
  const studentTeachers = new Set(studentLessons.map((l: any) => l.teacherId)).size;
  const studentSubjects = new Set(studentLessons.map((l: any) => l.subjectId)).size;
  const totalSpent = completedLessons.reduce((sum: number, lesson: any) => sum + lesson.price, 0);
  
  const stats = [
    { title: 'Próximas Aulas', value: scheduledLessons.length, icon: Calendar, color: '#3B82F6' },
    { title: 'Professores', value: studentTeachers, icon: GraduationCap, color: '#10B981' },
    { title: 'Disciplinas', value: studentSubjects, icon: BookOpen, color: '#F59E0B' },
    { title: 'Horas Estudadas', value: completedLessons.length, icon: Clock, color: '#8B5CF6' },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900">Dashboard do Aluno</h2>
        <p className="text-gray-600 mt-1">Visão geral das atividades de {student.name}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: stat.color + '20' }}
              >
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Financial Summary */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Financeiro</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Total Investido</p>
            <p className="text-2xl font-bold text-green-600">R$ {totalSpent}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Créditos Disponíveis</p>
            <p className="text-2xl font-bold text-blue-600">R$ {student.credits || 0}</p>
          </div>
        </div>
      </div>
import { useAuth } from '../../context/AuthContext';
      {/* Recent Lessons */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Aulas Recentes</h3>
        {studentLessons.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhuma aula encontrada</p>
        ) : (
          <div className="space-y-3">
            {studentLessons.slice(0, 5).map((lesson: any) => {
              const subject = mockSubjects.find((s: any) => s.id === lesson.subjectId);
              const teacher = mockTeachers.find((t: any) => t.id === lesson.teacherId);
              return (
                <div key={lesson.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{subject?.name || 'Disciplina'}</p>
                    <p className="text-sm text-gray-600">
                      {lesson.date} às {lesson.startTime} - {teacher?.name || 'Professor'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    lesson.status === 'completed' ? 'bg-green-100 text-green-800' :
                    lesson.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {lesson.status === 'completed' ? 'Concluída' :
                     lesson.status === 'scheduled' ? 'Agendada' :
                     'Cancelada'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentsList() {
  const { user, getAllStudents } = useAuth();
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  
  const students = getAllStudents();
  
  // For teachers, show only their students (mock logic)
  const getStudentsForUser = () => {
    if (user?.role === 'admin') {
      return students;
    } else if (user?.role === 'teacher') {
      // In real app, this would filter students who have lessons with this teacher
      return students.filter(student => Math.random() > 0.3); // Mock 70% of students
    }
    return [];
  };
  
  const userStudents = getStudentsForUser();
  
  const getFilteredStudents = () => {
    switch (filter) {
      case 'active':
        return userStudents.filter(student => student.isActive);
      case 'inactive':
        return userStudents.filter(student => !student.isActive);
      default:
        return userStudents;
    }
  };

  const filteredStudents = getFilteredStudents();

  const isInactive = (student: any) => {
    if (!student.lastLessonDate) return true;
    const lastLesson = new Date(student.lastLessonDate);
    const seventyDaysAgo = new Date();
    seventyDaysAgo.setDate(seventyDaysAgo.getDate() - 70);
    return lastLesson < seventyDaysAgo;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {user?.role === 'admin' ? 'Gerenciar Alunos' : 'Meus Alunos'}
        </h1>
        <p className="text-gray-600 mt-1">
          {user?.role === 'admin' 
            ? 'Visualize e gerencie todos os alunos da plataforma'
            : 'Visualize seus alunos e acompanhe o progresso'
          }
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-gray-400" />
            <div className="flex space-x-2">
              {[
                { key: 'all', label: 'Todos', count: userStudents.length },
                { key: 'active', label: 'Ativos', count: userStudents.filter(s => s.isActive).length },
                { key: 'inactive', label: 'Inativos', count: userStudents.filter(s => !s.isActive).length }
              ].map(({ key, label, count }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === key
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <div 
              key={student.id} 
              className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedStudent(student)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{student.name}</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        student.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {student.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                      {isInactive(student) && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                          +70 dias
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>{student.email}</span>
                </div>
                
                {student.phone && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{student.phone}</span>
                  </div>
                )}

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <BookOpen className="h-4 w-4" />
                  <span>{student.totalLessons || 0} aulas realizadas</span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Última aula: {' '}
                    {student.lastLessonDate 
                      ? new Date(student.lastLessonDate).toLocaleDateString('pt-BR')
                      : 'Nunca'
                    }
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Status:</span>
                  <div className="flex items-center space-x-2">
                    {student.isActive ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${
                      student.isActive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {student.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum aluno encontrado</h3>
            <p className="text-gray-600">Não há alunos para o filtro selecionado.</p>
          </div>
        )}
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Painel do Aluno - {selectedStudent.name}
              </h3>
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            {/* Student Dashboard Mirror */}
            <div className="space-y-6">
              {/* Profile Section */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center space-x-4">
                  <img
                    src={selectedStudent.avatar}
                    alt={selectedStudent.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{selectedStudent.name}</h4>
                    <p className="text-gray-600">{selectedStudent.email}</p>
                    <p className="text-sm text-gray-500">
                      Membro desde: {new Date(selectedStudent.registrationDate || '').toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Student Dashboard Mirror */}
              <StudentDashboardMirror student={selectedStudent} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}