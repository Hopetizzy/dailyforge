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
  Edit2,
  FastForward,
  Rewind,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceNote, Task, Goal } from '../types';
import { saveAudioBlob, getAudioBlob, deleteAudioBlob, saveTempChunk, getTempChunks, clearTempChunks } from '../services/db';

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
  const [audioData, setAudioData] = useState<number[]>(new Array(16).fill(15));
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationRef = useRef<number | null>(null);

  const updateVisualizer = () => {
    if (!analyserRef.current) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    const step = Math.floor(dataArray.length / 16) || 1;
    const newAudioData = [];
    for (let i = 0; i < 16; i++) {
      const value = dataArray[i * step] || 0;
      newAudioData.push(15 + (value / 255) * 40);
    }
    setAudioData(newAudioData);
    animationRef.current = requestAnimationFrame(updateVisualizer);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isRecording) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isRecording]);

  useEffect(() => {
    // Check for orphaned temporary chunks on load
    const recoverUnsavedRecording = async () => {
      try {
        const chunks = await getTempChunks();
        if (chunks.length > 0) {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          const id = Math.random().toString(36).substr(2, 9);
          await saveAudioBlob(id, audioBlob);
          await clearTempChunks();
          
          const recoveredNote: VoiceNote = {
            id,
            title: `Recovered Recording #${voiceNotes.length + 1}`,
            tags: ['recovered', 'recorded'],
            duration: chunks.length, // approx 1 chunk = 1 second
            audioUrl: id,
            createdAt: new Date().toISOString(),
          };
          
          setVoiceNotes(prev => [recoveredNote, ...prev]);
          setNoteToEdit(recoveredNote);
          setIsSaveModalOpen(true);
        }
      } catch (err) {
        console.error("Failed to recover recording:", err);
      }
    };
    recoverUnsavedRecording();
  }, [voiceNotes.length, setVoiceNotes]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      
      const options = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 128000 };
      const mimeType = MediaRecorder.isTypeSupported(options.mimeType) ? options.mimeType : '';
      mediaRecorderRef.current = new MediaRecorder(stream, mimeType ? options : undefined);
      
      audioChunksRef.current = [];

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        const analyser = audioCtx.createAnalyser();
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 64; 
        
        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;
        updateVisualizer();
      }

      mediaRecorderRef.current.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          try {
            await saveTempChunk(event.data);
          } catch (err) {
            console.error("Failed to save temporary chunk", err);
          }
        }
      };

      await clearTempChunks();
      mediaRecorderRef.current.start(1000);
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
    if (audioContextRef.current && audioContextRef.current.state === 'running') {
      audioContextRef.current.suspend();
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
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (mediaRecorderRef.current) {
      const time = recordingTime; // capture time before reset
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const id = Math.random().toString(36).substr(2, 9);
        await saveAudioBlob(id, audioBlob);
        await clearTempChunks();
        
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
             {audioData.map((h, i) => (
                <div 
                  key={i}
                  style={{ height: `${h}px` }}
                  className="w-1.5 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full shadow-lg shadow-indigo-500/20 transition-all duration-75"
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
              setSearch={setSearch}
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
  setSearch: (s: string) => void;
  tasks: Task[];
  goals: Goal[];
  key?: string;
}

function VoiceNoteItem({ vn, formatTime, onDelete, onEdit, setSearch, tasks, goals }: VoiceNoteItemProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(vn.duration);
  const [playbackRate, setPlaybackRate] = useState(1);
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
          audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
          audio.onloadedmetadata = () => {
            if (audio.duration && audio.duration !== Infinity) {
              setDuration(audio.duration);
            }
          };
          audio.onended = () => {
            setIsPlaying(false);
            setCurrentTime(0);
          };
          audio.playbackRate = playbackRate;
          audioRef.current = audio;

          if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: vn.title,
              artist: 'DailyForge Voice Notes',
            });
            navigator.mediaSession.setActionHandler('play', () => { audio.play(); setIsPlaying(true); });
            navigator.mediaSession.setActionHandler('pause', () => { audio.pause(); setIsPlaying(false); });
            navigator.mediaSession.setActionHandler('seekbackward', () => {
              audio.currentTime = Math.max(0, audio.currentTime - 10);
            });
            navigator.mediaSession.setActionHandler('seekforward', () => {
              audio.currentTime = Math.min(audio.duration || 100, audio.currentTime + 10);
            });
          }

          audio.play();
          setIsPlaying(true);
        } else {
          alert("Audio file not found in local storage.");
        }
      } else {
        if (audioRef.current.currentTime === duration) {
          audioRef.current.currentTime = 0;
        }
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
    }
  };

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
    }
  };

  const togglePlaybackRate = () => {
    const nextRate = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const downloadAudio = async () => {
    const blob = await getAudioBlob(vn.audioUrl);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${vn.title.replace(/\s+/g, '_')}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      alert("Audio file not found in local storage.");
    }
  };

  const linkedTask = tasks.find(t => t.id === vn.linkedTaskId);
  const linkedGoal = goals.find(g => g.id === vn.linkedGoalId);

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/5 p-4 rounded-3xl flex flex-col gap-3 hover:bg-white/10 transition-all group relative overflow-hidden">
      <div className="flex flex-col gap-3 z-10">
        <div className="flex items-center gap-5">
          <button 
            onClick={togglePlay}
            className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all border shrink-0 ${isPlaying ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 border-white/10 text-indigo-400 hover:bg-white/10'}`}
          >
            {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} className="ml-1" fill="currentColor" />}
          </button>

          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-white text-lg truncate group-hover:text-indigo-300 transition-colors tracking-tight">{vn.title}</h4>
            <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[10px] text-slate-500 font-black uppercase tracking-widest">
              <span className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-md border border-white/5"><Clock size={12} className="text-indigo-400" /> {formatTime(duration)}</span>
              <span className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-md border border-white/5"><Calendar size={12} className="text-purple-400" /> {new Date(vn.createdAt).toLocaleDateString()}</span>
              <div className="flex gap-1 z-20">
                {vn.tags.map(t => (
                  <button 
                    key={t} 
                    onClick={() => setSearch(t)}
                    className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/10 rounded text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all translate-x-0 md:translate-x-2 md:group-hover:translate-x-0 z-20">
            <button 
              onClick={downloadAudio}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              title="Download Audio"
            >
              <Download size={18} />
            </button>
            <button 
              onClick={() => onEdit(vn)}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all"
            >
              <Edit2 size={18} />
            </button>
            <button onClick={() => onDelete(vn.id)} className="p-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all">
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {/* Player Controls */}
        <div className="flex items-center gap-4 w-full px-1 mt-1">
          <span className="text-xs text-slate-400 font-bold w-10 text-right tabular-nums">{formatTime(Math.floor(currentTime))}</span>
          
          <button onClick={skipBackward} className="p-1.5 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-lg hover:bg-white/10" title="Rewind 10s">
            <Rewind size={16} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlaybackRate} 
            className="w-10 h-7 flex items-center justify-center text-[10px] font-black bg-white/5 hover:bg-white/10 text-indigo-400 rounded-lg transition-colors border border-white/5"
            title="Playback Speed"
          >
            {playbackRate}x
          </button>
          
          <input 
            type="range" 
            min={0} 
            max={duration || 100} 
            value={currentTime} 
            onChange={handleScrub}
            className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:rounded-full cursor-pointer focus:outline-none"
          />
          
          <button onClick={skipForward} className="p-1.5 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-lg hover:bg-white/10" title="Fast Forward 10s">
            <FastForward size={16} fill="currentColor" />
          </button>

          <span className="text-xs text-slate-400 font-bold w-10 tabular-nums">{formatTime(Math.floor(duration))}</span>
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
