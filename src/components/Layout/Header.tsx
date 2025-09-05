import React from 'react';
import { Menu, Bell, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  toggleSidebar: () => void;
  setActiveSection: (section: string) => void;
}

export function Header({ toggleSidebar, setActiveSection }: HeaderProps) {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [notifications, setNotifications] = React.useState(() => {
    // Load notifications from localStorage
    const saved = localStorage.getItem('eduScheduleNotifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (error) {
        console.error('Erro ao carregar notificações:', error);
      }
    }
    return [];
  });

  // Listen for notification updates
  React.useEffect(() => {
    const handleNotificationsUpdate = () => {
      const saved = localStorage.getItem('eduScheduleNotifications');
      if (saved) {
        try {
          setNotifications(JSON.parse(saved));
        } catch (error) {
          console.error('Erro ao carregar notificações:', error);
        }
      }
    };
    
    window.addEventListener('notificationsUpdated', handleNotificationsUpdate);
    
    return () => {
      window.removeEventListener('notificationsUpdated', handleNotificationsUpdate);
    };
  }, []);

  // Filter notifications for current user
  const userNotifications = notifications.filter((notification: any) => 
    !notification.userId || notification.userId === user?.id || user?.role === 'admin'
  );

  return (
    <header className="bg-white shadow-sm border-b px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
            <Bell className="h-5 w-5 text-gray-600" />
              {userNotifications.filter((n: any) => !n.isRead).length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                  {userNotifications.filter((n: any) => !n.isRead).length}
            </span>
              )}
          </button>
            
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Notificações</h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600"
                      title="Fechar notificações"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {userNotifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      Nenhuma notificação
                    </div>
                  ) : (
                    userNotifications.map((notification: any) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                          !notification.isRead ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => {
                          // Mark as read
                          const updatedNotifications = notifications.map((n: any) => 
                            n.id === notification.id ? { ...n, isRead: true } : n
                          );
                          setNotifications(updatedNotifications);
                          localStorage.setItem('eduScheduleNotifications', JSON.stringify(updatedNotifications));
                          
                          // Handle navigation based on notification type
                          if (notification.title.includes('professor pendente')) {
                            setActiveSection('teachers');
                          } else if (notification.title.includes('aula agendada')) {
                            setActiveSection('schedule');
                          } else if (notification.title.includes('pagamento')) {
                            setActiveSection('reports');
                          }
                          
                          // Close notifications panel
                          setShowNotifications(false);
                        }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            notification.type === 'warning' ? 'bg-yellow-500' :
                            notification.type === 'success' ? 'bg-green-500' :
                            notification.type === 'error' ? 'bg-red-500' :
                            'bg-blue-500'
                          }`} />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{notification.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(notification.timestamp).toLocaleString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => setActiveSection('profile')}
            className="flex items-center space-x-3 hover:bg-gray-50 rounded-lg p-2 transition-colors"
          >
            <img
              src={user?.avatar || `https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop`}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="text-sm">
              <p className="font-medium text-gray-900">{user?.name}</p>
              <p className="text-gray-500 capitalize">{user?.role}</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}