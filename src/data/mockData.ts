import { Subject, Lesson, ChatMessage, ChatConversation, TimeSlot } from '../types';

// Load lessons from localStorage
const getInitialLessons = (): Lesson[] => {
  const saved = localStorage.getItem('eduScheduleLessons');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar aulas:', error);
    }
  }
  
  // Default lessons if none saved
  return [
    {
      id: '1',
      teacherId: '2',
      studentId: '3',
      subjectId: '1',
      date: new Date().toISOString().split('T')[0],
      startTime: '14:00',
      endTime: '15:00',
      status: 'scheduled',
      price: 50,
      notes: 'Revisar equações do segundo grau',
      meetingLink: 'https://meet.google.com/abc-defg-hij'
    },
    {
      id: '2',
      teacherId: '2',
      studentId: '3',
      subjectId: '2',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '11:00',
      status: 'completed',
      price: 50,
      notes: 'Aula sobre cinemática',
      meetingLink: 'https://meet.google.com/xyz-uvwx-rst'
    },
    {
      id: '3',
      teacherId: '4',
      studentId: '6',
      subjectId: '3',
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '15:00',
      endTime: '16:00',
      status: 'scheduled',
      price: 45,
      notes: 'Química orgânica - compostos',
      meetingLink: 'https://meet.google.com/chem-org-123'
    },
    {
      id: '4',
      teacherId: '5',
      studentId: '7',
      subjectId: '4',
      date: '2025-01-18',
      startTime: '16:00',
      endTime: '17:00',
      status: 'completed',
      price: 40,
      notes: 'Análise de texto literário'
    },
    // Adicionar mais aulas para histórico
    {
      id: '5',
      teacherId: '2',
      studentId: '3',
      subjectId: '1',
      date: '2024-12-15',
      startTime: '14:00',
      endTime: '15:00',
      status: 'completed',
      price: 50,
      notes: 'Funções quadráticas'
    },
    {
      id: '6',
      teacherId: '2',
      studentId: '3',
      subjectId: '1',
      date: '2024-12-08',
      startTime: '14:00',
      endTime: '15:00',
      status: 'completed',
      price: 50,
      notes: 'Sistemas lineares'
    },
    {
      id: '7',
      teacherId: '4',
      studentId: '6',
      subjectId: '3',
      date: '2024-11-20',
      startTime: '15:00',
      endTime: '16:00',
      status: 'completed',
      price: 45,
      notes: 'Química inorgânica'
    },
    {
      id: '8',
      teacherId: '5',
      studentId: '8',
      subjectId: '4',
      date: '2024-11-10',
      startTime: '16:00',
      endTime: '17:00',
      status: 'completed',
      price: 40,
      notes: 'Literatura brasileira'
    }
  ];
};

// Mock lessons array that can be modified - using let instead of const
export let mockLessons: Lesson[] = getInitialLessons();

// Function to save lessons to localStorage and update global state
export const saveLessonsToStorage = (newLessons?: Lesson[]) => {
  if (newLessons) {
    console.log('💾 Atualizando mockLessons com', newLessons.length, 'aulas');
    mockLessons.length = 0;
    mockLessons.push(...newLessons);
  }
  
  console.log('💾 Salvando no localStorage:', mockLessons.length, 'aulas');
  localStorage.setItem('eduScheduleLessons', JSON.stringify(mockLessons));
  
  // Dispatch event to notify components of lesson updates
  window.dispatchEvent(new CustomEvent('lessonsUpdated'));
  console.log('✅ Aulas salvas e evento disparado. Total:', mockLessons.length);
};

// Função para obter data/hora no fuso de São Paulo
const getSaoPauloTimeISO = () => {
  const now = new Date();
  const saoPauloTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  return saoPauloTime.toISOString();
};

// Generate unique promo codes
const generatePromoCode = (name: string, id: string) => {
  return `EDU${name.replace(/\s+/g, '').toUpperCase().slice(0, 3)}${id.slice(-3)}`;
};

// App settings
export const appSettings: AppSettings = {
  appName: 'EduSchedule',
  appDescription: 'Sistema de Agendamento de Aulas',
  adminEmail: 'admin@escola.com'
};

// Mock suggestions
export const mockSuggestions: Suggestion[] = [
  {
    id: '1',
    userId: '2',
    userName: 'Prof. Maria Silva',
    userRole: 'teacher',
    title: 'Melhorar sistema de notificações',
    description: 'Seria interessante ter notificações por email quando um aluno agenda uma aula.',
    category: 'feature',
    status: 'pending',
    createdAt: '2025-01-20T10:00:00Z'
  },
  {
    id: '2',
    userId: '3',
    userName: 'João Santos',
    userRole: 'student',
    title: 'App mobile',
    description: 'Gostaria de ter um aplicativo para celular para facilitar o acesso.',
    category: 'feature',
    status: 'reviewed',
    createdAt: '2025-01-18T14:30:00Z',
    adminResponse: 'Ótima sugestão! Estamos planejando o desenvolvimento do app mobile.'
  }
];

