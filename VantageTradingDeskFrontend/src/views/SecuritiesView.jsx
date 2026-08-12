import React, { useState, useEffect, useMemo } from 'react';
import { fmtNum } from '../services/api';
import { getSecurities } from '../api/securities';

export default function SecuritiesView() {
  const [securities, setSecurities] = useState([]);
  const [selectedAssetClass, setSelectedAssetClass] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getSecurities()
      .then((data) => {
        setSecurities(data || []);
        setError(null);
      })
      .catch((err) => {
        console.error('Failed to fetch securities:', err);
        setError('Failed to load securities reference data.');
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredSecurities = useMemo(() => {
    if (selectedAssetClass === 'All') return securities;
    return securities.filter((s) => s.assetClass === selectedAssetClass);
  }, [securities, selectedAssetClass]);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Securities Reference Data</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">Master list of tradeable instruments and static properties.</p>
        </div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
          Total Instruments: <strong className="text-slate-900 dark:text-slate-100 font-semibold">{filteredSecurities.length}</strong>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="p-4 bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
        <div className="w-full sm:w-64">
          <label className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-1">Filter by Asset Class</label>
          <select
            value={selectedAssetClass}
            onChange={(e) => setSelectedAssetClass(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="All">All Asset Classes</option>
            <option value="Equity">Equity</option>
            <option value="ETF">ETF</option>
            <option value="Bond">Bond</option>
          </select>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/90 text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                <th className="py-3.5 px-4">Security ID</th>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Asset Class</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-right">Face Value</th>
                <th className="py-3.5 px-4 text-right">Coupon Rate</th>
                <th className="py-3.5 px-4">Maturity Date</th>
                <th className="py-3.5 px-4 text-right">Start Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500 dark:text-slate-400 font-medium">
                    Loading securities data...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-rose-500 font-medium">
                    {error}
                  </td>
                </tr>
              ) : filteredSecurities.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500 dark:text-slate-400 font-medium">
                    No securities found matching selected asset class.
                  </td>
                </tr>
              ) : (
                filteredSecurities.map((s, index) => {
                  const secId = s.securityId || s.SecurityId || '-';
                  const secName = s.securityName || s.SecurityName || s.name || '-';
                  const assetClass = s.assetClass || s.AssetClass || '-';
                  const category = s.category || s.Category || '-';
                  const faceValue = s.faceValue ?? s.FaceValue;

                  // Handles 'couponRatePct' ("7.26%") or numeric fallbacks
                  const rawCoupon = s.couponRatePct ?? s.couponRate ?? s.CouponRatePct ?? s.CouponRate;
                  const couponDisplay = rawCoupon 
                    ? (typeof rawCoupon === 'number' ? `${rawCoupon}%` : rawCoupon) 
                    : '-';

                  // Trims ISO timestamp ("2033-05-15T00:00:00" -> "2033-05-15")
                  const rawDate = s.maturityDate || s.MaturityDate;
                  const formattedMaturityDate = rawDate ? rawDate.split('T')[0] : '-';

                  const startPrice = s.startPrice ?? s.StartPrice;

                  return (
                    <tr key={secId !== '-' ? secId : index} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-cyan-400">{secId}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{secName}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getAssetClassBadge(assetClass)}`}>
                          {assetClass}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-medium">{category}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-900 dark:text-slate-100">
                        {faceValue ? `${fmtNum(faceValue)}` : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-900 dark:text-slate-100">
                        {couponDisplay}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-800 dark:text-slate-200 font-medium">
                        {formattedMaturityDate}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {startPrice ? `${fmtNum(startPrice)}` : '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}