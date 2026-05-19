import React from 'react';
import { User, Shield, Moon, Bell, Database, ExternalLink, MoonIcon, SunIcon, MonitorIcon, CheckSquare, Upload, Download } from 'lucide-react';
import { UserSettings } from '../types';

interface SettingsProps {
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
}

export default function SettingsPage({ settings, setSettings }: SettingsProps) {
  const themes = [
    { id: 'light', label: 'Light', icon: SunIcon },
    { id: 'dark', label: 'Dark', icon: MoonIcon },
    { id: 'system', label: 'System', icon: MonitorIcon },
  ];

  const handleExport = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('dailyforge-')) {
        data[key] = localStorage.getItem(key) || '';
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailyforge-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        for (const key in data) {
          if (key.startsWith('dailyforge-')) {
            localStorage.setItem(key, data[key]);
          }
        }
        alert("Data imported successfully. The app will now reload.");
        window.location.reload();
      } catch (err) {
        alert("Failed to import data. Invalid file format.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-20">
      <header>
        <h1 className="text-4xl font-black text-white tracking-tighter">Settings</h1>
        <p className="text-slate-500 font-medium mt-1">Refine your forge and workspace identity</p>
      </header>

      {/* Profile Section */}
      <section className="bg-white/5 backdrop-blur-2xl border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-white/5 flex items-center gap-6 bg-white/5">
          <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-3xl flex items-center justify-center border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <User size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight">Profile Essence</h3>
            <p className="text-slate-500 font-medium">How your presence is defined</p>
          </div>
        </div>
        <div className="p-10 space-y-8">
          <div>
            <label className="block text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">Display Name</label>
            <input 
              type="text" 
              value={settings.name}
              onChange={(e) => setSettings(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Your name"
              className="w-full px-6 py-5 bg-white/5 border border-white/5 rounded-3xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-white shadow-inner text-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">Origin Identity</label>
            <input 
              disabled
              type="email" 
              value="hopetizzy@dailyforge.com"
              className="w-full px-6 py-5 bg-[#0a0a0c]/40 border border-white/5 rounded-3xl text-slate-600 cursor-not-allowed italic font-medium"
            />
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="bg-white/5 backdrop-blur-2xl border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-white/5 flex items-center gap-6 bg-white/5">
          <div className="w-16 h-16 bg-purple-500/20 text-purple-400 rounded-3xl flex items-center justify-center border border-purple-500/20 shadow-lg shadow-purple-500/10">
            <Moon size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight">Appearance</h3>
            <p className="text-slate-500 font-medium">Customize the app's visual style</p>
          </div>
        </div>
        <div className="p-10">
          <div className="grid grid-cols-3 gap-6">
            {themes.map(t => (
              <button 
                key={t.id}
                onClick={() => setSettings(prev => ({ ...prev, theme: t.id as any }))}
                className={`flex flex-col items-center justify-center gap-4 p-8 rounded-[2rem] border-2 transition-all relative overflow-hidden ${
                  settings.theme === t.id 
                    ? 'border-indigo-500 bg-indigo-500/10 text-white shadow-lg shadow-indigo-500/20' 
                    : 'border-white/5 bg-white/5 text-slate-500 hover:border-white/10'
                }`}
              >
                <t.icon size={28} />
                <span className="text-xs font-black uppercase tracking-widest">{t.label}</span>
                {settings.theme === t.id && (
                  <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-500 flex items-center justify-center rounded-bl-2xl">
                    <CheckSquare size={12} className="text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data & Backup */}
      <section className="bg-white/5 backdrop-blur-2xl border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-white/5 flex items-center gap-6 bg-white/5">
          <div className="w-16 h-16 bg-amber-500/20 text-amber-400 rounded-3xl flex items-center justify-center border border-amber-500/20 shadow-lg shadow-amber-500/10">
            <Database size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight">Core Integrity</h3>
            <p className="text-slate-500 font-medium">Secure your progress and timeline</p>
          </div>
        </div>
        <div className="p-10 flex flex-col sm:flex-row gap-6">
           <button onClick={handleExport} className="flex-1 px-8 py-5 bg-white/5 border border-white/5 text-white rounded-3xl font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-3">
             <Download size={20} className="text-indigo-400" />
             Export Data
           </button>
           <label className="flex-1 px-8 py-5 bg-white/5 border border-white/5 text-white rounded-3xl font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-3 cursor-pointer">
             <Upload size={20} className="text-emerald-400" />
             Import Data
             <input type="file" accept=".json" className="hidden" onChange={handleImport} />
           </label>
           <button 
             onClick={() => {
               if (window.confirm("Are you sure you want to purge all records? This cannot be undone.")) {
                 localStorage.clear();
                 window.location.reload();
               }
             }}
             className="flex-1 px-8 py-5 bg-rose-500/10 border border-rose-500/10 text-rose-400 rounded-3xl font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all">
             Purge Records
           </button>
        </div>
      </section>

      <div className="text-center text-slate-600 text-[10px] font-black uppercase tracking-[0.5em] pt-12 pb-8">
        Forge Protocol v1.0.0 • Immutable Legacy
      </div>
    </div>
  );
}
