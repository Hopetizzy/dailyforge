import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Edit2,
  Calendar,
  AlertCircle,
  Clock,
  ListPlus
} from 'lucide-react';
import { motion } from 'motion/react';
import { Task, Priority } from '../types';
import { CATEGORIES, PRIORITIES, getCategoryColor } from '../constants';
import { parseBulkTasks } from '../utils/taskParser';

interface TasksProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  registerAction: () => void;
}

export default function Tasks({ tasks, setTasks, registerAction }: TasksProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<string | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [search, setSearch] = useState('');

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

  const deleteTask = (id: string) => {
    if (confirm('Delete this task?')) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchesFilter = filter === 'all' || t.category === filter;
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesPriority && matchesSearch;
  });

  const todayStr = new Date().toLocaleDateString();
  const activeTasks = filteredTasks.filter(t => !t.completed).sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const completedTasks = filteredTasks.filter(t => t.completed && t.completedAt && new Date(t.completedAt).toLocaleDateString() === todayStr).sort((a, b) => {
    if (!a.completedAt) return 1;
    if (!b.completedAt) return -1;
    return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-white">Tasks</h1>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center justify-center px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl transition-all active:scale-95 font-bold"
          >
            <ListPlus size={20} className="mr-2" />
            <span>Bulk Add</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 font-bold"
          >
            <Plus size={20} className="mr-2" />
            New Task
          </button>
        </div>
      </header>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search your forge..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder:text-slate-600 backdrop-blur-md"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide flex-1">
          <select 
             value={priorityFilter}
             onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
             className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all" className="bg-[#0c0c0e]">Priority: All</option>
            {PRIORITIES.map(p => <option key={p} value={p} className="bg-[#0c0c0e]">Priority: {p}</option>)}
          </select>
          <button 
            onClick={() => setFilter('all')}
            className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap border ${filter === 'all' ? 'bg-white/10 text-white border-white/20 shadow-lg' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
          >
            All
          </button>
          {Array.from(new Set([...CATEGORIES, ...tasks.map(t => t.category)])).map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all capitalize whitespace-nowrap border ${filter === cat ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {activeTasks.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 ml-2">
              <Clock size={16} />
              <span className="text-sm font-bold uppercase tracking-wider">In Progress</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {activeTasks.map(task => (
                <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={setEditingTask} />
              ))}
            </div>
          </section>
        )}

        {completedTasks.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 ml-2">
              <CheckCircle2 size={16} />
              <span className="text-sm font-bold uppercase tracking-wider">Completed</span>
            </div>
            <div className="grid grid-cols-1 gap-3 opacity-70">
              {completedTasks.map(task => (
                <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={setEditingTask} />
              ))}
            </div>
          </section>
        )}

        {filteredTasks.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4">
              <AlertCircle size={32} />
            </div>
            <p className="text-lg font-medium text-slate-500">No tasks found</p>
            <p className="text-sm">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(isAddModalOpen || editingTask) && (
        <TaskModal 
          taskToEdit={editingTask}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingTask(null);
          }} 
          onSave={(task, addAnother) => {
            if (editingTask) {
              setTasks(prev => prev.map(t => t.id === task.id ? task : t));
              setEditingTask(null);
            } else {
              setTasks(prev => [task, ...prev]);
              if (!addAnother) {
                setIsAddModalOpen(false);
              }
            }
          }} 
        />
      )}

      {/* Bulk Add Modal */}
      {isBulkModalOpen && (
        <BulkAddTaskModal 
          onClose={() => setIsBulkModalOpen(false)}
          onAdd={(newTasks) => {
            setTasks(prev => [...newTasks, ...prev]);
            setIsBulkModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  key?: React.Key;
}

function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps) {
  const priorityIcons = {
    low: <AlertCircle size={14} className="text-slate-500" />,
    medium: <AlertCircle size={14} className="text-amber-400" />,
    high: <AlertCircle size={14} className="text-rose-400" />,
  };

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/5 p-5 rounded-3xl hover:bg-white/10 transition-all flex items-start group relative overflow-hidden">
      <button 
        onClick={() => onToggle(task.id)}
        className={`mt-1 h-6 w-6 rounded-lg flex items-center justify-center transition-all shrink-0 border ${task.completed ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 border-white/10 hover:border-indigo-500/50'}`}
      >
        {task.completed && <CheckCircle2 size={16} />}
      </button>
      
      <div className="ml-4 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className={`font-bold transition-all truncate tracking-tight ${task.completed ? 'text-slate-500 line-through' : 'text-white text-lg'}`}>
            {task.title}
          </h4>
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(task)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
              <Edit2 size={16} />
            </button>
            <button onClick={() => onDelete(task.id)} className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-400 hover:text-rose-400 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        
        <p className="text-sm text-slate-400 mt-1 line-clamp-1 italic font-medium">
          {task.description || "No description provided"}
        </p>
        
        <div className="flex flex-wrap items-center gap-3 mt-4">
          {task.rolledOver && (
            <span className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter bg-red-500/20 text-red-400 flex items-center gap-1 border border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.2)]">
              <AlertCircle size={10} />
              Overdue
            </span>
          )}
          <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${getCategoryColor(task.category)}`}>
            {task.category}
          </span>
          <div className={`flex items-center space-x-1 text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md ${
              task.priority === 'high' ? 'text-rose-400 bg-rose-400/10' : 
              task.priority === 'medium' ? 'text-amber-400 bg-amber-400/10' : 
              'text-slate-400 bg-slate-400/10'
            }`}>
            {priorityIcons[task.priority]}
            <span>{task.priority} Priority</span>
          </div>
          {task.dueDate && (
            <div className="flex items-center space-x-1 text-[10px] font-bold text-slate-500 ml-auto uppercase tracking-widest">
              <Calendar size={12} />
              <span>{new Date(task.dueDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskModal({ onClose, onSave, taskToEdit }: { onClose: () => void, onSave: (task: Task, addAnother?: boolean) => void, taskToEdit: Task | null }) {
  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [desc, setDesc] = useState(taskToEdit?.description || '');
  const [cat, setCat] = useState<string>(taskToEdit?.category || 'general');
  const [prio, setPrio] = useState<Priority>(taskToEdit?.priority || 'medium');
  
  const existingDate = taskToEdit?.dueDate ? new Date(taskToEdit.dueDate) : new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  const initialDateStr = `${existingDate.getFullYear()}-${pad(existingDate.getMonth()+1)}-${pad(existingDate.getDate())}`;
  const initialTimeStr = `${pad(existingDate.getHours())}:${pad(existingDate.getMinutes())}`;
  
  const [date, setDate] = useState(initialDateStr);
  const [time, setTime] = useState(initialTimeStr);

  const handleSubmit = (e: React.FormEvent, addAnother = false) => {
    e.preventDefault();
    if (!title) return;
    
    // Combine date and time (using local timezone)
    const dateTimeString = `${date}T${time}:00`;
    const dueDate = new Date(dateTimeString).toISOString();
    
    const task: Task = {
      id: taskToEdit ? taskToEdit.id : Math.random().toString(36).substr(2, 9),
      title,
      description: desc,
      category: cat,
      priority: prio,
      dueDate,
      completed: taskToEdit ? taskToEdit.completed : false,
      createdAt: taskToEdit ? taskToEdit.createdAt : new Date().toISOString(),
      completedAt: taskToEdit?.completedAt
    };
    
    onSave(task, addAnother);
    if (addAnother) {
      setTitle('');
      setDesc('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0c0c0e] w-full max-w-lg rounded-3xl shadow-2xl relative z-10 overflow-hidden border border-white/10 max-h-[90vh] flex flex-col"
      >
        <div className="p-5 md:p-8 overflow-y-auto custom-scrollbar">
          <h2 className="text-2xl font-bold mb-6 text-white tracking-tight">{taskToEdit ? 'Edit Task' : 'Forge New Task'}</h2>
          <form className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Title</label>
              <input 
                autoFocus
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700 transition-all shadow-inner"
              />
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Description</label>
              <textarea 
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Add more details..."
                rows={2}
                className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-white placeholder:text-slate-700 transition-all shadow-inner"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Category</label>
                <input 
                  type="text"
                  value={cat}
                  onChange={(e) => setCat(e.target.value)}
                  list="categories-list"
                  placeholder="e.g. coding"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                />
                <datalist id="categories-list">
                  {CATEGORIES.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Priority</label>
                <select 
                  value={prio}
                  onChange={(e) => setPrio(e.target.value as Priority)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none capitalize text-white"
                >
                  {PRIORITIES.map(p => <option key={p} value={p} className="bg-[#0c0c0e]">{p}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Schedule Date</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Time</label>
                <input 
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-slate-400 border border-white/5 rounded-2xl font-bold transition-all text-sm"
              >
                Cancel
              </button>
              {!taskToEdit && (
                <button 
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  className="flex-[1.5] py-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-2xl font-bold transition-all text-sm whitespace-nowrap"
                >
                  Save & Add Another
                </button>
              )}
              <button 
                type="button"
                onClick={(e) => handleSubmit(e, false)}
                className="flex-[1.5] py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 text-sm"
              >
                {taskToEdit ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

function BulkAddTaskModal({ onClose, onAdd }: { onClose: () => void, onAdd: (tasks: Task[]) => void }) {
  const [input, setInput] = useState('');
  const parsedTasks = parseBulkTasks(input);

  const handleSubmit = () => {
    if (parsedTasks.length > 0) {
      onAdd(parsedTasks);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0c0c0e] w-full max-w-5xl rounded-3xl shadow-2xl relative z-10 overflow-hidden border border-white/10 flex flex-col md:flex-row h-[90vh] md:h-[70vh] m-2 md:m-0"
      >
        <div className="flex-1 p-5 md:p-8 border-b md:border-b-0 md:border-r border-white/10 flex flex-col h-[55%] md:h-full">
          <h2 className="text-xl md:text-2xl font-bold mb-2 text-white tracking-tight">Bulk Add Tasks</h2>
          <p className="text-[10px] md:text-xs text-slate-400 mb-4 md:mb-6 leading-relaxed">
            Format: <code className="text-indigo-400 bg-indigo-500/10 px-1 py-0.5 rounded">Title :: description ##priority @@category &&YYYY-MM-DD ^^HH:MM</code><br/>
            <span className="text-slate-500">Only Title is required. Separate tasks with a new line.</span>
          </p>
          
          <div className="flex-1 min-h-0 relative">
            <textarea 
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Build streak system :: Handle daily reset ##high @@coding &&2026-05-15 ^^14:00&#10;Read React docs @@learning"
              className="w-full h-full p-5 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-white placeholder:text-slate-700 transition-all shadow-inner font-mono text-sm leading-relaxed whitespace-pre"
            />
          </div>

          <div className="flex gap-2 md:gap-3 pt-4 md:pt-6 mt-auto">
            <button 
              onClick={onClose}
              className="px-4 md:px-6 py-3 md:py-4 bg-white/5 hover:bg-white/10 text-slate-400 border border-white/5 rounded-2xl font-bold transition-all text-xs md:text-sm"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              disabled={parsedTasks.length === 0}
              className="flex-1 py-3 md:py-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/20 disabled:text-indigo-300/50 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 text-xs md:text-sm"
            >
              Save {parsedTasks.length > 0 ? parsedTasks.length : ''} Tasks
            </button>
          </div>
        </div>

        <div className="flex-1 bg-white/[0.02] p-5 md:p-8 overflow-y-auto custom-scrollbar h-[45%] md:h-full">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center justify-between">
            Live Preview
            {parsedTasks.length > 0 && (
              <span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-md text-xs">{parsedTasks.length} Parsed</span>
            )}
          </h3>
          
          {parsedTasks.length === 0 ? (
             <div className="text-center text-slate-500 mt-20 flex flex-col items-center">
               <ListPlus size={48} className="mb-4 opacity-20" />
               <p className="text-sm font-medium">Start typing to preview tasks</p>
             </div>
          ) : (
            <div className="space-y-3">
              {parsedTasks.map(task => (
                <div key={task.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <h4 className="font-bold text-white truncate text-sm mb-1">{task.title}</h4>
                  {task.description && <p className="text-xs text-slate-400 mb-3 line-clamp-1 italic">{task.description}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${getCategoryColor(task.category)}`}>
                      {task.category}
                    </span>
                    <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter flex items-center gap-1 ${task.priority === 'high' ? 'bg-rose-400/20 text-rose-400' : task.priority === 'medium' ? 'bg-amber-400/20 text-amber-400' : 'bg-slate-400/20 text-slate-400'}`}>
                      <AlertCircle size={8} />
                      {task.priority} priority
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 ml-auto uppercase tracking-widest flex items-center">
                      <Calendar size={10} className="mr-1" />
                      {new Date(task.dueDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
