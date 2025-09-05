import React, { useState } from 'react';
import { 
  Calendar, 
  Users, 
  BookOpen, 
  DollarSign, 
  Clock,
  TrendingUp,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatsCard } from './StatsCard';
import { mockLessons, mockTeachers, mockStudents } from '../../data/mockData';

export function Dashboard() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Listen for lesson updates to refresh dashboard
  React.useEffect(() => {
    const handleLessonsUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };
    
    window.addEventListener('lessonsUpdated', handleLessonsUpdate);
    
    return () => {
      window.removeEventListener('lessonsUpdated', handleLessonsUpdate);
    };
  }, []);
  
  const getRandomLessonInfo = () => {
    const infos = [
      'Última aula: Matemática - Equações do 2º grau',
      'Próxima aula: Física - Cinemática em 2 horas',
      'Aula concluída: Química - Ligações químicas',
      'Agendamento: Literatura - Análise de texto amanhã',
      'Revisão: Inglês - Present Perfect na sexta-feira'
    ];
    return infos[Math.floor(Math.random() * infos.length)];
  };

  const getStatsForRole = () => {
    switch (user?.role) {
      case 'admin':
        const totalTeachers = mockTeachers.filter(t => t.isActive).length;
        const totalStudents = mockStudents.filter(s => s.isActive).length;
        const totalLessonsThisMonth = mockLessons.length;
        const monthlyRevenue = mockLessons.reduce((sum, lesson) => sum + lesson.price, 0);
        return [
          { title: 'Total de Professores', value: totalTeachers, icon: GraduationCap, color: '#3B82F6', trend: { value: 12, isPositive: true } },
          { title: 'Total de Alunos', value: totalStudents, icon: Users, color: '#10B981', trend: { value: 8, isPositive: true } },
          { title: 'Aulas Este Mês', value: totalLessonsThisMonth, icon: Calendar, color: '#F59E0B', trend: { value: 5, isPositive: true } },
          { title: 'Receita Mensal', value: `R$ ${monthlyRevenue}`, icon: DollarSign, color: '#EF4444', trend: { value: 15, isPositive: true } },
        ];
      case 'teacher':
        const teacherLessons = mockLessons.filter(l => l.teacherId === user?.id);
        const teacherStudents = new Set(teacherLessons.map(l => l.studentId)).size;
        const teacherHours = teacherLessons.length; // Assuming 1 hour per lesson
        const teacherEarnings = teacherLessons.reduce((sum, lesson) => sum + lesson.price, 0);
        return [
          { title: 'Aulas Hoje', value: teacherLessons.filter(l => l.date === new Date().toISOString().split('T')[0]).length, icon: Calendar, color: '#3B82F6' },
          { title: 'Meus Alunos', value: teacherStudents, icon: Users, color: '#10B981' },
          { title: 'Horas Este Mês', value: teacherHours, icon: Clock, color: '#F59E0B' },
          { title: 'Ganhos Este Mês', value: `R$ ${teacherEarnings}`, icon: DollarSign, color: '#EF4444' },
        ];
      case 'student':
        const studentLessons = mockLessons.filter(l => l.studentId === user?.id);
        const studentTeachers = new Set(studentLessons.map(l => l.teacherId)).size;
        const studentSubjects = new Set(studentLessons.map(l => l.subjectId)).size;
        const studentHours = studentLessons.filter(l => l.status === 'completed').length;
        return [
          { title: 'Próximas Aulas', value: studentLessons.filter(l => l.status === 'scheduled').length, icon: Calendar, color: '#3B82F6' },
          { title: 'Professores', value: studentTeachers, icon: GraduationCap, color: '#10B981' },
          { title: 'Disciplinas', value: studentSubjects, icon: BookOpen, color: '#F59E0B' },
          { title: 'Horas Estudadas', value: studentHours, icon: Clock, color: '#8B5CF6' },
        ];
      default:
        return [];
    }
  };

  const stats = getStatsForRole();

  const getRecentLessons = () => {
    console.log('📊 Dashboard carregando aulas recentes...');
    
    const saved = localStorage.getItem('eduScheduleLessons');
    let allLessons = [];
    
    if (saved) {
      try {
        const savedLessons = JSON.parse(saved);
        console.log('📊 Aulas carregadas do localStorage:', savedLessons.length);
        
        // Atualiza mockLessons
        mockLessons.length = 0;
        mockLessons.push(...savedLessons);
        allLessons = savedLessons;
      } catch (error) {
        console.error('Erro ao carregar aulas no dashboard:', error);
        allLessons = [...mockLessons];
      }
    } else {
      console.log('📊 Usando aulas padrão no dashboard:', mockLessons.length);
      allLessons = [...mockLessons];
    }
    
    switch (user?.role) {
      case 'admin':
        const adminLessons = allLessons.slice(0, 5);
        console.log('📊 Aulas recentes para admin:', adminLessons.length);
        return adminLessons;
      case 'teacher':
        const teacherLessons = allLessons.filter(l => l.teacherId === user?.id).slice(0, 5);
        console.log('📊 Aulas recentes para professor:', teacherLessons.length);
        return teacherLessons;
      case 'student':
        const studentLessons = allLessons.filter(l => l.studentId === user?.id).slice(0, 5);
        console.log('📊 Aulas recentes para aluno:', studentLessons.length);
        return studentLessons;
      default:
        return [];
    }
  };

  const recentLessons = getRecentLessons();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 text-center">
          Bem-vindo, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-1 text-center">
          {getRandomLessonInfo()}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Aulas Recentes</h3>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {recentLessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Matemática</p>
                  <p className="text-sm text-gray-600">{lesson.date} às {lesson.startTime}</p>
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
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Atividades Recentes</h3>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Nova aula agendada</p>
                <p className="text-xs text-gray-600">Há 2 horas</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Novo aluno cadastrado</p>
                <p className="text-xs text-gray-600">Há 5 horas</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <BookOpen className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Material atualizado</p>
                <p className="text-xs text-gray-600">Ontem</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}