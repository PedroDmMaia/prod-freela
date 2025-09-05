import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './components/Auth/Login';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { Dashboard } from './components/Dashboard/Dashboard';
import { Schedule } from './components/Schedule/Schedule';
import { Profile } from './components/Profile/Profile';
import { TeachersList } from './components/Teachers/TeachersList';
import { StudentsList } from './components/Students/StudentsList';
import { SubjectsList } from './components/Subjects/SubjectsList';
import { LessonMaterialsManager } from './components/LessonMaterials/LessonMaterialsManager';
import { Chat } from './components/Chat/Chat';
import { LessonHistory } from './components/LessonHistory/LessonHistory';
import { PromoCodeManager } from './components/PromoCode/PromoCodeManager';
import { SuggestionsManager } from './components/Suggestions/SuggestionsManager';
import { FloatingSuggestions } from './components/FloatingSuggestions/FloatingSuggestions';
import { AppSettings } from './components/Settings/AppSettings';

function App() {
  const { isAuthenticated, user } = useAuth();
  const [activeSection, setActiveSection] = useState(() => {
    const saved = localStorage.getItem('eduScheduleActiveSection');
    return saved || 'dashboard';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('eduScheduleSidebarCollapsed');
    return saved ? JSON.parse(saved) : false;
  });

  // Save active section to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem('eduScheduleActiveSection', activeSection);
  }, [activeSection]);

  // Save sidebar state to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem('eduScheduleSidebarCollapsed', JSON.stringify(sidebarCollapsed));
  }, [sidebarCollapsed]);

  // Only reset to dashboard when user changes (login/logout), not on page refresh
  React.useEffect(() => {
    if (user && !localStorage.getItem('eduScheduleActiveSection')) {
      setActiveSection('dashboard');
    }
  }, [user?.id]); // Only trigger when user ID changes, not on every user update

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'schedule':
        return <Schedule setActiveSection={setActiveSection} />;
      case 'chat':
        return <Chat />;
      case 'profile':
        return <Profile activeTab={activeSection === 'profile-availability' ? 'availability' : undefined} />;
      case 'profile-availability':
        return <Profile activeTab="availability" />;
      case 'teachers':
        return <TeachersList />;
      case 'students':
        return user?.role === 'admin' ? <StudentsList /> : (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900">Meus Alunos</h2>
            <p className="text-gray-600 mt-2">Seção em desenvolvimento</p>
          </div>
        );
      case 'subjects':
        return <SubjectsList />;
      case 'lesson-materials':
        return <LessonMaterialsManager />;
      case 'lesson-history':
        return <LessonHistory />;
      case 'promo-code':
        return <PromoCodeManager />;
      case 'suggestions':
        return <SuggestionsManager />;
      case 'all-suggestions':
        return user?.role === 'admin' ? <SuggestionsManager /> : <Dashboard />;
      case 'app-settings':
        return user?.role === 'admin' ? <AppSettings /> : <Dashboard />;
      case 'integrations':
        return user?.role === 'admin' ? <AppSettings /> : <Dashboard />;
      case 'reports':
        return (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900">Relatórios</h2>
            <p className="text-gray-600 mt-2">Seção em desenvolvimento</p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isCollapsed={sidebarCollapsed}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          toggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          setActiveSection={setActiveSection}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
        <FloatingSuggestions />
      </div>
    </div>
  );
}

function RootApp() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default RootApp;