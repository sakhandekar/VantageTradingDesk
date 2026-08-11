

// import React from 'react';
// import { fmtNum, fmtPnL } from '../services/api';
// import { securityNameMap } from '../services/securityNameMap';// Make sure this path is correct!

// export default function TraceView({ traceData, selectedSecurity, setSelectedSecurity, availableSecurities = [] }) {
//   // If there is no traceData AND no selected security, hide the component.
//   // But if a security is selected and there's no data yet, we show the empty "-" state!
//   if (!traceData && !selectedSecurity) return null;

//   // Determine the active ID and Name
//   const activeSecurityId = traceData?.securityId || selectedSecurity;
//   const mappedName = securityNameMap[activeSecurityId] || activeSecurityId;

//   // Fallback to all keys in your map if availableSecurities wasn't passed by the parent
//   const dropdownOptions = availableSecurities.length > 0 
//     ? availableSecurities 
//     : Object.keys(securityNameMap);

//   return (
//     <div className="space-y-5">
//       <div className="p-5 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
//         <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
//           <div>
//             <span className="text-xs uppercase font-bold text-slate-400">Security Ledger Audit</span>
//             {/* Added both Security Name and ID here */}
//             <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{mappedName}</h1>
//             <div className="inline-block mt-1.5 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-500 border border-slate-200 dark:border-slate-700">
//               ID: {activeSecurityId}
//             </div>
//           </div>
          
//           {/* Dynamic Dropdown showing mapped names */}
//           <select 
//             value={activeSecurityId} 
//             onChange={(e) => setSelectedSecurity(e.target.value)} 
//             className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
//           >
//             <option value="" disabled>Select a Security...</option>
//             {dropdownOptions.map(id => (
//               <option key={id} value={id}>
//                 {securityNameMap[id] || id}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* SUMMARY NUMBERS WITH EMPTY "-" STATES */}
//         <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 font-mono mt-2">
//           <div><span className="text-slate-400 block text-xs mb-1">NET QTY</span><span className="font-bold text-lg text-slate-900 dark:text-slate-100">{traceData ? fmtNum(traceData.netQuantity) : '-'}</span></div>
//           <div><span className="text-slate-400 block text-xs mb-1">AVG COST</span><span className="font-bold text-lg text-slate-900 dark:text-slate-100">{traceData ? `$${fmtNum(traceData.averageCost)}` : '$-'}</span></div>
//           <div><span className="text-slate-400 block text-xs mb-1">REALIZED PNL</span><span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">{traceData ? fmtPnL(traceData.realizedPnL) : '-'}</span></div>
//           <div><span className="text-slate-400 block text-xs mb-1">UNREALIZED PNL</span><span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">{traceData ? fmtPnL(traceData.unrealizedPnL) : '-'}</span></div>
//           <div><span className="text-slate-400 block text-xs mb-1">TOTAL PNL</span><span className="font-bold text-lg text-cyan-600 dark:text-cyan-400">{traceData ? fmtPnL(traceData.totalPnL) : '-'}</span></div>
//         </div>
//       </div>

//       <div className="p-5 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
//         <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Cost-Basis Stepper Ledger</h2>
        
//         {(!traceData || !traceData.steps || traceData.steps.length === 0) ? (
//           <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm border-t border-dashed border-slate-200 dark:border-slate-800">
//             No audit trace records available for this security.
//           </div>
//         ) : (
//           <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
//             {traceData.steps.map((step, idx) => (
//               <div key={step.tradeId} className="relative">
//                 <div className="absolute -left-[19px] top-2 w-3 h-3 rounded-full bg-slate-900 dark:bg-cyan-400 ring-4 ring-white dark:ring-slate-900"></div>
//                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                  
//                   {/* UPDATED: Stacked Step No. and Trade ID */}
//                   <div className="flex items-start justify-between font-mono">
//                     <div className="flex flex-col">
//                       <span className="text-sm font-bold text-slate-900 dark:text-cyan-400">Step No. {idx + 1}</span>
//                       <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Trade ID: {step.tradeId}</span>
//                     </div>
//                     <span className="text-sm text-slate-400 mt-0.5">{step.tradeDate}</span>
//                   </div>
                  
//                   <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 font-mono pt-1">
//                     <div><span className="text-slate-400 text-xs block mb-1">SIDE</span><span className="font-bold text-base text-slate-900 dark:text-slate-100">{step.buySell}</span></div>
//                     <div><span className="text-slate-400 text-xs block mb-1">QTY</span><span className="text-base text-slate-900 dark:text-slate-100">{fmtNum(step.quantity)}</span></div>
//                     <div><span className="text-slate-400 text-xs block mb-1">PRICE</span><span className="text-base text-slate-900 dark:text-slate-100">${fmtNum(step.price)}</span></div>
//                     <div><span className="text-slate-400 text-xs block mb-1">RUNNING QTY</span><span className="text-base text-slate-900 dark:text-slate-100">{fmtNum(step.runningNetQuantity)}</span></div>
//                     <div><span className="text-slate-400 text-xs block mb-1">RUNNING AVG COST</span><span className="text-base text-slate-900 dark:text-slate-100">${fmtNum(step.runningAverageCost)}</span></div>
//                     <div><span className="text-slate-400 text-xs block mb-1">REALIZED PNL</span><span className="text-base text-emerald-600 dark:text-emerald-400 font-semibold">{fmtPnL(step.runningRealizedPnL)}</span></div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

