import React from 'react';

export default function Sidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) {
  const navItems = [
    { id: 'blotter', label: 'Trade Blotter', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
    { id: 'positions', label: 'Positions', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'pnl', label: 'PnL Summary', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
    { id: 'trace', label: 'Audit Trace', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { id: 'insights', label: 'Insights', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z' },
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-[#0b0f17]/60 border-r border-slate-200 dark:border-slate-800/80 transform transition-transform duration-200 md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col justify-between p-4 shrink-0`}>
      <nav className="space-y-1.5">
        <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 py-2">Desk Views</div>
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-slate-900 text-white dark:bg-cyan-500/10 dark:text-cyan-400 border border-transparent dark:border-cyan-500/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}/></svg>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 flex items-center justify-between">
          <span>Feed Latency</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-mono font-medium">0.8ms</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5">
          <div className="bg-emerald-500 h-1.5 rounded-full w-11/12"></div>
        </div>
      </div> */}
    </aside>
  );
}