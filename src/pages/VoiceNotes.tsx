import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  Play, 
  Pause, 
  Trash2, 
  Search, 
  Tag as TagIcon, 
  Clock, 
  Calendar,
  Volume2,
  MoreVertical,
  Activity,
  X,
  Plus,
  CheckCircle2,
  Target as TargetIcon,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceNote, Task, Goal } from '../types';
import { saveAudioBlob, getAudioBlob, deleteAudioBlob } from '../services/db';

interface VoiceNotesProps {
  voiceNotes: VoiceNote[];
  setVoiceNotes: React.Dispatch<React.SetStateAction<VoiceNote[]>>;
  tasks: Task[];
  goals: Goal[];
  registerAction: () => void;
}

export default function VoiceNotes({ voiceNotes, setVoiceNotes, tasks, goals, registerAction }: VoiceNotesProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [search, setSearch] = useState('');
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<VoiceNote | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access denied or not available", err);
      alert("Microphone access denied or not available. Cannot record audio.");
    }
  };

  const pauseRecording = () => {
    setIsPaused(true);
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
  };

  const resumeRecording = () => {
    setIsPaused(false);
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (mediaRecorderRef.current) {
      const time = recordingTime; // capture time before reset
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const id = Math.random().toString(36).substr(2, 9);
        await saveAudioBlob(id, audioBlob);
        
        const newNote: VoiceNote = {
          id,
          title: `Unnamed Forge Recording #${voiceNotes.length + 1}`,
          tags: ['recorded'],
          duration: time,
          audioUrl: id,
          createdAt: new Date().toISOString(),
        };
        
        setVoiceNotes(prev => [newNote, ...prev]);
        setNoteToEdit(newNote);
        setIsSaveModalOpen(true);
        registerAction();
      };
      
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
  };

  const onSaveNote = (data: { title: string; tags: string[]; linkedTaskId?: string; linkedGoalId?: string }) => {
    if (!noteToEdit) return;

    setVoiceNotes(prev => prev.map(n => n.id === noteToEdit.id ? {
      ...n,
      title: data.title || n.title,
      tags: data.tags.length > 0 ? data.tags : n.tags,
      linkedTaskId: data.linkedTaskId,
      linkedGoalId: data.linkedGoalId
    } : n));

    setIsSaveModalOpen(false);
    setNoteToEdit(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredNotes = voiceNotes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* Recording Section */}
      <section className="bg-white/5 backdrop-blur-2xl border border-white/10 p-12 rounded-[4rem] shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
        
        <div className="w-28 h-28 mb-8 relative">
          <div className={`absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20 transition-all duration-1000 ${(isRecording && !isPaused) ? 'animate-pulse scale-150' : 'scale-0'}`} />
          {!isRecording ? (
            <button 
              onClick={startRecording}
              className="w-full h-full rounded-full flex items-center justify-center transition-all z-10 relative shadow-2xl border bg-indigo-500 border-indigo-400 text-white hover:bg-indigo-600 shadow-indigo-500/20"
            >
              <Mic size={36} />
            </button>
          ) : (
            <div className="flex items-center gap-4 z-10 relative">
              <button 
                onClick={isPaused ? resumeRecording : pauseRecording}
                className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all border shadow-xl ${isPaused ? 'bg-indigo-500 border-indigo-400 text-white animate-bounce' : 'bg-white/10 border-white/10 text-white'}`}
              >
                {isPaused ? <Play size={24} fill="white" /> : <Pause size={24} fill="white" />}
              </button>
              <button 
                onClick={stopRecording}
                className="w-20 h-20 rounded-full flex items-center justify-center transition-all border bg-rose-500 border-rose-400 text-white shadow-2xl shadow-rose-500/40"
              >
                <Square size={28} fill="white" />
              </button>
            </div>
          )}
        </div>
        
        <h2 className="text-4xl font-black mb-2 text-white tracking-tighter">
          {isRecording ? formatTime(recordingTime) : 'Vocalize Thoughts'}
        </h2>
        <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">
          {isRecording ? 'Capturing essence...' : 'Forge a voice memo instantly'}
        </p>

        {isRecording && (
          <div className="mt-10 flex gap-1.5 h-12 items-center">
             {[...Array(16)].map((_, i) => (
                <motion.div 
                  key={i}
                  animate={{ height: [15, Math.random() * 40 + 15, 15] }}
                  transition={{ repeat: Infinity, duration: 0.4 + Math.random() * 0.4 }}
                  className="w-1.5 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full shadow-lg shadow-indigo-500/20"
                />
             ))}
          </div>
        )}
      </section>

      {/* List Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <h3 className="text-2xl font-bold text-white tracking-tight">Audio Archives</h3>
          <div className="relative w-64">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search recordings..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-white placeholder:text-slate-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredNotes.map(vn => (
            <VoiceNoteItem 
              key={vn.id} 
              vn={vn} 
              formatTime={formatTime} 
              onDelete={async (id) => {
                await deleteAudioBlob(vn.audioUrl);
                setVoiceNotes(prev => prev.filter(n => n.id !== id));
              }} 
              onEdit={(note) => {
                setNoteToEdit(note);
                setIsSaveModalOpen(true);
              }}
              tasks={tasks}
              goals={goals}
            />
          ))}
        </div>

        {filteredNotes.length === 0 && (
          <div className="py-12 flex flex-col items-center text-slate-400">
            <Volume2 size={48} className="opacity-20 mb-4" />
            <p>No voice notes found</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isSaveModalOpen && (
          <SaveRecordingModal 
            onClose={() => {
              setIsSaveModalOpen(false);
              setNoteToEdit(null);
            }} 
            onSave={onSaveNote}
            tasks={tasks}
            goals={goals}
            initialNote={noteToEdit || undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface SaveRecordingModalProps {
  onClose: () => void;
  onSave: (data: { title: string; tags: string[]; linkedTaskId?: string; linkedGoalId?: string }) => void;
  tasks: Task[];
  goals: Goal[];
  initialNote?: VoiceNote;
}

function SaveRecordingModal({ onClose, onSave, tasks, goals, initialNote }: SaveRecordingModalProps) {
  const [title, setTitle] = useState(initialNote?.title || '');
  const [tagsInput, setTagsInput] = useState(initialNote?.tags.join(', ') || '');
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(initialNote?.linkedTaskId);
  const [selectedGoalId, setSelectedGoalId] = useState<string | undefined>(initialNote?.linkedGoalId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t !== '');
    onSave({ title, tags, linkedTaskId: selectedTaskId, linkedGoalId: selectedGoalId });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-[#0c0c0e]/95 backdrop-blur-2xl w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] border border-white/10">
        <div className="p-8 overflow-y-auto custom-scrollbar">
          <h2 className="text-3xl font-bold mb-8 text-white tracking-tight">
            {initialNote && !initialNote.title.startsWith('Unnamed') ? 'Edit Recording' : 'Refine Recording'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Recording Title</label>
              <input 
                type="text" 
                autoFocus
                placeholder="e.g. Brainstorming session"
                className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700 transition-all shadow-inner text-lg font-bold"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Tags (comma separated)</label>
              <div className="relative">
                <TagIcon size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  type="text" 
                  placeholder="e.g. creative, ideas, feedback"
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
                  <option value="" className="bg-[#0c0c0e]">No Task Linked</option>
                  {tasks.map(t => (
                    <option key={t.id} value={t.id} className="bg-[#0c0c0e]">{t.title}</option>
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
                  <option value="" className="bg-[#0c0c0e]">No Goal Linked</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id} className="bg-[#0c0c0e]">{g.title}</option>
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
                Save Audio Note
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface VoiceNoteItemProps {
  vn: VoiceNote;
  formatTime: (s: number) => string;
  onDelete: (id: string) => void;
  onEdit: (vn: VoiceNote) => void;
  tasks: Task[];
  goals: Goal[];
  key?: string;
}

function VoiceNoteItem({ vn, formatTime, onDelete, onEdit, tasks, goals }: VoiceNoteItemProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }
    };
  }, []);

  const togglePlay = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      if (!audioRef.current) {
        const blob = await getAudioBlob(vn.audioUrl);
        if (blob) {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.onended = () => setIsPlaying(false);
          audioRef.current = audio;
          audio.play();
          setIsPlaying(true);
        } else {
          // Fallback if not recorded in browser (like mock data)
          alert("Audio file not found in local storage.");
        }
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const linkedTask = tasks.find(t => t.id === vn.linkedTaskId);
  const linkedGoal = goals.find(g => g.id === vn.linkedGoalId);

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/5 p-4 rounded-3xl flex flex-col gap-3 hover:bg-white/10 transition-all group relative overflow-hidden">
      <div className="flex items-center gap-5">
        <button 
          onClick={togglePlay}
          className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all border shrink-0 ${isPlaying ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 border-white/10 text-indigo-400 hover:bg-white/10'}`}
        >
          {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} className="ml-1" fill="currentColor" />}
        </button>

        <div className="flex-1 min-w-0 z-10">
          <h4 className="font-bold text-white text-lg truncate group-hover:text-indigo-300 transition-colors tracking-tight">{vn.title}</h4>
          <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[10px] text-slate-500 font-black uppercase tracking-widest">
            <span className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-md border border-white/5"><Clock size={12} className="text-indigo-400" /> {formatTime(vn.duration)}</span>
            <span className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-md border border-white/5"><Calendar size={12} className="text-purple-400" /> {new Date(vn.createdAt).toLocaleDateString()}</span>
            <div className="flex gap-1">
              {vn.tags.map(t => (
                <span key={t} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/10 rounded text-indigo-300">#{t}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0 z-10">
          <button 
            onClick={() => onEdit(vn)}
            className="p-2.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all"
          >
            <Edit2 size={18} />
          </button>
          <button className="p-2.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all">
            <MoreVertical size={18} />
          </button>
          <button onClick={() => onDelete(vn.id)} className="p-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {(linkedTask || linkedGoal) && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5 relative z-10">
          {linkedTask && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-400">
              <CheckCircle2 size={12} />
              Linked: {linkedTask.title}
            </div>
          )}
          {linkedGoal && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-purple-400">
              <TargetIcon size={12} />
              Goal: {linkedGoal.title}
            </div>
          )}
        </div>
      )}
      
      {/* Waveform visual mimic */}
      <div className="absolute right-0 bottom-0 top-0 w-32 flex items-center gap-1 opacity-5 pointer-events-none pr-8">
        {[2, 4, 3, 6, 2, 5, 3].map((h, i) => (
          <div key={i} className="w-1 bg-white rounded-full transition-all" style={{ height: `${h * 4}px` }} />
        ))}
      </div>
    </div>
  );
}
