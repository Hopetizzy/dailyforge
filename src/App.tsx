import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FileText, 
  Mic, 
  Target, 
  History, 
  Settings,
  Menu,
  X,
  Plus,
  Search,
  Bell,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Notes from './pages/Notes';
import VoiceNotes from './pages/VoiceNotes';
import Goals from './pages/Goals';
import HistoryPage from './pages/History';
import SettingsPage from './pages/Settings';
import { Task, Note, VoiceNote, Goal, UserSettings, Streak, InAppNotification } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useNotifications } from './hooks/useNotifications';

type Page = 'dashboard' | 'tasks' | 'notes' | 'voice' | 'goals' | 'history' | 'settings';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // App State with Persistence
  const [tasks, setTasks] = useLocalStorage<Task[]>('df_tasks', []);
  const [notes, setNotes] = useLocalStorage<Note[]>('df_notes', []);
  const [voiceNotes, setVoiceNotes] = useLocalStorage<VoiceNote[]>('df_voice_notes', []);
  const [goals, setGoals] = useLocalStorage<Goal[]>('df_goals', []);
  const [settings, setSettings] = useLocalStorage<UserSettings>('df_settings', { name: 'Hopetizzy', theme: 'system' });
  const [streak, setStreak] = useLocalStorage<Streak>('df_streak', {
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: new Date().toLocaleDateString(),
    actionsToday: false
  });
  const [notifications, setNotifications] = useLocalStorage<InAppNotification[]>('df_notifications', []);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const { sendNotification } = useNotifications(notifications, setNotifications, tasks);

  const userInitials = settings.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';

  // Theme Application
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  // Daily Reset & Streak Logic
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toLocaleDateString();
    
    if (streak.lastActiveDate !== todayStr) {
      const lastDate = new Date(streak.lastActiveDate);
      lastDate.setHours(0,0,0,0);
      const currDate = new Date();
      currDate.setHours(0,0,0,0);
      
      const diffDays = Math.round((currDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      setStreak(prev => {
        let newStreakCount = prev.currentStreak;
        if ((diffDays === 1 && !prev.actionsToday) || diffDays > 1) {
          newStreakCount = 0;
        }
        return {
          ...prev,
          currentStreak: newStreakCount,
          lastActiveDate: todayStr,
          actionsToday: false
        };
      });

      setTasks(prevTasks => {
        let hasChanges = false;
        const newTasks = prevTasks.map(t => {
          if (!t.completed && t.dueDate) {
            const dueDate = new Date(t.dueDate);
            dueDate.setHours(0,0,0,0);
            if (dueDate < currDate) {
              hasChanges = true;
              const newDueDate = new Date(t.dueDate);
              newDueDate.setFullYear(currDate.getFullYear(), currDate.getMonth(), currDate.getDate());
              return { ...t, dueDate: newDueDate.toISOString(), rolledOver: true };
            }
          }
          return t;
        });
        return hasChanges ? newTasks : prevTasks;
      });
    }
  }, [streak.lastActiveDate, setStreak, setTasks]);

  const registerAction = () => {
    const todayStr = new Date().toLocaleDateString();
    setStreak(prev => {
      if (!prev.actionsToday) {
        const newCurrent = prev.currentStreak + 1;
        return {
          ...prev,
          currentStreak: newCurrent,
          bestStreak: Math.max(prev.bestStreak, newCurrent),
          actionsToday: true,
          lastActiveDate: todayStr
        };
      }
      return prev;
    });
  };

  // Navigation items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'voice', label: 'Voice Notes', icon: Mic },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard userName={settings.name} tasks={tasks} setTasks={setTasks} notes={notes} voiceNotes={voiceNotes} goals={goals} streak={streak} onNavigate={setCurrentPage} registerAction={registerAction} />;
      case 'tasks':
        return <Tasks tasks={tasks} setTasks={setTasks} registerAction={registerAction} />;
      case 'notes':
        return <Notes notes={notes} setNotes={setNotes} tasks={tasks} goals={goals} registerAction={registerAction} />;
      case 'voice':
        return <VoiceNotes voiceNotes={voiceNotes} setVoiceNotes={setVoiceNotes} tasks={tasks} goals={goals} registerAction={registerAction} />;
      case 'goals':
        return <Goals goals={goals} setGoals={setGoals} registerAction={registerAction} />;
      case 'history':
        return <HistoryPage tasks={tasks} notes={notes} voiceNotes={voiceNotes} />;
      case 'settings':
        return <SettingsPage settings={settings} setSettings={setSettings} />;
      default:
        return <Dashboard userName={settings.name} tasks={tasks} setTasks={setTasks} notes={notes} voiceNotes={voiceNotes} goals={goals} streak={streak} onNavigate={setCurrentPage} registerAction={registerAction} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0c] text-slate-100 overflow-hidden font-sans relative">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-900/15 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Sidebar - Desktop */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="hidden md:flex flex-col border-r border-white/10 bg-white/5 backdrop-blur-2xl z-20"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.h1 
                key="logo-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xl font-bold tracking-tight text-white flex items-center gap-2"
              >
                <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <span className="text-white text-sm">D</span>
                </div>
                DailyForge
              </motion.h1>
            ) : (
              <motion.div 
                key="logo-ico"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20"
              >
                D
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1 hover:bg-white/10 rounded-md transition-colors text-slate-400"
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id as Page)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 border ${
                currentPage === item.id 
                  ? 'bg-white/10 text-white border-white/10 shadow-lg shadow-white/5' 
                  : 'text-slate-400 border-transparent hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <item.icon size={20} className={currentPage === item.id ? 'text-indigo-400' : ''} />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-3 font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center px-2 py-3">
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <User size={20} className="text-slate-400" />
            </div>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="ml-3"
              >
                <p className="text-sm font-semibold truncate leading-tight text-white">{settings.name}</p>
                <p className="text-xs text-slate-500 truncate uppercase tracking-widest font-bold">Free Plan</p>
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#0a0a0c]/90 backdrop-blur-2xl z-50 md:hidden flex flex-col border-r border-white/10"
            >
              <div className="p-6 flex items-center justify-between border-b border-white/5">
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                   <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">D</div>
                   DailyForge
                </h1>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400">
                  <X size={24} />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentPage(item.id as Page);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center px-4 py-4 rounded-2xl border ${
                      currentPage === item.id 
                        ? 'bg-white/10 text-white border-white/10 shadow-xl' 
                        : 'text-slate-400 border-transparent hover:bg-white/5'
                    }`}
                  >
                    <item.icon size={22} className="mr-4" />
                    <span className="font-semibold">{item.label}</span>
                  </button>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden z-10">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white/5 backdrop-blur-lg border-b border-white/10 sticky top-0 z-10">
          <div className="flex items-center">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="mr-4 md:hidden p-2 hover:bg-white/5 rounded-lg text-slate-400"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-bold text-white capitalize tracking-tight">
              {currentPage === 'dashboard' ? 'Overview' : currentPage}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center relative">
              <Search size={18} className="absolute left-3 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search DailyForge..." 
                className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm w-64 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-white placeholder:text-slate-600"
              />
            </div>
            <div className="relative">
              <button 
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className={`relative p-2 text-slate-400 hover:bg-white/5 rounded-full transition-colors border ${isNotificationOpen ? 'bg-white/10 border-white/10 text-white' : 'border-transparent hover:border-white/5'}`}
              >
                <Bell size={20} />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-[#0a0a0c]"></span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              <AnimatePresence>
                {isNotificationOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <h3 className="font-bold text-white">Notifications</h3>
                      <button 
                        onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                        className="text-[10px] uppercase tracking-widest font-bold text-indigo-400 hover:text-indigo-300"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                          <Bell size={24} className="mx-auto mb-2 opacity-20" />
                          <p className="text-sm font-medium">No new notifications</p>
                        </div>
                      ) : (
                        notifications.slice().reverse().map(notification => (
                          <div 
                            key={notification.id} 
                            className={`p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors cursor-pointer ${!notification.read ? 'bg-indigo-500/5' : ''}`}
                            onClick={() => setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n))}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">{notification.type}</span>
                              <span className="text-[10px] text-slate-500">{new Date(notification.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <h4 className={`text-sm font-bold ${!notification.read ? 'text-white' : 'text-slate-300'}`}>{notification.title}</h4>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{notification.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-white/10 text-indigo-300 flex items-center justify-center font-bold text-xs shadow-inner uppercase">
              {userInitials}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto h-full"
          >
            {renderPage()}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
