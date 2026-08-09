import React, { useState, useMemo } from 'react';
import { fmtNum } from '../services/api';

export default function BlotterView({ trades, filters, setFilters }) {
  const [sortConfig, setSortConfig] = useState({ key: 'tradeId', direction: 'desc' });

  // Restrict sorting exclusively to tradeId, quantity, and price
  const allowedSortKeys = ['tradeId', 'quantity', 'price'];

  const handleSort = (key) => {
    if (!allowedSortKeys.includes(key)) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort returned trades batch locally
  const sortedTrades = useMemo(() => {
    if (!trades || !Array.isArray(trades)) return [];
    
    return [...trades].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [trades, sortConfig]);

  const getAssetClassBadge = (assetClass) => {
    switch (assetClass) {
      case 'Equity':
        return 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30';
      case 'ETF':
        return 'bg-purple-100 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-500/30';
      case 'Bond':
        return 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    }
  };

  const renderSortHeader = (label, key, isRightAligned = false) => {
    const isSortable = allowedSortKeys.includes(key);
    const isActive = sortConfig.key === key;

    return (
      <th
        onClick={() => handleSort(key)}
        className={`py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 ${
          isRightAligned ? 'text-right' : 'text-left'
        } ${isSortable ? 'cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 select-none' : 'cursor-default'}`}
      >
        <div className={`inline-flex items-center gap-1 ${isRightAligned ? 'justify-end w-full' : ''}`}>
          <span>{label}</span>
          {isSortable && (
            <span className={isActive ? 'text-cyan-600 dark:text-cyan-400 font-bold' : 'text-slate-400 dark:text-slate-600'}>
              {isActive ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}
            </span>
          )}
        </div>
      </th>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Trade Blotter</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">Live order execution records fetched from backend.</p>
        </div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
          Backend Records: <strong className="text-slate-900 dark:text-slate-100 font-semibold">{sortedTrades.length}</strong>
        </div>
      </div>

      {/* BACKEND API FILTER RAIL */}
      <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Query Parameters</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {/* securityId (query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">securityId</label>
            <input
              type="text"
              placeholder="e.g. EQ01"
              value={filters.securityId || ''}
              onChange={e => setFilters({ ...filters, securityId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* traderId (query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">traderId</label>
            <input
              type="text"
              placeholder="e.g. 101"
              value={filters.traderId || ''}
              onChange={e => setFilters({ ...filters, traderId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* assetClass (query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">assetClass</label>
            <select
              value={filters.assetClass || 'All'}
              onChange={e => setFilters({ ...filters, assetClass: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All</option>
              <option value="Equity">Equity</option>
              <option value="ETF">ETF</option>
              <option value="Bond">Bond</option>
            </select>
          </div>

          {/* category (query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">category</label>
            <input
              type="text"
              placeholder="e.g. Prop Traded"
              value={filters.category || ''}
              onChange={e => setFilters({ ...filters, category: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* buySell (query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">buySell</label>
            <select
              value={filters.buySell || 'All'}
              onChange={e => setFilters({ ...filters, buySell: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </div>

          {/* from (date-time query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">from</label>
            <input
              type="date"
              value={filters.from || ''}
              onChange={e => setFilters({ ...filters, from: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* to (date-time query) */}
          <div>
            <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">to</label>
            <input
              type="date"
              value={filters.to || ''}
              onChange={e => setFilters({ ...filters, to: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ securityId: '', traderId: '', assetClass: 'All', category: '', buySell: 'All', from: '', to: '' })}
              className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs py-1.5 rounded-lg transition font-medium border border-slate-300 dark:border-slate-700"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/90">
                {renderSortHeader('Trade ID', 'tradeId')}
                {renderSortHeader('Date', 'tradeDate')}
                {renderSortHeader('Trader', 'traderName')}
                {renderSortHeader('Security ID', 'securityId')}
                {renderSortHeader('Security Name', 'securityName')}
                {renderSortHeader('Asset Class', 'assetClass')}
                {renderSortHeader('Category', 'category')}
                {renderSortHeader('Side', 'buySell')}
                {renderSortHeader('Quantity', 'quantity', true)}
                {renderSortHeader('Price', 'price', true)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-sm">
              {sortedTrades.map((t) => (
                <tr key={t.tradeId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-cyan-400">{t.tradeId}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-800 dark:text-slate-200 font-medium">{t.tradeDate}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{t.traderName}</td>
                  <td className="py-3.5 px-4 font-bold font-mono text-slate-900 dark:text-slate-100">{t.securityId}</td>
                  <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">{t.securityName || t.securityId}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getAssetClassBadge(t.assetClass)}`}>
                      {t.assetClass}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">{t.category}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${t.buySell === 'BUY' ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30' : 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'}`}>
                      {t.buySell}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900 dark:text-slate-100">{fmtNum(t.quantity)}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">${fmtNum(t.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// import React, { useState, useMemo } from 'react';
// import { fmtNum } from '../services/api';

// export default function BlotterView({ trades, filters, setFilters }) {
//   const [sortConfig, setSortConfig] = useState({ key: 'tradeDate', direction: 'desc' });

//   // Handle local sorting across columns
//   const handleSort = (key) => {
//     let direction = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//       direction = 'desc';
//     }
//     setSortConfig({ key, direction });
//   };

//   // Filter and sort processing
//   const processedTrades = useMemo(() => {
//     let filtered = [...trades];

//     // Client-side date range filtering if specified
//     if (filters.fromDate) {
//       filtered = filtered.filter(t => t.tradeDate >= filters.fromDate);
//     }
//     if (filters.toDate) {
//       filtered = filtered.filter(t => t.tradeDate <= filters.toDate + ' 23:59:59');
//     }
//     if (filters.securityName) {
//       filtered = filtered.filter(t => 
//         (t.securityName || '').toLowerCase().includes(filters.securityName.toLowerCase()) ||
//         (t.securityId || '').toLowerCase().includes(filters.securityName.toLowerCase())
//       );
//     }
//     if (filters.traderName) {
//       filtered = filtered.filter(t => 
//         (t.traderName || '').toLowerCase().includes(filters.traderName.toLowerCase())
//       );
//     }
//     if (filters.category && filters.category !== 'All') {
//       filtered = filtered.filter(t => t.category === filters.category);
//     }

//     return filtered.sort((a, b) => {
//       let aVal = a[sortConfig.key];
//       let bVal = b[sortConfig.key];

//       if (typeof aVal === 'string') aVal = aVal.toLowerCase();
//       if (typeof bVal === 'string') bVal = bVal.toLowerCase();

//       if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
//       if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
//       return 0;
//     });
//   }, [trades, filters, sortConfig]);

//   // Asset Class styling map
//   const getAssetClassBadge = (assetClass) => {
//     switch (assetClass) {
//       case 'Equity':
//         return 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30';
//       case 'ETF':
//         return 'bg-purple-100 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-500/30';
//       case 'Bond':
//         return 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30';
//       default:
//         return 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
//     }
//   };

//   const renderSortIcon = (key) => {
//     if (sortConfig.key !== key) return <span className="text-slate-400 dark:text-slate-600 ml-1">↕</span>;
//     return <span className="text-cyan-600 dark:text-cyan-400 ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
//   };

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//         <div>
//           <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Trade Blotter</h1>
//           <p className="text-sm text-slate-600 dark:text-slate-400">Live execution ledger and trade records.</p>
//         </div>
//         <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
//           Showing <strong className="text-slate-900 dark:text-slate-100 font-semibold">{processedTrades.length}</strong> trades
//         </div>
//       </div>

//       {/* COMPREHENSIVE FILTER RAIL */}
//       <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
//         <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Blotter Filters</div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
//           {/* Security Search */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">Security / ID</label>
//             <input
//               type="text"
//               placeholder="e.g. NVDA"
//               value={filters.securityName || ''}
//               onChange={e => setFilters({ ...filters, securityName: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
//             />
//           </div>

//           {/* Trader Name / ID */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">Trader Name / ID</label>
//             <input
//               type="text"
//               placeholder="e.g. Sarah Chen"
//               value={filters.traderName || ''}
//               onChange={e => setFilters({ ...filters, traderName: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
//             />
//           </div>

//           {/* Asset Class */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">Asset Class</label>
//             <select
//               value={filters.assetClass || 'All'}
//               onChange={e => setFilters({ ...filters, assetClass: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
//             >
//               <option value="All">All Asset Classes</option>
//               <option value="Equity">Equity</option>
//               <option value="ETF">ETF</option>
//               <option value="Bond">Bond</option>
//             </select>
//           </div>

//           {/* Category */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">Category</label>
//             <select
//               value={filters.category || 'All'}
//               onChange={e => setFilters({ ...filters, category: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
//             >
//               <option value="All">All Categories</option>
//               <option value="Prop Traded">Prop Traded</option>
//               <option value="Rate Hedge">Rate Hedge</option>
//               <option value="Index Arb">Index Arb</option>
//               <option value="Long Book">Long Book</option>
//             </select>
//           </div>

//           {/* Buy / Sell */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">Side</label>
//             <select
//               value={filters.buySell || 'All'}
//               onChange={e => setFilters({ ...filters, buySell: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
//             >
//               <option value="All">Buy & Sell</option>
//               <option value="BUY">BUY</option>
//               <option value="SELL">SELL</option>
//             </select>
//           </div>

//           {/* From Date */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">From Date</label>
//             <input
//               type="date"
//               value={filters.fromDate || ''}
//               onChange={e => setFilters({ ...filters, fromDate: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
//             />
//           </div>

//           {/* To Date */}
//           <div>
//             <label className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block mb-1">To Date</label>
//             <input
//               type="date"
//               value={filters.toDate || ''}
//               onChange={e => setFilters({ ...filters, toDate: e.target.value })}
//               className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs px-2 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
//             />
//           </div>

//           {/* Reset Action */}
//           <div className="flex items-end">
//             <button
//               onClick={() => setFilters({ securityName: '', traderName: '', assetClass: 'All', category: 'All', buySell: 'All', fromDate: '', toDate: '' })}
//               className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs py-1.5 rounded-lg transition font-medium border border-slate-300 dark:border-slate-700"
//             >
//               Reset All
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* DATA TABLE */}
//       <div className="bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/90 text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider select-none">
//                 <th onClick={() => handleSort('tradeId')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Trade ID {renderSortIcon('tradeId')}
//                 </th>
//                 <th onClick={() => handleSort('tradeDate')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Date {renderSortIcon('tradeDate')}
//                 </th>
//                 <th onClick={() => handleSort('traderName')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Trader {renderSortIcon('traderName')}
//                 </th>
//                 <th onClick={() => handleSort('securityId')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Security ID {renderSortIcon('securityId')}
//                 </th>
//                 <th onClick={() => handleSort('securityName')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Security Name {renderSortIcon('securityName')}
//                 </th>
//                 <th onClick={() => handleSort('assetClass')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Asset Class {renderSortIcon('assetClass')}
//                 </th>
//                 <th onClick={() => handleSort('category')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Category {renderSortIcon('category')}
//                 </th>
//                 <th onClick={() => handleSort('buySell')} className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Side {renderSortIcon('buySell')}
//                 </th>
//                 <th onClick={() => handleSort('quantity')} className="py-3.5 px-4 text-right cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Quantity {renderSortIcon('quantity')}
//                 </th>
//                 <th onClick={() => handleSort('price')} className="py-3.5 px-4 text-right cursor-pointer hover:text-slate-900 dark:hover:text-slate-100">
//                   Price {renderSortIcon('price')}
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-sm">
//               {processedTrades.map((t) => (
//                 <tr key={t.tradeId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
//                   {/* Trade ID */}
//                   <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-cyan-400">
//                     {t.tradeId}
//                   </td>
                  
//                   {/* Date (High contrast text) */}
//                   <td className="py-3.5 px-4 font-mono text-slate-800 dark:text-slate-200 font-medium">
//                     {t.tradeDate}
//                   </td>
                  
//                   {/* Trader */}
//                   <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
//                     {t.traderName}
//                   </td>
                  
//                   {/* Security ID */}
//                   <td className="py-3.5 px-4 font-bold font-mono text-slate-900 dark:text-slate-100">
//                     {t.securityId}
//                   </td>
                  
//                   {/* Security Name (New Column) */}
//                   <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">
//                     {t.securityName || t.securityId}
//                   </td>
                  
//                   {/* Asset Class Badge (Distinct Colors) */}
//                   <td className="py-3.5 px-4">
//                     <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getAssetClassBadge(t.assetClass)}`}>
//                       {t.assetClass}
//                     </span>
//                   </td>
                  
//                   {/* Category (High contrast text) */}
//                   <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">
//                     {t.category}
//                   </td>
                  
//                   {/* Buy / Sell */}
//                   <td className="py-3.5 px-4">
//                     <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${t.buySell === 'BUY' ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30' : 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'}`}>
//                       {t.buySell}
//                     </span>
//                   </td>
                  
//                   {/* Quantity */}
//                   <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900 dark:text-slate-100">
//                     {fmtNum(t.quantity)}
//                   </td>
                  
//                   {/* Price */}
//                   <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
//                     ${fmtNum(t.price)}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }