import api from './axios.js';

export const getAIInsights = async () => {
  const response = await api.post('/ai/insights');
  return response.data;
};
