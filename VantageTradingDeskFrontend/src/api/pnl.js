import apiClient from './client';

// Helper Formatters
export const fmtNum = (n) => 
  typeof n === 'number' 
    ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
    : '-';

export const fmtPnL = (n) => {
  if (typeof n !== 'number') return '-';
  const prefix = n > 0 ? '+' : '';
  return `${prefix}$${fmtNum(n)}`;
};

// API Endpoints
export const getPnL = (securityId, asOfDate) =>
  apiClient.get(`/pnl/${securityId}`, { params: { asOfDate } }).then(res => res.data);

export const getAllPnL = (asOfDate) =>
  apiClient.get('/pnl', { params: { asOfDate } }).then(res => res.data);

export const getTrace = (securityId, asOfDate) =>
  apiClient.get(`/pnl/${securityId}/trace`, { params: { asOfDate } }).then(res => res.data);

export const getDailyPnLSeries = (securityId, asOfDate) =>
  apiClient.get(`/pnl/${securityId}/daily`, { params: { asOfDate } }).then(res => res.data);