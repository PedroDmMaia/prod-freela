import React, { useState } from 'react';
import { Calendar, Clock, BookOpen, User, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockLessons, mockSubjects, mockTeachers } from '../../data/mockData';

export function LessonHistory() {
  const { user } = useAuth();
  const [expandedMonths, setExpandedMonths] = useState<string[]>([]);

  // Load fresh lessons and filter for the current student
  const getStudentLessons = () => {
    const saved = localStorage.getItem('eduScheduleLessons');
    let allLessons = [...mockLessons];
    if (saved) {
      try {
        allLessons = JSON.parse(saved);
      } catch (error) {
        console.error('Erro ao carregar aulas no histórico:', error);
      }
    }
    
    return allLessons.filter(lesson => 
      lesson.studentId === user?.id && lesson.status === 'completed'
    );
  };
  
  const studentLessons = getStudentLessons();

  // Group lessons by month/year
  const groupLessonsByMonth = () => {
    const grouped: { [key: string]: typeof studentLessons } = {};
    
    studentLessons.forEach(lesson => {
      const date = new Date(lesson.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
      
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(lesson);
    });

    // Sort by month (newest first)
    const sortedKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
    const sortedGrouped: { [key: string]: { lessons: typeof studentLessons, monthName: string } } = {};
    
    sortedKeys.forEach(key => {
      const date = new Date(key + '-01');
      const monthName = date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
      sortedGrouped[key] = {
        lessons: grouped[key].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        monthName: monthName.charAt(0).toUpperCase() + monthName.slice(1)
      };
    });

    return sortedGrouped;
  };

  const groupedLessons = groupLessonsByMonth();

  const toggleMonth = (monthKey: string) => {
    setExpandedMonths(prev => 
      prev.includes(monthKey) 
        ? prev.filter(key => key !== monthKey)
        : [...prev, monthKey]
    );
  };

  const getTotalHours = () => {
    return studentLessons.length; // Assuming each lesson is 1 hour
  };

  const getTotalSpent = () => {
    return studentLessons.reduce((total, lesson) => total + lesson.price, 0);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Histórico de Aulas</h1>
        <p className="text-gray-600 mt-1">Acompanhe seu progresso e aulas realizadas</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Aulas</p>
              <p className="text-2xl font-bold text-gray-900">{studentLessons.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Horas Estudadas</p>
              <p className="text-2xl font-bold text-gray-900">{getTotalHours()}h</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-lg font-bold text-purple-600">R$</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Investido</p>
              <p className="text-2xl font-bold text-gray-900">R$ {getTotalSpent()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons by Month */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Aulas por Período</h3>
        </div>

        <div className="p-6">
          {Object.keys(groupedLessons).length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma aula realizada</h3>
              <p className="text-gray-600">Suas aulas concluídas aparecerão aqui.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedLessons).map(([monthKey, { lessons, monthName }]) => (
                <div key={monthKey} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => toggleMonth(monthKey)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div className="text-left">
                        <h4 className="font-medium text-gray-900">{monthName}</h4>
                        <p className="text-sm text-gray-600">
                          {lessons.length} aula{lessons.length !== 1 ? 's' : ''} • 
                          R$ {lessons.reduce((sum, lesson) => sum + lesson.price, 0)} investidos
                        </p>
                      </div>
                    </div>
                    {expandedMonths.includes(monthKey) ? (
                      <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                  </button>

                  {expandedMonths.includes(monthKey) && (
                    <div className="border-t border-gray-200 p-4 bg-gray-50">
                      <div className="space-y-3">
                        {lessons.map(lesson => {
                          const subject = mockSubjects.find(s => s.id === lesson.subjectId);
                          const teacher = mockTeachers.find(t => t.id === lesson.teacherId);
                          return (
                            <div key={lesson.id} className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: subject?.color }}
                                  />
                                  <div>
                                    <h5 className="font-medium text-gray-900">{subject?.name}</h5>
                                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                      <div className="flex items-center space-x-1">
                                        <Calendar className="h-4 w-4" />
                                        <span>{new Date(lesson.date).toLocaleDateString('pt-BR')}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <Clock className="h-4 w-4" />
                                        <span>{lesson.startTime} - {lesson.endTime}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <User className="h-4 w-4" />
                                        <span>{teacher?.name}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-lg font-bold text-green-600">R$ {lesson.price}</span>
                                  <p className="text-xs text-gray-500">1 hora</p>
                                </div>
                              </div>
                              {lesson.notes && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                  <p className="text-sm text-gray-600">
                                    <strong>Tópicos abordados:</strong> {lesson.notes}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}