// Mock students data
export const mockStudents = [
  {
    id: '3',
    name: 'João Santos',
    email: 'joao@email.com',
    role: 'student' as const,
    avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    phone: '(11) 99999-9999',
    isActive: true,
    lastActivity: '2025-01-20',
    totalLessons: 15,
    promoCode: generatePromoCode('João Santos', '3'),
    credits: 0,
    isApproved: true,
    registrationDate: '2024-12-01',
    lastLessonDate: '2025-01-20'
  },
  {
    id: '6',
    name: 'Maria Oliveira',
    email: 'maria.oliveira@email.com',
    role: 'student' as const,
    avatar: 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    phone: '(11) 88888-8888',
    isActive: true,
    lastActivity: '2025-01-19',
    totalLessons: 8,
    promoCode: generatePromoCode('Maria Oliveira', '6'),
    credits: 50,
    isApproved: true,
    registrationDate: '2024-11-15',
    lastLessonDate: '2025-01-19'
  },
  {
    id: '7',
    name: 'Pedro Silva',
    email: 'pedro@email.com',
    role: 'student' as const,
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    phone: '(11) 77777-7777',
    isActive: false,
    lastActivity: '2024-11-15',
    totalLessons: 25,
    promoCode: generatePromoCode('Pedro Silva', '7'),
    credits: 0,
    isApproved: true,
    registrationDate: '2024-10-01'
  },
  {
    id: '8',
    name: 'Ana Paula',
    email: 'ana.paula@email.com',
    role: 'student' as const,
    avatar: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    phone: '(11) 66666-6666',
    isActive: true,
    lastActivity: '2025-01-18',
    totalLessons: 12,
    promoCode: generatePromoCode('Ana Paula', '8'),
    credits: 25,
    isApproved: true,
    registrationDate: '2024-12-20'
  },
  {
    id: '9',
    name: 'Carlos Eduardo',
    email: 'carlos.edu@email.com',
    role: 'student' as const,
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    phone: '(11) 55555-5555',
    isActive: false,
    lastActivity: '2024-10-20',
    totalLessons: 5,
    promoCode: generatePromoCode('Carlos Eduardo', '9'),
    credits: 0,
    isApproved: true,
    registrationDate: '2024-09-15',
    lastLessonDate: '2024-09-20'
  }
];

export const mockAvailability: TimeSlot[] = [
  // Disponibilidade padrão para demonstração - será substituída pela configuração do professor
  { id: 'default-1', dayOfWeek: 1, startTime: '08:00', endTime: '12:00', isAvailable: true },
  { id: 'default-2', dayOfWeek: 1, startTime: '14:00', endTime: '18:00', isAvailable: true },
  { id: 'default-3', dayOfWeek: 2, startTime: '08:00', endTime: '12:00', isAvailable: true },
  { id: 'default-4', dayOfWeek: 3, startTime: '14:00', endTime: '18:00', isAvailable: true },
  { id: 'default-5', dayOfWeek: 4, startTime: '08:00', endTime: '12:00', isAvailable: true },
  { id: 'default-6', dayOfWeek: 5, startTime: '14:00', endTime: '17:00', isAvailable: true },
];

export const mockTeachers = [
  {
    id: '2',
    name: 'Prof. Maria Silva',
    email: 'maria@escola.com',
    role: 'teacher' as const,
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    subjects: ['Matemática', 'Física'],
    hourlyRate: 70,
    bio: 'Professora de matemática com 10 anos de experiência.',
    education: 'Mestrado em Matemática - USP',
    isActive: true,
    totalStudents: 18,
    totalLessons: 156,
    promoCode: generatePromoCode('Prof. Maria Silva', '2'),
    credits: 150,
    isApproved: true,
    registrationDate: '2024-08-01'
  },
  // More pending teachers for demonstration
  {
    id: '11',
    name: 'Prof. Sandra Mendes',
    email: 'sandra@escola.com',
    role: 'teacher' as const,
    avatar: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    subjects: ['Inglês', 'Espanhol'],
    hourlyRate: 70,
    bio: 'Professora de idiomas com certificação internacional.',
    education: 'Licenciatura em Letras - UFMG',
    isActive: false,
    isApproved: false,
    totalStudents: 0,
    totalLessons: 0,
    promoCode: generatePromoCode('Prof. Sandra Mendes', '11'),
    credits: 0,
    registrationDate: '2025-01-23',
    isVisible: true
  },
  {
    id: '4',
    name: 'Prof. Carlos Oliveira',
    email: 'carlos@escola.com',
    role: 'teacher' as const,
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    subjects: ['Química', 'Biologia'],
    hourlyRate: 70,
    bio: 'Professor de química com especialização em química orgânica.',
    education: 'Doutorado em Química - UNICAMP',
    isActive: true,
    totalStudents: 12,
    totalLessons: 98,
    promoCode: generatePromoCode('Prof. Carlos Oliveira', '4'),
    credits: 75,
    isApproved: true,
    registrationDate: '2024-09-01',
    isVisible: true
  },
  {
    id: '5',
    name: 'Prof. Ana Costa',
    email: 'ana@escola.com',
    role: 'teacher' as const,
    avatar: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    subjects: ['Português', 'Literatura'],
    hourlyRate: 70,
    bio: 'Professora de português e literatura com foco em redação.',
    education: 'Mestrado em Letras - PUC-SP',
    isActive: true,
    totalStudents: 15,
    totalLessons: 124,
    promoCode: generatePromoCode('Prof. Ana Costa', '5'),
    credits: 100,
    isApproved: true,
    registrationDate: '2024-08-15',
    isVisible: true
  },
  // Pending approval teacher
  {
    id: '10',
    name: 'Prof. Roberto Lima',
    email: 'roberto@escola.com',
    role: 'teacher' as const,
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    subjects: ['História', 'Geografia'],
    hourlyRate: 70,
    bio: 'Professor de história com experiência em ensino médio.',
    education: 'Licenciatura em História - UNESP',
    isActive: false,
    isApproved: false,
    totalStudents: 0,
    totalLessons: 0,
    promoCode: generatePromoCode('Prof. Roberto Lima', '10'),
    credits: 0,
    registrationDate: '2025-01-22',
    isVisible: true
  }
];

