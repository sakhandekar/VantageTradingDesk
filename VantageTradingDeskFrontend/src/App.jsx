import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import BlotterView from './views/BlotterView';
import PositionsView from './views/PositionsView';
import PnlView from './views/PnlView';
import TraceView from './views/TraceView';
import InsightsView from './views/InsightsView';

import { getTrades } from './api/trades';
import { getAllPnL, getTrace, getDailyPnLSeries } from './api/pnl';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('blotter');
  const [asOfDate, setAsOfDate] = useState('2026-02-05');
  const [selectedSecurityForTrace, setSelectedSecurityForTrace] = useState('EQ01');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filter States
  const [filters, setFilters] = useState({ securityId: '', traderId: '', assetClass: 'All', buySell: 'All' });

  // Backend Data States
  const [trades, setTrades] = useState([]);
  const [pnlList, setPnlList] = useState([]);
  const [traceData, setTraceData] = useState(null);
  const [dailySeries, setDailySeries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Theme effect
  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  // Fetch Trades on filter change
  useEffect(() => {
    getTrades(filters)
      .then(data => setTrades(data))
      .catch(err => console.error("Error fetching trades:", err));
  }, [filters]);

  // Fetch PnL & Trace on Date or Security change
  useEffect(() => {
    setLoading(true);
    setError(null);

    Promise.all([
      getAllPnL(asOfDate),
      getTrace(selectedSecurityForTrace, asOfDate),
      getDailyPnLSeries(selectedSecurityForTrace, asOfDate).catch(() => [])
    ])
      .then(([pnlData, traceRes, seriesRes]) => {
        setPnlList(pnlData || []);
        setTraceData(traceRes || null);
        setDailySeries(seriesRes || []);
      })
      .catch(err => {
        console.error("Backend API Error:", err);
        setError("Failed to connect to backend at https://localhost:7186.");
      })
      .finally(() => setLoading(false));
  }, [asOfDate, selectedSecurityForTrace]);

  const handleViewTrace = (secId) => {
    setSelectedSecurityForTrace(secId);
    setActiveTab('trace');
  };

  const summaryMetrics = useMemo(() => {
    return pnlList.reduce((acc, curr) => ({
      realized: acc.realized + (curr.realizedPnL || 0),
      unrealized: acc.unrealized + (curr.unrealizedPnL || 0),
      total: acc.total + (curr.totalPnL || 0),
    }), { realized: 0, unrealized: 0, total: 0 });
  }, [pnlList]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070a0f] text-slate-800 dark:text-slate-200 flex flex-col font-sans transition-colors duration-200">
      <Header 
        theme={theme} 
        setTheme={setTheme} 
        asOfDate={asOfDate} 
        setAsOfDate={setAsOfDate} 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-lg text-xs font-mono">
              ⚠️ {error} — Ensure your .NET API is running and CORS is enabled.
            </div>
          )}

          {activeTab === 'blotter' && <BlotterView trades={trades} filters={filters} setFilters={setFilters} />}
          {activeTab === 'positions' && <PositionsView pnlList={pnlList} onViewTrace={handleViewTrace} />}
          {activeTab === 'pnl' && <PnlView pnlList={pnlList} summaryMetrics={summaryMetrics} onViewTrace={handleViewTrace} />}
          {activeTab === 'trace' && <TraceView traceData={traceData} selectedSecurity={selectedSecurityForTrace} setSelectedSecurity={setSelectedSecurityForTrace} />}
          {/* {activeTab === 'insights' && <InsightsView summaryMetrics={summaryMetrics} dailySeries={dailySeries} pnlList={pnlList} />} */}
          {activeTab === 'insights' && (
          <InsightsView summaryMetrics={summaryMetrics} pnlList={pnlList} trades={trades} asOfDate={asOfDate} />
          )}
        </main>
      </div>
    </div>
  );
}