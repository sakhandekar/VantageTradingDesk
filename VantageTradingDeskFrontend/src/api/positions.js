import apiClient from './client';

export const getPosition = (securityId, asOfDate) =>
  apiClient.get(`/positions/${securityId}`, { params: { asOfDate } }).then(res => res.data);