const MOCK_TRADES = [
  { tradeId: "TR-9042", tradeDate: "2026-08-09 10:42:15", traderName: "Sarah Chen", securityId: "NVDA", securityName: "NVIDIA Corp", assetClass: "Equity", category: "Prop Traded", buySell: "BUY", quantity: 1000, price: 115.00 },
  { tradeId: "TR-9039", tradeDate: "2026-08-09 10:38:01", traderName: "Michael Ross", securityId: "US10Y", securityName: "US Treasury 10Y", assetClass: "Bond", category: "Rate Hedge", buySell: "SELL", quantity: 2500000, price: 98.125 },
  { tradeId: "TR-9028", tradeDate: "2026-08-09 10:15:30", traderName: "Sarah Chen", securityId: "NVDA", securityName: "NVIDIA Corp", assetClass: "Equity", category: "Prop Traded", buySell: "BUY", quantity: 800, price: 122.00 },
  { tradeId: "TR-9012", tradeDate: "2026-08-09 09:45:12", traderName: "Alex Vance", securityId: "SPY", securityName: "SPDR S&P 500 ETF", assetClass: "ETF", category: "Index Arb", buySell: "SELL", quantity: 5000, price: 542.10 },
  { tradeId: "TR-8994", tradeDate: "2026-08-08 16:00:00", traderName: "Sarah Chen", securityId: "TSLA", securityName: "Tesla Inc", assetClass: "Equity", category: "Prop Traded", buySell: "SELL", quantity: 2000, price: 210.50 },
  { tradeId: "TR-8980", tradeDate: "2026-08-08 14:22:10", traderName: "Michael Ross", securityId: "AAPL", securityName: "Apple Inc", assetClass: "Equity", category: "Long Book", buySell: "BUY", quantity: 4200, price: 220.10 },
];

const MOCK_PNL_DATA = [
  { securityId: "NVDA", netQuantity: 1500, averageCost: 118.11, realizedPnL: 2067.00, unrealizedPnL: 10335.00, totalPnL: 12402.00, warnings: [] },
  { securityId: "TSLA", netQuantity: -2000, averageCost: 210.50, realizedPnL: -4200.00, unrealizedPnL: -1800.00, totalPnL: -6000.00, warnings: ["SHORT_POSITION_DETECTED"] },
  { securityId: "AAPL", netQuantity: 4200, averageCost: 220.10, realizedPnL: 15400.00, unrealizedPnL: 8200.00, totalPnL: 23600.00, warnings: [] },
  { securityId: "SPY", netQuantity: -5000, averageCost: 542.10, realizedPnL: 8900.00, unrealizedPnL: 3100.00, totalPnL: 12000.00, warnings: ["SHORT_POSITION_DETECTED"] },
  { securityId: "US10Y", netQuantity: -2500000, averageCost: 98.125, realizedPnL: -1200.00, unrealizedPnL: 4500.00, totalPnL: 3300.00, warnings: ["SHORT_POSITION_DETECTED"] },
];

const MOCK_TRACE_STEPS = {
  NVDA: {
    securityId: "NVDA",
    netQuantity: 1500,
    averageCost: 118.11,
    realizedPnL: 2067.00,
    unrealizedPnL: 10335.00,
    totalPnL: 12402.00,
    warnings: [],
    steps: [
      { tradeId: "TR-1021", tradeDate: "2026-08-09 09:30:12", buySell: "BUY", quantity: 1000, price: 115.00, runningNetQuantity: 1000, runningAverageCost: 115.00, runningRealizedPnL: 0.00 },
      { tradeId: "TR-1088", tradeDate: "2026-08-09 10:15:00", buySell: "BUY", quantity: 800, price: 122.00, runningNetQuantity: 1800, runningAverageCost: 118.11, runningRealizedPnL: 0.00 },
      { tradeId: "TR-1140", tradeDate: "2026-08-09 11:02:45", buySell: "SELL", quantity: 300, price: 125.00, runningNetQuantity: 1500, runningAverageCost: 118.11, runningRealizedPnL: 2067.00 },
    ]
  },
  TSLA: {
    securityId: "TSLA",
    netQuantity: -2000,
    averageCost: 210.50,
    realizedPnL: -4200.00,
    unrealizedPnL: -1800.00,
    totalPnL: -6000.00,
    warnings: ["SHORT_POSITION_DETECTED"],
    steps: [
      { tradeId: "TR-8994", tradeDate: "2026-08-08 16:00:00", buySell: "SELL", quantity: 2000, price: 210.50, runningNetQuantity: -2000, runningAverageCost: 210.50, runningRealizedPnL: -4200.00 }
    ]
  }
};

export const apiService = {
  getTrades: async (filters) => MOCK_TRADES.filter(t => {
    if (filters.securityId && t.securityId !== filters.securityId) return false;
    if (filters.traderId && t.traderName !== filters.traderId) return false;
    if (filters.assetClass && filters.assetClass !== "All" && t.assetClass !== filters.assetClass) return false;
    if (filters.buySell && filters.buySell !== "All" && t.buySell !== filters.buySell) return false;
    return true;
  }),
  getAllPnL: async () => MOCK_PNL_DATA,
  getTrace: async (securityId) => MOCK_TRACE_STEPS[securityId] || MOCK_TRACE_STEPS["NVDA"]
};

export const fmtNum = (n) => typeof n === 'number' ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
export const fmtPnL = (n) => {
  if (typeof n !== 'number') return '-';
  const prefix = n > 0 ? '+' : '';
  return `${prefix}$${fmtNum(n)}`;
};