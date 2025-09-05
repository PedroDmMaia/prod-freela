import React from 'react';
import { 
  Home, 
  Calendar, 
  Users, 
  BookOpen, 
  Settings, 
  LogOut,
  GraduationCap,
  BarChart3,
  MessageCircle,
  Clock,
  Gift,
  Lightbulb
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  isCollapsed: boolean;
}

export function Sidebar({ activeSection, setActiveSection, isCollapsed }: SidebarProps) {
  const { user, logout } = useAuth();

  const getMenuItems = () => {
    const commonItems = [
      { id: 'dashboard', label: 'Início', icon: Home },
      { id: 'schedule', label: 'Agenda', icon: Calendar },
      { id: 'chat', label: 'Chat', icon: MessageCircle },
    ];

    switch (user?.role) {
      case 'admin':
        return [
          ...commonItems,
          { id: 'teachers', label: 'Professores', icon: GraduationCap },
          { id: 'students', label: 'Alunos', icon: Users },
          { id: 'subjects', label: 'Disciplinas', icon: BookOpen },
          { id: 'all-suggestions', label: 'Sugestões', icon: Lightbulb },
          { id: 'reports', label: 'Relatórios', icon: BarChart3 },
        ];
      case 'teacher':
        return [
          ...commonItems,
          { id: 'students', label: 'Meus Alunos', icon: Users },
          { id: 'lesson-materials', label: 'Materiais das Aulas', icon: Clock },
          { id: 'promo-code', label: 'Indicações', icon: Gift },
          { id: 'suggestions', label: 'Sugestões', icon: Lightbulb },
        ];
      case 'student':
        return [
          ...commonItems,
          { id: 'teachers', label: 'Professores', icon: GraduationCap },
          { id: 'lesson-history', label: 'Histórico de Aulas', icon: BarChart3 },
          { id: 'promo-code', label: 'Indicações', icon: Gift },
          { id: 'suggestions', label: 'Sugestões', icon: Lightbulb },
        ];
      default:
        return commonItems;
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className={`bg-white shadow-lg transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} flex flex-col`}>
      <div className="p-4 border-b">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <h1 className="text-xl font-bold text-gray-800">EduSchedule</h1>
          )}
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  activeSection === item.id
                    ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span className="font-medium">{item.label}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={() => setActiveSection('profile')}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors mb-2 ${
            activeSection === 'profile'
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span className="font-medium">Perfil</span>}
        </button>
        
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span className="font-medium">Sair</span>}
        </button>
      </div>
    </div>
  );
}