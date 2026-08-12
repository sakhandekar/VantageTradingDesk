// import apiClient from './client';

// export const getTrades = (filters = {}) => {
//   const params = {};

//   if (filters.securityId) params.securityId = filters.securityId;
//   if (filters.traderId) params.traderId = filters.traderId;
//   if (filters.assetClass && filters.assetClass !== 'All') params.assetClass = filters.assetClass;
//   if (filters.category && filters.category !== 'All') params.category = filters.category;
//   if (filters.buySell && filters.buySell !== 'All') params.buySell = filters.buySell;
  
//   // Format dates to ISO strings if provided
//   if (filters.from) params.from = new Date(filters.from).toISOString();
//   if (filters.to) params.to = new Date(filters.to).toISOString();

//   return apiClient.get('/trades', { params }).then(res => res.data);
// };

import apiClient from './client';

export const getTrades = (filters = {}) => {
  const params = {};

  if (filters.securityId) params.securityId = filters.securityId;
  
  // FIX: Added '!== All' check so it doesn't send ?traderId=All to the API on reset
  if (filters.traderId && filters.traderId !== 'All') params.traderId = filters.traderId;
  
  if (filters.assetClass && filters.assetClass !== 'All') params.assetClass = filters.assetClass;
  if (filters.category && filters.category !== 'All') params.category = filters.category;
  if (filters.buySell && filters.buySell !== 'All') params.buySell = filters.buySell;
  
  // Format dates to ISO strings if provided
  if (filters.from) params.from = new Date(filters.from).toISOString();
  if (filters.to) params.to = new Date(filters.to).toISOString();

  return apiClient.get('/trades', { params }).then(res => res.data);
};