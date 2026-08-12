import React, { useState, useMemo, useEffect } from 'react';
import { fmtNum } from '../services/api';
import { securityNameMap, traderNameMap } from '../services/securityNameMap';

export default function BlotterView({ trades, filters, setFilters }) {
  const [sortConfig, setSortConfig] = useState({ key: 'tradeId', direction: 'desc' });

  // Restrict sorting exclusively to tradeId, quantity, price, and tradeDate
  const allowedSortKeys = ['tradeId', 'quantity', 'price', 'tradeDate'];

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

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

  // Dedicated Reset Handler
  const handleReset = () => {
    setFilters({
      securityId: '',
      securityName: '',
      traderId: 'All',
      assetClass: 'All',
      category: '',
      buySell: 'All',
      from: '',
      to: ''
    });
    setCurrentPage(1);
  };

  // FULL FRONTEND FILTERING & SORTING
  const sortedTrades = useMemo(() => {
    if (!trades || !Array.isArray(trades)) return [];
    
    let processedTrades = [...trades];

    // 1. securityId Filter (requires >= 2 characters)
    if (filters.securityId && filters.securityId.trim().length >= 2) {
      const search = filters.securityId.trim().toLowerCase();
      processedTrades = processedTrades.filter((t) => 
        t.securityId && t.securityId.toLowerCase().includes(search)
      );
    }

    // 2. securityName Filter (requires >= 3 characters)
    if (filters.securityName && filters.securityName.trim().length >= 3) {
      const search = filters.securityName.trim().toLowerCase();
      processedTrades = processedTrades.filter((t) => {
        const resolvedName = t.securityName || securityNameMap?.[t.securityId] || '';
        return resolvedName.toLowerCase().includes(search);
      });
    }

    // 3. traderId Filter (Dropdown selection)
    if (filters.traderId && filters.traderId !== 'All') {
      processedTrades = processedTrades.filter((t) => 
        String(t.traderId) === String(filters.traderId) ||
        String(t.traderName) === String(traderNameMap?.[filters.traderId] || filters.traderId)
      );
    }

    // 4. assetClass Filter (Dropdown selection)
    if (filters.assetClass && filters.assetClass !== 'All') {
      processedTrades = processedTrades.filter((t) => t.assetClass === filters.assetClass);
    }

    // 5. category Filter (requires >= 3 characters)
    if (filters.category && filters.category.trim().length >= 3) {
      const search = filters.category.trim().toLowerCase();
      processedTrades = processedTrades.filter((t) => 
        t.category && t.category.toLowerCase().includes(search)
      );
    }

    // 6. buySell Filter (Dropdown selection)
    if (filters.buySell && filters.buySell !== 'All') {
      processedTrades = processedTrades.filter((t) => t.buySell === filters.buySell);
    }

    // 7. Date "from" Filter
    if (filters.from) {
      const fromTime = new Date(filters.from).getTime();
      processedTrades = processedTrades.filter((t) => t.tradeDate && new Date(t.tradeDate).getTime() >= fromTime);
    }

    // 8. Date "to" Filter
    if (filters.to) {
      const toDate = new Date(filters.to);
      toDate.setHours(23, 59, 59, 999);
      const toTime = toDate.getTime();
      processedTrades = processedTrades.filter((t) => t.tradeDate && new Date(t.tradeDate).getTime() <= toTime);
    }

    // SORTING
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
  }, [trades, sortConfig, filters]);

  // Paginated View Slice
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
          <p className="text-sm text-slate-600 dark:text-slate-400">View and filter all completed transactions</p>
        </div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
          Number of trades: <strong className="text-slate-900 dark:text-slate-100 font-semibold">{sortedTrades.length}</strong>
        </div>
      </div>

      {/* FRONTEND FILTER RAIL */}
      <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Filters</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
          
          {/* securityId */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Security Id</label>
            <input
              type="text"
              placeholder="Min 2 chars..."
              value={filters.securityId || ''}
              onChange={e => setFilters({ ...filters, securityId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* securityName */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Security Name</label>
            <input
              type="text"
              placeholder="Min 3 chars..."
              value={filters.securityName || ''}
              onChange={e => setFilters({ ...filters, securityName: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* traderId */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Trader Name</label>
            <select
              value={filters.traderId || 'All'}
              onChange={e => setFilters({ ...filters, traderId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="All">All Traders</option>
              {traderNameMap && Object.entries(traderNameMap).map(([id, name]) => (
                <option key={id} value={id}>
                  {name} ({id})
                </option>
              ))}
            </select>
          </div>

          {/* assetClass */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Asset Class</label>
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

          {/* category */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Category</label>
            <input
              type="text"
              placeholder="Min 3 chars..."
              value={filters.category || ''}
              onChange={e => setFilters({ ...filters, category: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* buySell */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Buy/Sell</label>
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

          {/* from */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">From Date</label>
            <input
              type="date"
              value={filters.from || ''}
              onChange={e => setFilters({ ...filters, from: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* to */}
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">To Date</label>
            <input
              type="date"
              value={filters.to || ''}
              onChange={e => setFilters({ ...filters, to: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          {/* Reset Action */}
          <div className="flex items-end">
            <button
              onClick={handleReset}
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
              {paginatedTrades.length === 0 ? (
                <tr>
                  <td colSpan="10" className="py-12 text-center text-slate-500 dark:text-slate-400 font-medium">
                    No data found matching your filter.
                  </td>
                </tr>
              ) : (
                paginatedTrades.map((t) => (
                  <tr key={t.tradeId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-cyan-400">{t.tradeId}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-800 dark:text-slate-200 font-medium">{t.tradeDate}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{t.traderName || traderNameMap?.[t.traderId] || t.traderId}</td>
                    <td className="py-3.5 px-4 font-bold font-mono text-slate-900 dark:text-slate-100">{t.securityId}</td>
                    <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">{t.securityName || securityNameMap?.[t.securityId] || t.securityId}</td>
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
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">{fmtNum(t.price)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION FOOTER */}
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