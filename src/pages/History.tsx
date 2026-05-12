import React from 'react';
import { History, Calendar, CheckSquare, FileText, Mic, ChevronRight } from 'lucide-react';
import { Task, Note, VoiceNote } from '../types';

interface HistoryProps {
  tasks: Task[];
  notes: Note[];
  voiceNotes: VoiceNote[];
}

export default function HistoryPage({ tasks, notes, voiceNotes }: HistoryProps) {
  // Combine all items into a single timeline
  const timelineEvents = [
    ...tasks.map(t => ({ type: 'task', date: t.createdAt, data: t, title: `Created task: ${t.title}` })),
    ...tasks.filter(t => t.completed && t.completedAt).map(t => ({ 
      type: 'task-done', 
      date: t.completedAt!, 
      data: t, 
      title: `Completed task: ${t.title}` 
    })),
    ...notes.map(n => ({ type: 'note', date: n.createdAt, data: n, title: `Added note: ${n.title}` })),
    ...voiceNotes.map(v => ({ type: 'voice', date: v.createdAt, data: v, title: `Recorded voice memo: ${v.title}` })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group events by date
  const groupedEvents: Record<string, typeof timelineEvents> = {};
  timelineEvents.forEach(event => {
    const dateKey = new Date(event.date).toLocaleDateString();
    if (!groupedEvents[dateKey]) groupedEvents[dateKey] = [];
    groupedEvents[dateKey].push(event);
  });

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-black text-white tracking-tighter">Timeline</h1>
        <p className="text-slate-500 font-medium mt-1">Witness your productivity forge through time</p>
      </header>

      <div className="space-y-16 relative">
        {Object.entries(groupedEvents).map(([date, events]) => (
          <div key={date} className="relative pl-12 border-l border-white/5 space-y-8">
            <div className="absolute -left-[4.5px] top-4 w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.8)]" />
            
            <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.4em] sticky top-24 bg-transparent py-4 z-10 -ml-12 pl-12 backdrop-blur-md bg-[#0a0a0c]/40 border-b border-white/5 mb-6">
              {date === new Date().toLocaleDateString() ? 'Current Phase' : date}
            </h3>
            
            <div className="space-y-4">
              {events.map((event, idx) => (
                <div 
                  key={idx} 
                  className="bg-white/5 backdrop-blur-lg p-5 rounded-[2.5rem] border border-white/5 flex items-center gap-5 hover:bg-white/10 transition-all cursor-pointer group shadow-xl relative overflow-hidden"
                >
                  <div className={`p-4 rounded-2xl border ${
                    event.type.includes('task') ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    event.type === 'note' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    {event.type.includes('task') ? <CheckSquare size={20} /> : 
                     event.type === 'note' ? <FileText size={20} /> : <Mic size={20} />}
                  </div>
                  <div className="flex-1 min-w-0 z-10">
                    <p className="font-bold text-white group-hover:text-indigo-300 transition-colors truncate tracking-tight text-lg">
                      {event.title}
                    </p>
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                       <Calendar size={10} />
                      {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <ChevronRight size={18} className="text-slate-700 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all z-10" />
                  
                  {/* Internal glow */}
                  <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors"></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {timelineEvents.length === 0 && (
        <div className="py-24 flex flex-col items-center justify-center text-slate-600 border border-dashed border-white/10 rounded-[4rem] bg-white/2 backdrop-blur-sm">
          <History size={64} className="opacity-10 mb-6" />
          <p className="font-black text-xl text-white/40 uppercase tracking-widest">A Silent Archive</p>
          <p className="text-sm font-medium mt-2">Start forging actions to fill the timeline</p>
        </div>
      )}
    </div>
  );
}
