import apiClient from './client';

export const getSecurities = () => apiClient.get('/securities').then(r => r.data);