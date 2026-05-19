import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Mic, 
  FileText,
  ChevronRight,
  Flame
} from 'lucide-react';
import { Task, Note, VoiceNote, Goal, Streak, Priority } from '../types';
import { getCategoryColor, PRIORITIES } from '../constants';

interface DashboardProps {
  userName: string;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  notes: Note[];
  voiceNotes: VoiceNote[];
  goals: Goal[];
  streak: Streak;
  onNavigate: (page: any) => void;
  registerAction: () => void;
}

export default function Dashboard({ userName, tasks, setTasks, notes, voiceNotes, goals, streak, onNavigate, registerAction }: DashboardProps) {
  const [priorityFilter, setPriorityFilter] = React.useState<Priority | 'all'>('all');

  const toggleTask = (id: string) => {
    let wasCompleted = false;
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        if (!t.completed) wasCompleted = true;
        return { 
          ...t, 
          completed: !t.completed, 
          completedAt: !t.completed ? new Date().toISOString() : undefined 
        };
      }
      return t;
    }));
    if (wasCompleted) registerAction();
  };

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  const todayStr = new Date().toLocaleDateString();

  // Hide completed tasks from yesterday
  const visibleTasks = tasks.filter(t => {
    if (!t.completed) return true;
    if (t.completedAt) {
      return new Date(t.completedAt).toLocaleDateString() === todayStr;
    }
    return false;
  });

  const completedTasks = visibleTasks.filter(t => t.completed).length;
  const completionRate = visibleTasks.length > 0 ? Math.round((completedTasks / visibleTasks.length) * 100) : 0;
  const activeStreak = streak.currentStreak;

  const recentTasks = [...visibleTasks]
    .filter(t => priorityFilter === 'all' || t.priority === priorityFilter)
    .sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    })
    .slice(0, 4);

  const recentNotes = [...notes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 2);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">{today}</p>
          <h1 className="text-4xl font-bold tracking-tight mt-1 text-white">
            Welcome back, {userName.split(' ')[0] || 'User'}
          </h1>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => onNavigate('tasks')}
            className="flex items-center px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 font-semibold"
          >
            <Plus size={18} className="mr-2" />
            New Task
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Flame className="text-orange-400" />} 
          label="Current Streak" 
          value={`${activeStreak} Days`} 
          subValue="Keep it up!" 
          color="orange"
        />
        <StatCard 
          icon={<TrendingUp className="text-indigo-400" />} 
          label="Completion Rate" 
          value={`${completionRate}%`} 
          subValue={`${completedTasks} of ${visibleTasks.length} tasks`}
          color="indigo"
        />
        <StatCard 
          icon={<CheckCircle2 className="text-emerald-400" />} 
          label="Tasks Done" 
          value={completedTasks.toString()} 
          subValue="Total this week"
          color="emerald"
        />
        <StatCard 
          icon={<Clock className="text-purple-400" />} 
          label="Active Goals" 
          value={goals.filter(g => !g.completed).length.toString()} 
          subValue="Across 2 types"
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Tasks */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-bold text-white">Today's Tasks</h3>
              <select 
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
                className="bg-white/5 border border-white/10 text-slate-400 text-[10px] uppercase font-bold tracking-widest rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="all" className="bg-[#0c0c0e]">All Priorities</option>
                {PRIORITIES.map(p => <option key={p} value={p} className="bg-[#0c0c0e]">{p}</option>)}
              </select>
            </div>
            <button onClick={() => onNavigate('tasks')} className="text-indigo-400 text-xs font-bold uppercase tracking-widest hover:underline flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/5 p-2 overflow-hidden">
            {recentTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <CheckCircle2 size={40} className="mx-auto mb-3 opacity-20" />
                <p className="font-medium">No tasks for today.</p>
                <p className="text-xs mt-1">Enjoy your free time or add a new task!</p>
              </div>
            ) : (
              recentTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="flex items-center p-4 hover:bg-white/5 transition-all group rounded-2xl mb-1 last:mb-0"
                >
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`w-10 h-10 rounded-xl ${task.completed ? 'bg-emerald-500 text-white' : 'bg-white/5 border border-white/10 text-slate-500 hover:border-indigo-500/50'} flex items-center justify-center mr-4 shrink-0 transition-all border border-white/5 shadow-inner`}
                  >
                    {task.completed ? <CheckCircle2 size={18} /> : <div className="w-5 h-5 rounded-md border-2 border-slate-600" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-bold truncate ${task.completed ? 'text-slate-500 line-through' : 'text-white'}`}>
                      {task.title}
                    </h4>
                    <div className="flex items-center mt-1 gap-2">
                      {task.rolledOver && (
                        <span className="text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter bg-red-500/20 text-red-400 border border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.2)]">
                          Overdue
                        </span>
                      )}
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${getCategoryColor(task.category)}`}>
                        {task.category}
                      </span>
                      <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md ${
                          task.priority === 'high' ? 'text-rose-400 bg-rose-400/10' : 
                          task.priority === 'medium' ? 'text-amber-400 bg-amber-400/10' : 
                          'text-slate-400 bg-slate-400/10'
                        }`}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span className="text-[9px] font-bold text-slate-500 flex items-center ml-auto">
                          <Clock size={10} className="mr-1" />
                          {new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-600 opacity-0 group-hover:opacity-100 transition-all mr-2" />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quick Actions & Notes */}
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white px-2">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <QuickActionBtn 
                onClick={() => onNavigate('notes')} 
                icon={<FileText size={20} />} 
                label="New Note" 
                color="indigo"
              />
              <QuickActionBtn 
                onClick={() => onNavigate('voice')} 
                icon={<Mic size={20} />} 
                label="Voice Memo" 
                color="rose"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white px-2">Recent Notes</h3>
            <div className="space-y-4">
              {recentNotes.length === 0 ? (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-3xl text-center text-slate-500">
                   <FileText size={32} className="mx-auto mb-2 opacity-20" />
                   <p className="text-sm font-medium">No notes yet</p>
                </div>
              ) : (
                recentNotes.map((note) => (
                  <div 
                    key={note.id} 
                    onClick={() => onNavigate('notes')}
                    className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 rounded-3xl hover:bg-white/10 transition-all cursor-pointer group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-3 text-slate-600 group-hover:text-indigo-400 transition-colors">
                      <FileText size={16} />
                    </div>
                    <h4 className="font-bold text-white group-hover:text-indigo-300 transition-colors">{note.title}</h4>
                    <p className="text-sm text-slate-400 mt-2 line-clamp-2 italic leading-relaxed">
                      "{note.content}"
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {note.tags.map(tag => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 bg-white/5 border border-white/5 rounded-md font-bold uppercase tracking-wider text-slate-500">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Daily Reflection Prompt */}
          <section className="space-y-4 pt-4">
            <div className="bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-6 rounded-[2rem] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity text-indigo-400">
                <Mic size={48} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 relative z-10">End of Day Reflection</h3>
              <p className="text-sm text-indigo-200/70 mb-4 relative z-10 leading-relaxed">
                Take a moment to reflect on your day. What did you complete? What distracted you?
              </p>
              <button 
                onClick={() => onNavigate('notes')}
                className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold relative z-10 text-sm"
              >
                Write Reflection
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, color }: { icon: any, label: string, value: string, subValue: string, color: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-[2rem] relative overflow-hidden group hover:bg-white/10 transition-all">
      <div className="relative z-10">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
           <h4 className="text-4xl font-bold text-white">{value.split(' ')[0]}</h4>
           <span className={`text-sm font-bold uppercase tracking-widest ${
             color === 'orange' ? 'text-orange-400' : 
             color === 'indigo' ? 'text-indigo-400' : 
             color === 'emerald' ? 'text-emerald-400' : 'text-purple-400'
           }`}>
             {value.split(' ')[1] || (label === 'Completion Rate' ? '%' : '')}
           </span>
        </div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-2">{subValue}</p>
      </div>
      <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
        {React.cloneElement(icon as React.ReactElement, { size: 40 })}
      </div>
    </div>
  );
}

function QuickActionBtn({ icon, label, onClick, color }: { icon: any, label: string, onClick: () => void, color: string }) {
  const colorClasses: any = {
    indigo: 'text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/20',
    rose: 'text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20',
  };

  return (
    <button 
      onClick={onClick}
      className={`p-6 rounded-[2rem] flex flex-col items-center justify-center gap-3 transition-all hover:scale-105 active:scale-95 border backdrop-blur-md ${colorClasses[color]}`}
    >
      <div className="p-3 rounded-2xl bg-white/5 shadow-inner">
        {icon}
      </div>
      <span className="text-xs font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}
