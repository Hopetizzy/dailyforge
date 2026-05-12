import React, { useState } from 'react';
import { Target, TrendingUp, CheckCircle2, Plus, Trophy, Calendar, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { Goal, GoalType } from '../types';

interface GoalsProps {
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  registerAction: () => void;
}

export default function Goals({ goals, setGoals, registerAction }: GoalsProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  const weeklyGoals = goals.filter(g => g.type === 'weekly');
  const monthlyGoals = goals.filter(g => g.type === 'monthly');

  return (
    <div className="space-y-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-white">Ambitions</h1>
          <p className="text-slate-500 font-medium mt-1">Set targets and forge your future</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="flex items-center px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 font-bold"
        >
          <Plus size={20} className="mr-2" />
          Set New Goal
        </button>
      </header>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Weekly Goals */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold flex items-center gap-2 text-white">
              <Calendar className="text-indigo-400" size={20} />
              Weekly
            </h3>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] bg-white/5 border border-white/5 px-3 py-1 rounded-full">
              Reset in 3 days
            </span>
          </div>
          <div className="space-y-4">
            {weeklyGoals.map(goal => (
              <GoalCard key={goal.id} goal={goal} setGoals={setGoals} registerAction={registerAction} />
            ))}
          </div>
        </section>

        {/* Monthly Goals */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold flex items-center gap-2 text-white">
              <Trophy className="text-purple-400" size={20} />
              Monthly
            </h3>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] bg-white/5 border border-white/5 px-3 py-1 rounded-full">
              May 2026
            </span>
          </div>
          <div className="space-y-4">
            {monthlyGoals.map(goal => (
              <GoalCard key={goal.id} goal={goal} setGoals={setGoals} registerAction={registerAction} />
            ))}
          </div>
        </section>
      </div>

      {isAddOpen && (
        <AddGoalModal onClose={() => setIsAddOpen(false)} onAdd={(g) => {
          setGoals(prev => [...prev, g]);
          registerAction();
        }} />
      )}
    </div>
  );
}

interface GoalCardProps {
  goal: Goal;
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  registerAction: () => void;
  key?: React.Key;
}

function GoalCard({ goal, setGoals, registerAction }: GoalCardProps) {
  const percentChange = Math.min(Math.round((goal.progress / goal.target) * 100), 100);
  const isComplete = goal.progress >= goal.target;

  const handleAddProgress = () => {
    if (!isComplete) {
      setGoals(prev => prev.map(g => g.id === goal.id ? { ...g, progress: g.progress + 1, completed: (g.progress + 1) >= g.target } : g));
      registerAction();
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/5 p-6 rounded-[2.5rem] hover:bg-white/10 transition-all group relative overflow-hidden">
      <div className="flex justify-between items-start mb-6 z-10 relative">
        <div>
          <h4 className="font-bold text-xl text-white group-hover:text-indigo-300 transition-colors tracking-tight">{goal.title}</h4>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1.5">{goal.target - goal.progress} remaining</p>
        </div>
        <div className="flex gap-2">
          {!isComplete && (
            <button onClick={handleAddProgress} className="w-14 h-14 rounded-2xl flex items-center justify-center border bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-colors">
              <Plus size={24} />
            </button>
          )}
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${isComplete ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 border-white/10 text-indigo-400'}`}>
            {isComplete ? <Trophy size={28} /> : <Target size={28} />}
          </div>
        </div>
      </div>

      <div className="space-y-3 z-10 relative">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Momentum</span>
          <span className="text-lg font-black text-white">{percentChange}%</span>
        </div>
        <div className="h-4 bg-white/5 border border-white/5 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentChange}%` }}
            transition={{ duration: 1.5, ease: 'circOut' }}
            className={`h-full rounded-full relative ${isComplete ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-r from-indigo-600 to-indigo-400'}`}
          >
            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
          </motion.div>
        </div>
        <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] pt-1">
          <span>START</span>
          <span className="text-white bg-white/5 px-2 py-0.5 rounded border border-white/5">{goal.progress} / {goal.target}</span>
          <span>GOAL</span>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
    </div>
  );
}

function AddGoalModal({ onClose, onAdd }: { onClose: () => void, onAdd: (g: Goal) => void }) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState(1);
  const [type, setType] = useState<GoalType>('weekly');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    onAdd({
      id: Math.random().toString(),
      title,
      target,
      progress: 0,
      type,
      completed: false,
      createdAt: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-[#0c0c0e]/95 backdrop-blur-2xl w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 p-10 border border-white/10">
        <h2 className="text-3xl font-bold mb-8 text-white tracking-tight">Forge Ambition</h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Target Name</label>
            <input 
              type="text" 
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master the Glass Theme"
              className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white placeholder:text-slate-700 font-bold shadow-inner"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Quantity</label>
              <input 
                type="number" 
                min={1}
                value={target}
                onChange={(e) => setTarget(parseInt(e.target.value))}
                className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold shadow-inner"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Horizon</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as GoalType)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold"
              >
                <option value="weekly" className="bg-[#0c0c0e]">Weekly</option>
                <option value="monthly" className="bg-[#0c0c0e]">Monthly</option>
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 text-lg">
            Accept Challenge
          </button>
        </form>
      </div>
    </div>
  );
}
