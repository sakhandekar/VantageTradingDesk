import React from 'react';
import { fmtNum, fmtPnL } from '../services/api';
import { securityNameMap } from '../services/securityNameMap'; // Make sure this path is correct!

export default function PnlView({ pnlList, summaryMetrics, onViewTrace }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">PnL Summary</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Aggregated realized and unrealized performance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Realized PnL</span>
          <div className={`text-xl font-bold font-mono mt-1 ${summaryMetrics.realized >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {fmtPnL(summaryMetrics.realized)}
          </div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Unrealized PnL</span>
          <div className={`text-xl font-bold font-mono mt-1 ${summaryMetrics.unrealized >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {fmtPnL(summaryMetrics.unrealized)}
          </div>
        </div>
        <div className="p-4 bg-slate-900 dark:bg-slate-900 text-white rounded-xl border border-slate-800 shadow-md">
          <span className="text-sm text-slate-400 font-medium">Total PnL (Aggregated)</span>
          <div className="text-xl font-bold font-mono mt-1 text-cyan-400">
            {fmtPnL(summaryMetrics.total)}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Security ID</th>
              <th className="py-3 px-4 text-right">Net Qty</th>
              <th className="py-3 px-4 text-right">Avg Cost</th>
              <th className="py-3 px-4 text-right">Realized PnL</th>
              <th className="py-3 px-4 text-right">Unrealized PnL</th>
              <th className="py-3 px-4 text-right">Total PnL</th>
              <th className="py-3 px-4 text-center">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-base">
            {pnlList.map((p) => {
              // Look up the name from our dictionary file
              const mappedName = securityNameMap[p.securityId] || p.securityId;

              return (
                <tr key={p.securityId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4">
                    {/* ID on top, Name on bottom */}
                    <div className="font-bold text-slate-900 dark:text-slate-100">{p.securityId}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mappedName}</div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono">{fmtNum(p.netQuantity)}</td>
                  <td className="py-3.5 px-4 text-right font-mono">${fmtNum(p.averageCost)}</td>
                  <td className={`py-3.5 px-4 text-right font-mono font-medium ${p.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{fmtPnL(p.realizedPnL)}</td>
                  <td className={`py-3.5 px-4 text-right font-mono font-medium ${p.unrealizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{fmtPnL(p.unrealizedPnL)}</td>
                  <td className={`py-3.5 px-4 text-right font-mono font-bold ${p.totalPnL >= 0 ? 'text-emerald-600 dark:text-cyan-400' : 'text-rose-600 dark:text-rose-400'}`}>{fmtPnL(p.totalPnL)}</td>
                  <td className="py-3.5 px-4 text-center">
                    <button onClick={() => onViewTrace(p.securityId)} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded text-sm font-mono transition">
                      Audit Trace ↗
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}