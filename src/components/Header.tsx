import { useState, useRef, useEffect } from 'react';
import { useForumStore } from '../store';

interface HeaderProps {
  onNavigate: (page: string, id?: string) => void;
  currentPage: string;
  showAdmin: boolean;
}

export default function Header({ onNavigate, currentPage, showAdmin }: HeaderProps) {
  const { currentUser, notifications, onlineCount, markAllRead } = useForumStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'home', label: 'Главная' },
    ...(showAdmin ? [{ id: 'admin', label: 'Управление' }] : []),
    { id: 'profile', label: 'Профиль' }
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <img
              src="https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png"
              alt="LostRP"
              className="w-10 h-10 rounded-lg"
            />
            <div className="hidden sm:block">
              <span className="font-bold text-lg">LostRP</span>
              <span className="text-white/40 text-sm ml-2">Forum</span>
            </div>
          </button>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  currentPage === item.id
                    ? 'bg-white text-black'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Notifications */}
            {currentUser && (
              <div ref={notifRef} className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <img
                    src="https://api.iconify.design/ph:bell-fill.svg?color=white"
                    alt="Notifications"
                    className="w-5 h-5 opacity-70"
                  />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute top-full right-0 mt-2 w-80 glass rounded-xl border border-white/10 overflow-hidden z-[99999]">
                    <div className="p-3 border-b border-white/10 flex items-center justify-between">
                      <span className="font-semibold">Уведомления</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllRead()}
                          className="text-xs text-white/50 hover:text-white transition-colors"
                        >
                          Прочитать все
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-center text-white/40 text-sm">
                          Нет уведомлений
                        </p>
                      ) : (
                        notifications.slice().reverse().map(n => (
                          <div
                            key={n.id}
                            className={`p-3 border-b border-white/5 hover:bg-white/5 transition-colors ${
                              !n.read ? 'bg-white/5' : ''
                            }`}
                          >
                            <p className="font-medium text-sm">{n.title}</p>
                            <p className="text-white/50 text-xs mt-1">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Online count */}
            <div className="flex items-center gap-2 text-sm text-white/50">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>{onlineCount} онлайн</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
