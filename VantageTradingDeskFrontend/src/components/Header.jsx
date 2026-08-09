import React from 'react';

export default function Header({ theme, setTheme, asOfDate, setAsOfDate, sidebarOpen, setSidebarOpen }) {
  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0b0f17]/90 backdrop-blur px-4 md:px-6 flex items-center justify-between shrink-0 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-cyan-500 flex items-center justify-center font-bold text-white dark:text-slate-950 text-xs shadow-md">V</div>
          <span className="font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-sm">Vantage <span className="font-normal text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">Trade & PnL</span></span>
        </div>
        <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
        <span className="text-[10px] font-mono tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 hidden md:inline">VANTAGE CAPITAL MARKETS</span>
      </div>

      <div className="hidden lg:flex items-center gap-2 bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400 w-72 justify-between cursor-pointer">
        <span className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <span>Search blotter, security...</span>
        </span>
        <kbd className="bg-white dark:bg-slate-800 text-[10px] px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-mono">⌘K</kbd>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg">
          <span className="text-slate-500 dark:text-slate-400 text-xs font-medium">As-Of:</span>
          {/* Calendar icon forced to reflect color scheme in dark mode */}
          <input 
            type="date" 
            value={asOfDate} 
            onChange={(e) => setAsOfDate(e.target.value)} 
            className="bg-transparent text-slate-800 dark:text-slate-100 font-mono text-xs focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]" 
          />
        </div>

        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition">
          {theme === 'dark' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
          )}
        </button>
      </div>
    </header>
  );
}