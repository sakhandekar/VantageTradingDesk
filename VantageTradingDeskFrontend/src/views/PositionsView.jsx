import React from 'react';
import { fmtNum } from '../services/api';

export default function PositionsView({ pnlList, onViewTrace }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Positions</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Desk positions per security with risk warning indicators.</p>
      </div>

      <div className="bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Security ID</th>
              <th className="py-3 px-4 text-right">Net Quantity</th>
              <th className="py-3 px-4 text-right">Average Cost</th>
              <th className="py-3 px-4">Status Warnings</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
            {pnlList.map((p) => {
              const isShort = p.warnings.includes("SHORT_POSITION_DETECTED");
              return (
                <tr key={p.securityId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">{p.securityId}</td>
                  <td className={`py-3.5 px-4 text-right font-mono font-medium ${p.netQuantity < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {fmtNum(p.netQuantity)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono">${fmtNum(p.averageCost)}</td>
                  <td className="py-3.5 px-4">
                    {isShort ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-500/30 inline-flex items-center gap-1">
                        ⚠️ SHORT_POSITION_DETECTED
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600 text-[10px]">NORMAL</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button onClick={() => onViewTrace(p.securityId)} className="text-slate-900 dark:text-cyan-400 hover:underline font-medium text-xs">
                      View Trace →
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