import React from 'react';
// 1. Swapped out fmtPnL since we just want the raw numbers via fmtNum
import { fmtNum } from '../services/api';
import { securityNameMap } from '../services/securityNameMap';

export default function TraceView({ traceData, selectedSecurity, setSelectedSecurity, availableSecurities = [] }) {
  if (!traceData && !selectedSecurity) return null;

  const activeSecurityId = traceData?.securityId || selectedSecurity;
  const mappedName = securityNameMap[activeSecurityId] || activeSecurityId;

  const dropdownOptions = availableSecurities.length > 0 
    ? availableSecurities 
    : Object.keys(securityNameMap);

  // 2. SMART FALLBACKS: If the backend didn't send top-level summary numbers, 
  // we extract the final state from the very last step in the ledger!
  const lastStep = traceData?.steps?.[traceData.steps?.length - 1];
  const netQty = traceData?.netQuantity ?? lastStep?.runningNetQuantity;
  const avgCost = traceData?.averageCost ?? lastStep?.runningAverageCost;
  const realized = traceData?.realizedPnL ?? lastStep?.runningRealizedPnL;
  const unrealized = traceData?.unrealizedPnL; 
  const total = traceData?.totalPnL ?? realized;

  return (
    <div className="space-y-5">
      <div className="p-5 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <span className="text-xs uppercase font-bold text-slate-400">Security Ledger Audit</span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{mappedName}</h1>
            <div className="inline-block mt-1.5 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-500 border border-slate-200 dark:border-slate-700">
              ID: {activeSecurityId}
            </div>
          </div>
          
          <select 
            value={activeSecurityId} 
            onChange={(e) => setSelectedSecurity(e.target.value)} 
            className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="" disabled>Select a Security...</option>
            {dropdownOptions.map(id => (
              <option key={id} value={id}>
                {securityNameMap[id] || id}
              </option>
            ))}
          </select>
        </div>

        {/* 3. DYNAMIC COLORS & VALUES: Added the `< 0 ? red : green` logic and removed fmtPnL */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 font-mono mt-2">
          <div><span className="text-slate-400 block text-xs mb-1">NET QTY</span><span className="font-bold text-lg text-slate-900 dark:text-slate-100">{netQty !== undefined ? fmtNum(netQty) : '-'}</span></div>
          <div><span className="text-slate-400 block text-xs mb-1">AVG COST</span><span className="font-bold text-lg text-slate-900 dark:text-slate-100">{avgCost !== undefined ? `$${fmtNum(avgCost)}` : '$-'}</span></div>
          <div><span className="text-slate-400 block text-xs mb-1">REALIZED PNL</span><span className={`font-bold text-lg ${realized < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{realized !== undefined ? fmtNum(realized) : '-'}</span></div>
          <div><span className="text-slate-400 block text-xs mb-1">UNREALIZED PNL</span><span className={`font-bold text-lg ${unrealized < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{unrealized !== undefined ? fmtNum(unrealized) : '-'}</span></div>
          <div><span className="text-slate-400 block text-xs mb-1">TOTAL PNL</span><span className={`font-bold text-lg ${total < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{total !== undefined ? fmtNum(total) : '-'}</span></div>
        </div>
      </div>

      <div className="p-5 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Cost-Basis Stepper Ledger</h2>
        
        {(!traceData || !traceData.steps || traceData.steps.length === 0) ? (
          <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm border-t border-dashed border-slate-200 dark:border-slate-800">
            No audit trace records available for this security.
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {traceData.steps.map((step, idx) => (
              <div key={step.tradeId} className="relative">
                <div className="absolute -left-[19px] top-2 w-3 h-3 rounded-full bg-slate-900 dark:bg-cyan-400 ring-4 ring-white dark:ring-slate-900"></div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                  
                  <div className="flex items-start justify-between font-mono">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-cyan-400">Step No. {idx + 1}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Trade ID: {step.tradeId}</span>
                    </div>
                    <span className="text-sm text-slate-400 mt-0.5">{step.tradeDate}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 font-mono pt-1">
                    <div><span className="text-slate-400 text-xs block mb-1">SIDE</span><span className="font-bold text-base text-slate-900 dark:text-slate-100">{step.buySell}</span></div>
                    <div><span className="text-slate-400 text-xs block mb-1">QTY</span><span className="text-base text-slate-900 dark:text-slate-100">{fmtNum(step.quantity)}</span></div>
                    <div><span className="text-slate-400 text-xs block mb-1">PRICE</span><span className="text-base text-slate-900 dark:text-slate-100">${fmtNum(step.price)}</span></div>
                    <div><span className="text-slate-400 text-xs block mb-1">RUNNING QTY</span><span className="text-base text-slate-900 dark:text-slate-100">{fmtNum(step.runningNetQuantity)}</span></div>
                    <div><span className="text-slate-400 text-xs block mb-1">RUNNING AVG COST</span><span className="text-base text-slate-900 dark:text-slate-100">${fmtNum(step.runningAverageCost)}</span></div>
                    
                    {/* 4. DYNAMIC COLORS APPLIED TO LEDGER ROWS HERE AS WELL */}
                    <div><span className="text-slate-400 text-xs block mb-1">REALIZED PNL</span><span className={`text-base font-semibold ${step.runningRealizedPnL < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{fmtNum(step.runningRealizedPnL)}</span></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}