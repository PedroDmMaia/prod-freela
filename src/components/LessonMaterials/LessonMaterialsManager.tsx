import React, { useState } from 'react';
import { Upload, FileText, Video, Link, Calendar, Plus, Edit, Trash2, Download, Eye, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockLessons } from '../../data/mockData';
import { LessonMaterial } from '../../types';

export function LessonMaterialsManager() {
  const { user } = useAuth();
  const [selectedLesson, setSelectedLesson] = useState<string>('');
  const [showAddLessonForm, setShowAddLessonForm] = useState(false);
  const [showAddMaterialForm, setShowAddMaterialForm] = useState(false);
  const [materials, setMaterials] = useState<LessonMaterial[]>([]);
  const [lessonTitles, setLessonTitles] = useState<{[key: string]: string}>({});
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    description: '',
    type: 'pdf' as LessonMaterial['type'],
    file: null as File | null,
    fileName: '',
    url: ''
  });

  // Filter lessons for the current teacher
  const teacherLessons = mockLessons.filter(lesson => 
    lesson.teacherId === user?.id
  );

  const handleAddLessonTitle = () => {
    if (!selectedLesson || !newLessonTitle.trim()) return;
    
    setLessonTitles({
      ...lessonTitles,
      [selectedLesson]: newLessonTitle
    });
    setNewLessonTitle('');
    setShowAddLessonForm(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setNewMaterial({
        ...newMaterial,
        file,
        fileName: file.name,
        url: URL.createObjectURL(file) // Simulated URL for demo
      });
    }
  };

  const handleAddMaterial = () => {
    if (!selectedLesson || !newMaterial.title || (!newMaterial.file && !newMaterial.url)) return;
    
    const material: LessonMaterial = {
      id: Date.now().toString(),
      lessonId: selectedLesson,
      title: newMaterial.title,
      description: newMaterial.description,
      type: newMaterial.type,
      url: newMaterial.url || URL.createObjectURL(newMaterial.file!),
      fileName: newMaterial.fileName,
      uploadDate: new Date().toISOString()
    };
    
    setMaterials([...materials, material]);
    setNewMaterial({
      title: '',
      description: '',
      type: 'pdf',
      file: null,
      fileName: '',
      url: ''
    });
    setShowAddMaterialForm(false);
  };

  const handleDeleteMaterial = (materialId: string) => {
    if (confirm('Tem certeza que deseja remover este material?')) {
      setMaterials(materials.filter(m => m.id !== materialId));
    }
  };

  const getTypeIcon = (type: LessonMaterial['type']) => {
    switch (type) {
      case 'video': return Video;
      case 'link': return Link;
      default: return FileText;
    }
  };

  const getTypeColor = (type: LessonMaterial['type']) => {
    switch (type) {
      case 'pdf': return 'text-red-600 bg-red-100';
      case 'video': return 'text-purple-600 bg-purple-100';
      case 'document': return 'text-blue-600 bg-blue-100';
      case 'spreadsheet': return 'text-green-600 bg-green-100';
      case 'presentation': return 'text-orange-600 bg-orange-100';
      case 'link': return 'text-indigo-600 bg-indigo-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Materiais das Aulas</h1>
        <p className="text-gray-600 mt-1">Gerencie materiais, links e recursos para suas aulas</p>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setShowAddLessonForm(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Adicionar Título da Aula</span>
        </button>
      </div>

      {/* Add Lesson Title Form */}
      {showAddLessonForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Adicionar Título da Aula</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecionar Aula
              </label>
              <select
                value={selectedLesson}
                onChange={(e) => setSelectedLesson(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Escolha uma aula...</option>
                {teacherLessons.map(lesson => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.date} às {lesson.startTime} - {lesson.notes || 'Aula'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título da Aula
              </label>
              <input
                type="text"
                value={newLessonTitle}
                onChange={(e) => setNewLessonTitle(e.target.value)}
                placeholder="Ex: Introdução às Equações do 2º Grau"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleAddLessonTitle}
                disabled={!selectedLesson || !newLessonTitle.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 inline mr-2" />
                Salvar Título
              </button>
              <button
                onClick={() => {
                  setShowAddLessonForm(false);
                  setNewLessonTitle('');
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Material Form */}
      {showAddMaterialForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Adicionar Material da Aula</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecionar Aula
              </label>
              <select
                value={selectedLesson}
                onChange={(e) => setSelectedLesson(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Escolha uma aula...</option>
                {teacherLessons.map(lesson => (
                  <option key={lesson.id} value={lesson.id}>
                    {lessonTitles[lesson.id] || `${lesson.date} às ${lesson.startTime}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Material
                </label>
                <input
                  type="text"
                  value={newMaterial.title}
                  onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                  placeholder="Ex: Exercícios de Matemática"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Material
                </label>
                <select
                  value={newMaterial.type}
                  onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value as LessonMaterial['type'] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pdf">PDF</option>
                  <option value="video">Vídeo (MP4)</option>
                  <option value="document">Documento (DOC)</option>
                  <option value="spreadsheet">Planilha</option>
                  <option value="presentation">Slides</option>
                  <option value="link">Link Externo</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição (opcional)
              </label>
              <textarea
                value={newMaterial.description}
                onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
                rows={3}
                placeholder="Descreva o conteúdo do material..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {newMaterial.type === 'link' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Link
                </label>
                <input
                  type="url"
                  value={newMaterial.url}
                  onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                  placeholder="https://exemplo.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload do Arquivo
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    accept={
                      newMaterial.type === 'pdf' ? '.pdf' :
                      newMaterial.type === 'video' ? '.mp4,.avi,.mov' :
                      newMaterial.type === 'document' ? '.doc,.docx' :
                      newMaterial.type === 'spreadsheet' ? '.xls,.xlsx' :
                      newMaterial.type === 'presentation' ? '.ppt,.pptx' :
                      '*'
                    }
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      {newMaterial.file ? newMaterial.file.name : 'Clique para fazer upload do arquivo'}
                    </p>
                  </label>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={handleAddMaterial}
                disabled={!selectedLesson || !newMaterial.title || (!newMaterial.file && !newMaterial.url)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="h-4 w-4 inline mr-2" />
                Adicionar Material
              </button>
              <button
                onClick={() => {
                  setShowAddMaterialForm(false);
                  setNewMaterial({
                    title: '',
                    description: '',
                    type: 'pdf',
                    file: null,
                    fileName: '',
                    url: ''
                  });
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Materials List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Materiais por Aula</h3>
            <button
              onClick={() => setShowAddMaterialForm(true)}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span>Adicionar Material</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {teacherLessons.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma aula encontrada</h3>
              <p className="text-gray-600">Você precisa ter aulas agendadas para adicionar materiais.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {teacherLessons.map(lesson => {
                const lessonMaterials = materials.filter(m => m.lessonId === lesson.id);
                return (
                  <div key={lesson.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {lessonTitles[lesson.id] || lesson.notes || 'Aula Particular'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {lesson.date} às {lesson.startTime} - {lesson.endTime}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">
                          {lessonMaterials.length} material(is)
                        </span>
                        {!lessonTitles[lesson.id] && (
                          <button
                            onClick={() => {
                              setSelectedLesson(lesson.id);
                              setShowAddLessonForm(true);
                            }}
                            className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded"
                          >
                            Adicionar Título
                          </button>
                        )}
                      </div>
                    </div>

                    {lessonMaterials.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">Nenhum material adicionado ainda</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {lessonMaterials.map(material => {
                          const IconComponent = getTypeIcon(material.type);
                          return (
                            <div key={material.id} className="border border-gray-200 rounded-lg p-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-start space-x-3">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getTypeColor(material.type)}`}>
                                    <IconComponent className="h-4 w-4" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h5 className="font-medium text-gray-900 truncate">{material.title}</h5>
                                    {material.description && (
                                      <p className="text-sm text-gray-600 mt-1">{material.description}</p>
                                    )}
                                    <p className="text-xs text-gray-500 mt-1">
                                      {new Date(material.uploadDate).toLocaleDateString('pt-BR')}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <a
                                    href={material.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                                    title="Visualizar"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </a>
                                  <button
                                    onClick={() => handleDeleteMaterial(material.id)}
                                    className="p-1 text-red-600 hover:text-red-800 transition-colors"
                                    title="Excluir"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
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
  );
}