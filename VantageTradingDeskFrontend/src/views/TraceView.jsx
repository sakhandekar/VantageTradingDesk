import React from 'react';
import { fmtNum, fmtPnL } from '../services/api';

export default function TraceView({ traceData, selectedSecurity, setSelectedSecurity }) {
  if (!traceData) return null;

  return (
    <div className="space-y-5">
      <div className="p-5 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Security Ledger Audit</span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{traceData.securityId}</h1>
          </div>
          <select value={selectedSecurity} onChange={(e) => setSelectedSecurity(e.target.value)} className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs px-2.5 py-1 font-mono">
            <option value="NVDA">NVDA</option>
            <option value="TSLA">TSLA</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
          <div><span className="text-slate-400 block text-[10px]">NET QTY</span><span className="font-bold">{fmtNum(traceData.netQuantity)}</span></div>
          <div><span className="text-slate-400 block text-[10px]">AVG COST</span><span className="font-bold">${fmtNum(traceData.averageCost)}</span></div>
          <div><span className="text-slate-400 block text-[10px]">REALIZED PNL</span><span className="font-bold text-emerald-600 dark:text-emerald-400">{fmtPnL(traceData.realizedPnL)}</span></div>
          <div><span className="text-slate-400 block text-[10px]">UNREALIZED PNL</span><span className="font-bold text-emerald-600 dark:text-emerald-400">{fmtPnL(traceData.unrealizedPnL)}</span></div>
          <div><span className="text-slate-400 block text-[10px]">TOTAL PNL</span><span className="font-bold text-cyan-600 dark:text-cyan-400">{fmtPnL(traceData.totalPnL)}</span></div>
        </div>
      </div>

      <div className="p-5 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Cost-Basis Stepper Ledger</h2>
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {traceData.steps.map((step, idx) => (
            <div key={step.tradeId} className="relative">
              <div className="absolute -left-[19px] top-1 w-3 h-3 rounded-full bg-slate-900 dark:bg-cyan-400 ring-4 ring-white dark:ring-slate-900"></div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-slate-900 dark:text-cyan-400">Step {idx + 1} — {step.tradeId}</span>
                  <span className="text-slate-400">{step.tradeDate}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs font-mono pt-1">
                  <div><span className="text-slate-400 text-[10px] block">SIDE</span><span className="font-bold">{step.buySell}</span></div>
                  <div><span className="text-slate-400 text-[10px] block">QTY</span><span>{fmtNum(step.quantity)}</span></div>
                  <div><span className="text-slate-400 text-[10px] block">PRICE</span><span>${fmtNum(step.price)}</span></div>
                  <div><span className="text-slate-400 text-[10px] block">RUNNING QTY</span><span>{fmtNum(step.runningNetQuantity)}</span></div>
                  <div><span className="text-slate-400 text-[10px] block">RUNNING AVG COST</span><span>${fmtNum(step.runningAverageCost)}</span></div>
                  <div><span className="text-slate-400 text-[10px] block">REALIZED PNL</span><span className="text-emerald-600 dark:text-emerald-400 font-semibold">{fmtPnL(step.runningRealizedPnL)}</span></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}