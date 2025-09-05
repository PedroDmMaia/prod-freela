import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, AuthState } from '../types';
import { mockAvailability, mockTeachers, mockStudents, appSettings } from '../data/mockData';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => void;
  getAllTeachers: () => User[];
  getAllStudents: () => User[];
  updateTeacher: (teacher: User) => void;
  deleteTeacher: (teacherId: string) => void;
  approveTeacher: (teacherId: string) => void;
  archiveTeacher: (teacherId: string) => void;
  getAppSettings: () => any;
  updateAppSettings: (settings: any) => void;
  register: (userData: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users data
const getInitialUsers = (): User[] => {
  const savedUsers = localStorage.getItem('eduScheduleUsers');
  if (savedUsers) {
    try {
      return JSON.parse(savedUsers);
    } catch (error) {
      console.error('Erro ao carregar usuários salvos:', error);
    }
  }
  
  return [
    {
      id: '1',
      name: 'Administrador',
      email: 'admin@escola.com',
      role: 'admin',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      isActive: true,
      isApproved: true
    },
    ...mockTeachers,
    ...mockStudents,
  ];
};

let mockUsers: User[] = getInitialUsers();

// Load app settings from localStorage
const getInitialAppSettings = () => {
  const saved = localStorage.getItem('eduScheduleAppSettings');
  if (saved) {
    try {
      return { ...appSettings, ...JSON.parse(saved) };
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  }
  return { ...appSettings };
};

let currentAppSettings = getInitialAppSettings();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(() => {
    // Tentar restaurar sessão do localStorage
    const savedAuth = localStorage.getItem('eduScheduleAuth');
    if (savedAuth) {
      try {
        const parsedAuth = JSON.parse(savedAuth);
        if (parsedAuth.user && parsedAuth.isAuthenticated) {
          return parsedAuth;
        }
      } catch (error) {
        console.error('Erro ao restaurar sessão:', error);
      }
    }
    return {
      user: null,
      isAuthenticated: false,
    };
  });

  // Salvar estado de autenticação sempre que mudar
  React.useEffect(() => {
    localStorage.setItem('eduScheduleAuth', JSON.stringify(authState));
  }, [authState]);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication
    const user = mockUsers.find(u => u.email === email);
    if (user && user.isApproved !== false) {
      setAuthState({ user, isAuthenticated: true });
      // Scroll para o topo da página após login
      window.scrollTo(0, 0);
      return true;
    }
    return false;
  };

  const register = async (userData: Partial<User>): Promise<boolean> => {
    try {
      const newUser: User = {
        id: Date.now().toString(),
        name: userData.name || '',
        email: userData.email || '',
        role: userData.role || 'student',
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        isActive: userData.role === 'teacher' ? false : true,
        isApproved: userData.role === 'teacher' ? false : true,
        registrationDate: new Date().toISOString().split('T')[0],
        promoCode: userData.name ? userData.name.replace(/\s+/g, '').toUpperCase().slice(0, 3) + Date.now().toString().slice(-3) : '',
        credits: 0,
        subjects: userData.subjects || [],
        hourlyRate: userData.hourlyRate || 0,
        bio: userData.bio || '',
        education: userData.education || '',
        videoUrl: userData.videoUrl || '',
        pixKey: userData.pixKey || ''
      };
      
      mockUsers.push(newUser);
      
      // If it's a student, log them in immediately
      if (userData.role === 'student') {
        setAuthState({ user: newUser, isAuthenticated: true });
        // Scroll para o topo da página após registro/login
        window.scrollTo(0, 0);
      }
      
      return true;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    setAuthState({ user: null, isAuthenticated: false });
  };

  const updateUser = (user: User) => {
    setAuthState(prev => ({ ...prev, user }));
    // Update in mockUsers array
    const index = mockUsers.findIndex(u => u.id === user.id);
    if (index !== -1) {
      mockUsers[index] = user;
    }
  };

  const getAllTeachers = () => {
    return mockUsers.filter(user => user.role === 'teacher');
  };

  const getAllStudents = () => {
    return mockUsers.filter(user => user.role === 'student');
  };

  const updateTeacher = (teacher: User) => {
    const index = mockUsers.findIndex(u => u.id === teacher.id);
    if (index !== -1) {
      mockUsers[index] = teacher;
      // Save updated users to localStorage
      localStorage.setItem('eduScheduleUsers', JSON.stringify(mockUsers));
    }
  };

  const deleteTeacher = (teacherId: string) => {
    mockUsers = mockUsers.filter(u => u.id !== teacherId);
    // Save updated users to localStorage
    localStorage.setItem('eduScheduleUsers', JSON.stringify(mockUsers));
  };

  const approveTeacher = (teacherId: string) => {
    const index = mockUsers.findIndex(u => u.id === teacherId);
    if (index !== -1) {
      mockUsers[index] = { ...mockUsers[index], isApproved: true, isActive: true };
    }
  };

  const archiveTeacher = (teacherId: string) => {
    const index = mockUsers.findIndex(u => u.id === teacherId);
    if (index !== -1) {
      mockUsers.splice(index, 1);
    }
  };

  const getAppSettings = () => {
    return currentAppSettings;
  };

  const updateAppSettings = (settings: any) => {
    currentAppSettings = { ...settings };
    // Save app settings to localStorage
    localStorage.setItem('eduScheduleAppSettings', JSON.stringify(settings));
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      register,
      logout,
      updateUser,
      getAllTeachers,
      getAllStudents,
      updateTeacher,
      deleteTeacher,
      approveTeacher,
      archiveTeacher,
      getAppSettings,
      updateAppSettings,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}