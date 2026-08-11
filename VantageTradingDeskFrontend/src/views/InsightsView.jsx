import React, { useEffect, useRef, useState, useMemo } from 'react';
import Chart from 'chart.js/auto';
import { getDailyPnLSeries, fmtPnL } from '../api/pnl';

export default function InsightsView({ summaryMetrics, pnlList = [], trades = [], asOfDate }) {
  const barRef = useRef(null);
  const donutRef = useRef(null);
  const lineRef = useRef(null);

  const [selectedSecurity, setSelectedSecurity] = useState('');
  const [dailySeries, setDailySeries] = useState([]);
  const [loadingSeries, setLoadingSeries] = useState(false);

  // Set default selected security from available real backend data
  useEffect(() => {
    if (pnlList.length > 0 && !selectedSecurity) {
      setSelectedSecurity(pnlList[0].securityId);
    }
  }, [pnlList, selectedSecurity]);

  // Fetch real daily time-series when selected security or date changes
  useEffect(() => {
    if (!selectedSecurity) return;
    setLoadingSeries(true);
    getDailyPnLSeries(selectedSecurity, asOfDate)
      .then(res => {
        // Handle response DTO shape: { securityId, points: [...] } or array directly
        const points = res?.points || (Array.isArray(res) ? res : []);
        setDailySeries(points);
      })
      .catch(err => {
        console.error("Error fetching daily PnL series:", err);
        setDailySeries([]);
      })
      .finally(() => setLoadingSeries(false));
  }, [selectedSecurity, asOfDate]);

  // Compute real Asset Class exposure breakdown from trade records
  const assetAllocation = useMemo(() => {
    const totals = {};
    let grandTotal = 0;

    trades.forEach(t => {
      const cls = t.assetClass || 'Other';
      const val = Math.abs((t.quantity || 0) * (t.price || 0));
      totals[cls] = (totals[cls] || 0) + val;
      grandTotal += val;
    });

    const labels = Object.keys(totals);
    const data = labels.map(l => grandTotal > 0 ? Number(((totals[l] / grandTotal) * 100).toFixed(1)) : 0);

    return { labels, data };
  }, [trades]);

  // Chart Rendering Lifecycle
  useEffect(() => {
    let barChartInstance, donutChartInstance, lineChartInstance;

    // 1. REAL PNL BAR CHART
    if (barRef.current && pnlList.length > 0) {
      const labels = pnlList.map(p => p.securityId);
      const realizedData = pnlList.map(p => p.realizedPnL || 0);
      const unrealizedData = pnlList.map(p => p.unrealizedPnL || 0);

      barChartInstance = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: 'Realized PnL ($)', data: realizedData, backgroundColor: '#06b6d4' },
            { label: 'Unrealized PnL ($)', data: unrealizedData, backgroundColor: '#6366f1' }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#94a3b8', font: { size: 13 } } } // Increased font size
          },
          scales: {
            x: { ticks: { color: '#64748b' }, grid: { display: false } },
            y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(100, 116, 139, 0.15)' } }
          }
        }
      });
    }

    // 2. REAL ASSET ALLOCATION DONUT CHART
    if (donutRef.current && assetAllocation.labels.length > 0) {
      donutChartInstance = new Chart(donutRef.current, {
        type: 'doughnut',
        data: {
          labels: assetAllocation.labels,
          datasets: [{
            data: assetAllocation.data,
            backgroundColor: ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ec4899'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 13 } } }, // Increased font size
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.label}: ${ctx.raw}%`
              }
            }
          }
        }
      });
    }

    // 3. REAL DAILY PNL LINE CHART
    if (lineRef.current && dailySeries.length > 0) {
      const dates = dailySeries.map(p => p.date ? p.date.split('T')[0] : '');
      const unrealizedPoints = dailySeries.map(p => p.unrealizedPnL || 0);
      const totalPoints = dailySeries.map(p => p.totalPnL || 0);

      lineChartInstance = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: dates,
          datasets: [
            {
              label: 'Total PnL ($)',
              data: totalPoints,
              borderColor: '#06b6d4',
              backgroundColor: 'rgba(6, 182, 212, 0.1)',
              fill: true,
              tension: 0.2
            },
            {
              label: 'Unrealized PnL ($)',
              data: unrealizedPoints,
              borderColor: '#6366f1',
              borderDash: [5, 5],
              fill: false,
              tension: 0.2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#94a3b8', font: { size: 13 } } } // Increased font size
          },
          scales: {
            x: { ticks: { color: '#64748b' }, grid: { display: false } },
            y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(100, 116, 139, 0.15)' } }
          }
        }
      });
    }

    return () => {
      if (barChartInstance) barChartInstance.destroy();
      if (donutChartInstance) donutChartInstance.destroy();
      if (lineChartInstance) lineChartInstance.destroy();
    };
  }, [pnlList, assetAllocation, dailySeries]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Portfolio Insights</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">Live distribution analytics and daily historical PnL series from backend APIs.</p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-sm text-slate-500 font-medium">Total Realized PnL</span>
          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">{fmtPnL(summaryMetrics.realized)}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-sm text-slate-500 font-medium">Total Unrealized PnL</span>
          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">{fmtPnL(summaryMetrics.unrealized)}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-sm text-slate-500 font-medium">Aggregated Net PnL</span>
          <div className="text-xl font-bold font-mono text-cyan-600 dark:text-cyan-400 mt-1">{fmtPnL(summaryMetrics.total)}</div>
        </div>
      </div>

      {/* Grid: Bar Chart & Donut Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wider">Realized vs Unrealized PnL per Security</h3>
          <div className="h-64">
            {pnlList.length > 0 ? (
              <canvas ref={barRef}></canvas>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No PnL records returned for asOfDate {asOfDate}</div>
            )}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wider">Portfolio Asset Allocation (%)</h3>
          <div className="h-64 flex justify-center items-center">
            {assetAllocation.labels.length > 0 ? (
              <canvas ref={donutRef}></canvas>
            ) : (
              <div className="text-sm text-slate-400">No trade records available to calculate allocation.</div>
            )}
          </div>
        </div>
      </div>

      {/* Line Chart with Real Backend Security Dropdown */}
      <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Daily Historical PnL Progression</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Security:</span>
            <select
              value={selectedSecurity}
              onChange={e => setSelectedSecurity(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm rounded-lg px-3 py-1.5 text-slate-800 dark:text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
            >
              {pnlList.map(p => (
                <option key={p.securityId} value={p.securityId}>{p.securityId}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-64 relative">
          {loadingSeries && (
            <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-10">
              <span className="text-sm font-mono text-cyan-500">Fetching daily series...</span>
            </div>
          )}
          {dailySeries.length > 0 ? (
            <canvas ref={lineRef}></canvas>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              No daily PnL series points returned for {selectedSecurity} on {asOfDate}.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}