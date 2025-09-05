import React from 'react';
import { BookOpen, Users, Calendar, Settings, Eye, EyeOff, Edit } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockSubjects, mockTeachers, mockLessons } from '../../data/mockData';

export function SubjectsList() {
  const { getAllTeachers } = useAuth();
  
  const teachers = getAllTeachers();
  
  // Get all unique subjects from teachers
  const getTeacherSubjects = () => {
    const subjectMap = new Map();
    
    // Filtrar professores visíveis (exceto para admin)
    const visibleTeachers = user?.role === 'admin' 
      ? teachers 
      : teachers.filter(t => t.isVisible !== false);
    
    visibleTeachers.forEach(teacher => {
      if (teacher.subjects) {
        teacher.subjects.forEach(subjectName => {
          if (!subjectMap.has(subjectName)) {
            // Find subject details from mockSubjects or create basic info
            const subjectDetails = mockSubjects.find(s => s.name === subjectName) || {
              id: subjectName.toLowerCase(),
              name: subjectName,
              description: `Disciplina de ${subjectName}`,
              color: '#6B7280'
            };
            
            subjectMap.set(subjectName, {
              ...subjectDetails,
              teachers: [],
              totalLessons: 0
            });
          }
          
          subjectMap.get(subjectName).teachers.push(teacher);
        });
      }
    });
    
    // Calculate total lessons for each subject
    subjectMap.forEach((subject, subjectName) => {
      const subjectLessons = mockLessons.filter(lesson => {
        const lessonSubject = mockSubjects.find(s => s.id === lesson.subjectId);
        return lessonSubject?.name === subjectName;
      });
      subject.totalLessons = subjectLessons.length;
    });
    
    return Array.from(subjectMap.values());
  };

  const subjects = getTeacherSubjects();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Disciplinas</h1>
        <p className="text-gray-600 mt-1">Todas as disciplinas disponíveis na plataforma</p>
      </div>

      <div className="flex justify-end">
        <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Settings className="h-4 w-4" />
          <span>Configurações de Visualização</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: subject.color + '20' }}
                  >
                    <BookOpen className="h-6 w-6" style={{ color: subject.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{subject.name}</h3>
                    <p className="text-sm text-gray-600">{subject.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-blue-600 hover:text-blue-800 transition-colors">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="text-green-600 hover:text-green-800 transition-colors">
                    <Eye className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users className="h-4 w-4" />
                    <span>Professores</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {subject.teachers.length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>Total de aulas</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {subject.totalLessons}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Professores:</h4>
                  <div className="space-y-2">
                    {subject.teachers.slice(0, 3).map((teacher, index) => (
                      <div key={teacher.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                        <img
                          src={teacher.avatar}
                          alt={teacher.name}
                            className="w-8 h-8 rounded-full object-cover"
                        />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {teacher.name.replace('Prof. ', '')}
                            </p>
                            <p className="text-xs text-gray-600">R$ {teacher.hourlyRate}/h</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {subject.teachers.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{subject.teachers.length - 3} mais
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Valor médio/hora:</span>
                  <span className="font-medium text-green-600">
                    R$ {Math.round(subject.teachers.reduce((sum, t) => sum + (t.hourlyRate || 0), 0) / subject.teachers.length) || 0}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {subjects.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma disciplina encontrada</h3>
            <p className="text-gray-600">Não há disciplinas cadastradas pelos professores ainda.</p>
          </div>
        )}
      </div>
    </div>
  );
}