export const mockSubjects: Subject[] = [
  { id: '1', name: 'Matemática', description: 'Álgebra, geometria, cálculo', color: '#3B82F6' },
  { id: '2', name: 'Física', description: 'Mecânica, termodinâmica, óptica', color: '#10B981' },
  { id: '3', name: 'Química', description: 'Química orgânica, inorgânica', color: '#F59E0B' },
  { id: '4', name: 'Português', description: 'Gramática, literatura, redação', color: '#EF4444' },
  { id: '5', name: 'Inglês', description: 'Conversação, gramática, business', color: '#8B5CF6' },
  { id: '6', name: 'Biologia', description: 'Biologia celular, genética', color: '#06B6D4' },
  { id: '7', name: 'Literatura', description: 'Literatura brasileira e portuguesa', color: '#8B5CF6' },
];

export let mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    senderId: '3',
    receiverId: '2',
    message: 'Olá professora! Tenho uma dúvida sobre a última aula.',
    timestamp: getSaoPauloTimeISO(),
    isRead: true
  },
  {
    id: '2',
    senderId: '2',
    receiverId: '3',
    message: 'Olá João! Claro, pode me falar qual é sua dúvida.',
    timestamp: getSaoPauloTimeISO(),
    isRead: true
  },
  {
    id: '3',
    senderId: '3',
    receiverId: '2',
    message: 'É sobre aquele exercício de equação do segundo grau que você passou.',
    timestamp: getSaoPauloTimeISO(),
    isRead: false
  }
];

export let mockConversations: ChatConversation[] = [
  {
    id: '1',
    participants: ['2', '3'],
    lastMessage: mockChatMessages[2],
    updatedAt: getSaoPauloTimeISO()
  }
];

// Mock notifications
export let mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Novo professor pendente',
    message: 'Prof. Roberto Lima aguarda aprovação',
    type: 'warning',
    timestamp: '2025-01-25T10:00:00Z',
    isRead: false
  },
  {
    id: '2',
    title: 'Aula agendada',
    message: 'Nova aula de Matemática agendada para hoje às 14h',
    type: 'info',
    timestamp: '2025-01-25T08:00:00Z',
    isRead: false
  },
  {
    id: '3',
    title: 'Pagamento recebido',
    message: 'Pagamento de R$ 50 foi processado',
    type: 'success',
    timestamp: '2025-01-24T16:30:00Z',
    isRead: true
  }
];

// Function to add notification
export const addNotification = (notification: Omit<Notification, 'id'>) => {
  const newNotification: Notification = {
    ...notification,
    id: Date.now().toString()
  };
  mockNotifications.unshift(newNotification);
  localStorage.setItem('eduScheduleNotifications', JSON.stringify(mockNotifications));
  // Dispatch event to update header notifications
  window.dispatchEvent(new CustomEvent('notificationsUpdated'));
};

// Load notifications from localStorage
const loadNotifications = () => {
  const saved = localStorage.getItem('eduScheduleNotifications');
  if (saved) {
    try {
      mockNotifications = JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    }
  }
};

// Initialize notifications
loadNotifications();

export const mockSpecialDays = [
  {
    id: '1',
    userId: '2',
    date: '2025-02-14',
    reason: 'Dia dos Namorados - Compromisso pessoal',
    type: 'personal' as const
  },
  {
    id: '2',
    userId: '3',
    date: '2025-03-15',
    reason: 'Viagem em família',
    type: 'personal' as const
  },
  {
    id: '3',
    userId: '2',
    date: '2025-01-26',
    reason: 'Consulta médica',
    type: 'unavailable' as const
  }
];