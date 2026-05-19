import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Tag as TagIcon, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  Smile, 
  Clock, 
  LayoutGrid, 
  List,
  FileText,
  CheckCircle2,
  Target as TargetIcon
} from 'lucide-react';
import { Note, Mood, Task, Goal } from '../types';
import { MOODS } from '../constants';

interface NotesProps {
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  tasks: Task[];
  goals: Goal[];
  registerAction: () => void;
}

export default function Notes({ notes, setNotes, tasks, goals, registerAction }: NotesProps) {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const deleteNote = (id: string) => {
    if (confirm('Are you sure you want to delete this note?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const onSaveNote = (note: Note) => {
    if (noteToEdit) {
      setNotes(prev => prev.map(n => n.id === noteToEdit.id ? note : n));
    } else {
      setNotes(prev => [note, ...prev]);
      registerAction();
    }
    setIsModalOpen(false);
    setNoteToEdit(null);
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-white">Notes</h1>
        <button 
          onClick={() => {
            setNoteToEdit(null);
            setIsModalOpen(true);
          }}
          className="flex items-center px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 font-bold"
        >
          <Plus size={20} className="mr-2" />
          New Note
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search notes, tags, content..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder:text-slate-700 backdrop-blur-md shadow-inner"
          />
        </div>
        <div className="flex bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-1 shadow-inner">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <LayoutGrid size={20} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
        {filteredNotes.map(note => (
          <NoteCard 
            key={note.id} 
            note={note} 
            displayMode={viewMode}
            onDelete={deleteNote} 
            onEdit={(n) => {
              setNoteToEdit(n);
              setIsModalOpen(true);
            }}
            tasks={tasks}
            goals={goals}
          />
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4 text-slate-400">
            <FileText size={32} />
          </div>
          <p className="text-lg font-medium text-slate-500">No notes found</p>
          <button 
            onClick={() => setSearch('')} 
            className="text-blue-600 dark:text-blue-400 text-sm font-semibold mt-2 hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      {isModalOpen && (
        <NoteModal 
          onClose={() => {
            setIsModalOpen(false);
            setNoteToEdit(null);
          }}
          onSave={onSaveNote}
          tasks={tasks}
          goals={goals}
          initialNote={noteToEdit || undefined}
        />
      )}
    </div>
  );
}

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
  onEdit: (note: Note) => void;
  displayMode: 'grid' | 'list';
  tasks: Task[];
  goals: Goal[];
  key?: React.Key;
}

function NoteCard({ note, onDelete, onEdit, displayMode, tasks, goals }: NoteCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const moodInfo = MOODS.find(m => m.value === note.mood);
  const linkedTask = tasks.find(t => t.id === note.linkedTaskId);
  const linkedGoal = goals.find(g => g.id === note.linkedGoalId);
  
  return (
    <div className={`bg-white/5 backdrop-blur-lg border border-white/5 p-6 rounded-[2rem] group hover:bg-white/10 transition-all relative overflow-hidden ${displayMode === 'list' ? 'flex items-center gap-6' : `flex flex-col ${isExpanded ? 'min-h-[280px]' : 'h-[280px]'}`}`}>
      <div className="flex-1 min-w-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {moodInfo && (
              <span className="text-2xl drop-shadow-lg" title={`Mood: ${moodInfo.label}`}>{moodInfo.icon}</span>
            )}
            <h4 className="text-xl font-bold text-white truncate tracking-tight group-hover:text-indigo-300 transition-colors">
              {note.title}
            </h4>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
            <button onClick={() => onEdit(note)} className="p-2 hover:bg-white/10 rounded-xl text-slate-500 hover:text-white transition-colors">
              <Edit2 size={16} />
            </button>
            <button onClick={() => onDelete(note.id)} className="p-2 hover:bg-rose-500/10 rounded-xl text-slate-500 hover:text-rose-400 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        
        <div className="relative z-10">
          <p className={`text-slate-400 leading-relaxed overflow-hidden font-medium italic select-text cursor-text ${!isExpanded ? (displayMode === 'grid' ? 'line-clamp-4' : 'line-clamp-1') : ''}`}>
            "{note.content}"
          </p>
          {note.content.length > 150 && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 mt-2 focus:outline-none"
            >
              {isExpanded ? 'Show Less' : 'Show More'}
            </button>
          )}
        </div>

        {(linkedTask || linkedGoal) && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5 opacity-80">
            {linkedTask && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/10 rounded-md text-[9px] font-black uppercase tracking-widest text-indigo-400">
                <CheckCircle2 size={10} />
                {linkedTask.title}
              </div>
            )}
            {linkedGoal && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-purple-500/10 border border-purple-500/10 rounded-md text-[9px] font-black uppercase tracking-widest text-purple-400">
                <TargetIcon size={10} />
                {linkedGoal.title}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`mt-auto pt-4 flex flex-wrap items-center gap-2 z-10 ${displayMode === 'list' ? 'ml-auto shrink-0 w-64 justify-end' : ''}`}>
        <div className="flex flex-wrap gap-1">
          {note.tags.map(tag => (
            <span key={tag} className="text-[9px] px-2 py-0.5 bg-white/5 border border-white/5 rounded-md font-black uppercase tracking-tighter text-slate-500 flex items-center gap-1">
              <TagIcon size={10} />
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1 ml-auto text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] pt-1">
          <Clock size={10} />
          {new Date(note.createdAt).toLocaleDateString()}
        </div>
      </div>
      
      {/* Decorative gradient corner */}
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>
    </div>
  );
}

function NoteModal({ onClose, onSave, tasks, goals, initialNote }: { onClose: () => void, onSave: (note: Note) => void, tasks: Task[], goals: Goal[], initialNote?: Note }) {
  const [title, setTitle] = useState(initialNote?.title || '');
  const [content, setContent] = useState(initialNote?.content || '');
  const [tagsInput, setTagsInput] = useState(initialNote?.tags.join(', ') || '');
  const [mood, setMood] = useState<Mood | undefined>(initialNote?.mood);
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(initialNote?.linkedTaskId);
  const [selectedGoalId, setSelectedGoalId] = useState<string | undefined>(initialNote?.linkedGoalId);
  const [isReflection, setIsReflection] = useState<boolean>(initialNote?.type === 'reflection' || false);
  const [reflectionData, setReflectionData] = useState(initialNote?.reflectionData || {
    completed: '',
    distractions: '',
    learned: '',
    feeling: ''
  });

  const loadReflectionTemplate = () => {
    setIsReflection(true);
    setTitle(`Daily Reflection - ${new Date().toLocaleDateString()}`);
    setTagsInput('reflection, daily');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    
    const noteData: Note = {
      id: initialNote?.id || Math.random().toString(36).substr(2, 9),
      title,
      content,
      tags: tagsInput.split(',').map(t => t.trim()).filter(t => t !== ''),
      mood,
      createdAt: initialNote?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      linkedTaskId: selectedTaskId,
      linkedGoalId: selectedGoalId,
      type: isReflection ? 'reflection' : 'standard',
      reflectionData: isReflection ? reflectionData : undefined
    };
    onSave(noteData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-[#0c0c0e]/95 backdrop-blur-2xl w-full max-w-3xl rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] border border-white/10">
        <div className="p-8 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white tracking-tight">{initialNote ? 'Refine Note' : 'Forge New Note'}</h2>
            {!initialNote && !isReflection && (
              <button 
                type="button" 
                onClick={loadReflectionTemplate}
                className="px-4 py-2 bg-indigo-500/20 text-indigo-300 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-500/30 transition-colors"
              >
                Use Reflection Template
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Title</label>
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Note title..."
                  className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700 transition-all shadow-inner text-lg font-bold"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="md:w-64">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Today's Vibe</label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setMood(m.value === mood ? undefined : m.value)}
                      className={`text-2xl p-3 rounded-2xl border transition-all ${mood === m.value ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 border-white/5 grayscale opacity-50'}`}
                      title={m.label}
                    >
                      {m.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {isReflection ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">What did you complete today?</label>
                  <textarea rows={2} className="w-full px-6 py-4 bg-white/5 border border-indigo-500/20 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700" value={reflectionData.completed} onChange={(e) => setReflectionData({...reflectionData, completed: e.target.value})} placeholder="I finished the landing page..." />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-2">What distracted you?</label>
                  <textarea rows={2} className="w-full px-6 py-4 bg-white/5 border border-rose-500/20 rounded-2xl focus:ring-2 focus:ring-rose-500 outline-none text-white placeholder:text-slate-700" value={reflectionData.distractions} onChange={(e) => setReflectionData({...reflectionData, distractions: e.target.value})} placeholder="Scrolling twitter for 2 hours..." />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">What did you learn?</label>
                  <textarea rows={2} className="w-full px-6 py-4 bg-white/5 border border-emerald-500/20 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-white placeholder:text-slate-700" value={reflectionData.learned} onChange={(e) => setReflectionData({...reflectionData, learned: e.target.value})} placeholder="That React hooks are amazing..." />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-amber-400 uppercase tracking-[0.2em] mb-2">How do you feel today?</label>
                  <textarea rows={2} className="w-full px-6 py-4 bg-white/5 border border-amber-500/20 rounded-2xl focus:ring-2 focus:ring-amber-500 outline-none text-white placeholder:text-slate-700" value={reflectionData.feeling} onChange={(e) => setReflectionData({...reflectionData, feeling: e.target.value})} placeholder="Tired but satisfied..." />
                </div>
                <div className="hidden">
                  <textarea value={content} onChange={(e) => setContent(e.target.value)} />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Thoughts</label>
                <textarea 
                  rows={8}
                  placeholder="Start typing your thoughts..."
                  className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-3xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none leading-relaxed text-white placeholder:text-slate-700 italic font-medium shadow-inner"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Tags (comma separated)</label>
              <div className="relative">
                <TagIcon size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  type="text" 
                  placeholder="e.g. project, ideas, personal"
                  className="w-full pl-14 pr-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700 font-bold"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Link to Task</label>
                <select 
                  className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold"
                  value={selectedTaskId || ''}
                  onChange={(e) => setSelectedTaskId(e.target.value || undefined)}
                >
                  <option value="" className="bg-[#0a0a0c]">No Task Linked</option>
                  {tasks.map(t => (
                    <option key={t.id} value={t.id} className="bg-[#0a0a0c]">{t.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Link to Goal</label>
                <select 
                  className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold"
                  value={selectedGoalId || ''}
                  onChange={(e) => setSelectedGoalId(e.target.value || undefined)}
                >
                  <option value="" className="bg-[#0a0a0c]">No Goal Linked</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id} className="bg-[#0a0a0c]">{g.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-4 pt-4 sticky bottom-0 bg-transparent">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 py-5 bg-white/5 hover:bg-white/10 text-slate-500 border border-white/5 rounded-2xl font-bold transition-all"
              >
                Discard
              </button>
              <button 
                type="submit"
                className="flex-[2] py-5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
              >
                {initialNote ? 'Update Note' : 'Forge Note'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
