import React, { useState, useMemo, useEffect } from 'react';
import { fmtNum } from '../services/api';

export default function BlotterView({ trades, filters, setFilters }) {
  const [sortConfig, setSortConfig] = useState({ key: 'tradeId', direction: 'desc' });

  // Restrict sorting exclusively to tradeId, quantity, and price
  const allowedSortKeys = ['tradeId', 'quantity', 'price', 'tradeDate'];

  // 1. ADDED: Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // You can change how many rows appear per page

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, trades.length]);

  const handleSort = (key) => {
    if (!allowedSortKeys.includes(key)) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort returned trades batch locally
  // 1. UPDATED: Filter first, then sort
  const sortedTrades = useMemo(() => {
    if (!trades || !Array.isArray(trades)) return [];
    
    // Start with a copy of all trades fetched from the backend
    let processedTrades = [...trades];

    // CLIENT-SIDE FILTERING: If a securityName filter exists, filter the array locally
    if (filters.securityName) {
      const searchLower = filters.securityName.toLowerCase();
      processedTrades = processedTrades.filter((t) => 
        t.securityName && t.securityName.toLowerCase().includes(searchLower)
      );
    }

    // SORTING: Sort the filtered array
    return processedTrades.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === 'tradeDate') {
        const dateA = new Date(aVal).getTime();
        const dateB = new Date(bVal).getTime();
        
        if (dateA < dateB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (dateA > dateB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      }

      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [trades, sortConfig, filters.securityName]);

  // 3. ADDED: Slice the sorted array to get only the current page's data
  const totalPages = Math.ceil(sortedTrades.length / itemsPerPage);
  const paginatedTrades = sortedTrades.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
        <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Query Parameters</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {/* securityId (query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">securityId</label>
            <input
              type="text"
              placeholder="e.g. EQ01"
              value={filters.securityId || ''}
              onChange={e => setFilters({ ...filters, securityId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* securityName (local filter) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">securityName</label>
            <input
              type="text"
              placeholder="e.g. Apple"
              value={filters.securityName || ''}
              onChange={e => setFilters({ ...filters, securityName: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* traderId (query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">traderId</label>
            <input
              type="text"
              placeholder="e.g. 101"
              value={filters.traderId || ''}
              onChange={e => setFilters({ ...filters, traderId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* assetClass (query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">assetClass</label>
            <select
              value={filters.assetClass || 'All'}
              onChange={e => setFilters({ ...filters, assetClass: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All</option>
              <option value="Equity">Equity</option>
              <option value="ETF">ETF</option>
              <option value="Bond">Bond</option>
            </select>
          </div>

          {/* category (query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">category</label>
            <input
              type="text"
              placeholder="e.g. Prop Traded"
              value={filters.category || ''}
              onChange={e => setFilters({ ...filters, category: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* buySell (query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">buySell</label>
            <select
              value={filters.buySell || 'All'}
              onChange={e => setFilters({ ...filters, buySell: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </div>

          {/* from (date-time query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">from</label>
            <input
              type="date"
              value={filters.from || ''}
              onChange={e => setFilters({ ...filters, from: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* to (date-time query) */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">to</label>
            <input
              type="date"
              value={filters.to || ''}
              onChange={e => setFilters({ ...filters, to: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ securityId: '', traderId: '', assetClass: 'All', category: '', buySell: 'All', from: '', to: '' })}
              className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm py-1.5 rounded-lg transition font-medium border border-slate-300 dark:border-slate-700"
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
              {paginatedTrades.map((t) => (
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

        {/* Pagination Footer Component */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-900 dark:text-slate-100">{((currentPage - 1) * itemsPerPage) + 1}</span> to <span className="font-semibold text-slate-900 dark:text-slate-100">{Math.min(currentPage * itemsPerPage, sortedTrades.length)}</span> of <span className="font-semibold text-slate-900 dark:text-slate-100">{sortedTrades.length}</span> records
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}