import React from 'react';
import { GitBranch, Table2, History, Cpu } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, dbStatus }) {
  const tabs = [
    { id: 'analyzer', label: 'Syntax Studio', icon: GitBranch },
    { id: 'grammar', label: 'CFG & LL(1) Table', icon: Table2 },
    { id: 'history', label: 'History & Tests', icon: History }
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-slate-950 shadow-lg shadow-indigo-500/20">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-white">
                CFG Syntax Analyzer
              </h1>
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                BCS503 · TOC
              </span>
            </div>
            <p className="text-xs text-slate-400">
              MERN Compiler Front-End · LL(1) Parser & Parse Tree Studio
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/70 p-1">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-[11px] text-slate-400 md:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              dbStatus === 'mongodb'
                ? 'bg-emerald-400'
                : dbStatus === 'browser'
                ? 'bg-cyan-400'
                : 'bg-amber-400'
            }`}
          />
          {dbStatus === 'mongodb'
            ? 'MongoDB Connected'
            : dbStatus === 'browser'
            ? 'Browser Mode (Local)'
            : 'API Ready (In-Memory)'}
        </div>
      </div>
    </header>
  );
}
