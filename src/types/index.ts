export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  avatar?: string;
  phone?: string;
  bio?: string;
  subjects?: string[];
  hourlyRate?: number;
  education?: string;
  availability?: TimeSlot[];
  promoCode?: string;
  credits?: number;
  referredBy?: string;
  isActive?: boolean;
  isApproved?: boolean;
  registrationDate?: string;
  videoUrl?: string;
  pixKey?: string;
  gender?: 'male' | 'female' | 'other';
  cpf?: string;
  cep?: string;
  birthDate?: string;
  address?: string;
}

export interface TimeSlot {
  id: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface SpecialDay {
  id: string;
  userId: string;
  date: string;
  reason: string;
  type: 'unavailable' | 'holiday' | 'personal';
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface Lesson {
  id: string;
  teacherId: string;
  studentId: string;
  subjectId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  price: number;
  notes?: string;
  meetingLink?: string;
  materials?: LessonMaterial[];
}

export interface LessonMaterial {
  id: string;
  lessonId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'spreadsheet' | 'presentation' | 'link';
  url: string;
  fileName?: string;
  uploadDate: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface ChatConversation {
  id: string;
  participants: string[];
  lastMessage?: ChatMessage;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface Suggestion {
  id: string;
  userId: string;
  userName: string;
  userRole: 'teacher' | 'student';
  title: string;
  description: string;
  category: 'feature' | 'improvement' | 'bug' | 'other';
  status: 'pending' | 'reviewed' | 'implemented' | 'rejected';
  createdAt: string;
  adminResponse?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  isRead: boolean;
  userId?: string;
}

export interface AppSettings {
  appName: string;
  appDescription: string;
  adminEmail: string;
  googleIntegration: {
    enabled: boolean;
    clientId: string;
    apiKey: string;
  };
  n8nIntegration: {
    enabled: boolean;
    webhookUrl: string;
    apiKey: string;
  };
}